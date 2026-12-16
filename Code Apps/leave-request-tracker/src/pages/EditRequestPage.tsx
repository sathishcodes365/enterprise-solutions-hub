import { Button, MessageBar, MessageBarActions, MessageBarBody, makeStyles, tokens } from '@fluentui/react-components';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FormLayout } from '../components/FormLayout';
import { LeaveRequestForm } from '../components/LeaveRequestForm';
import { ErrorState, LoadingState } from '../components/PageStates';
import { StatusBadge } from '../components/StatusBadge';
import { useCurrentUser } from '../context/UserContext';
import { useAsync } from '../hooks/useAsync';
import { useNotify } from '../hooks/useNotify';
import { getRequestById, updateRequest } from '../services/leaveService';
import type { LeaveRequestInput } from '../types/leave';
import { getErrorMessage } from '../utils/errors';

const useStyles = makeStyles({
  title: { display: 'inline-flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flexWrap: 'wrap' },
  error: { marginBottom: tokens.spacingVerticalL },
});

export function EditRequestPage() {
  const styles = useStyles();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const user = useCurrentUser();
  const { data: request, loading, error, reload } = useAsync(() => getRequestById(id), [id]);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState<string>();

  const detailsPath = `/request/${id}`;

  const handleSubmit = async (input: LeaveRequestInput) => {
    setSubmitting(true);
    setSaveError(undefined);
    try {
      await updateRequest(id, input);
      notify('Request updated');
      navigate(detailsPath);
    } catch (e: unknown) {
      setSaveError(getErrorMessage(e));
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading request..." />;
  if (error || !request) return <ErrorState message={error ?? 'Request not found.'} onRetry={reload} />;

  const isMine = request.requesterEmail.toLowerCase() === user.email.toLowerCase();
  if (!isMine || request.status !== 'Pending') {
    return (
      <MessageBar intent="warning">
        <MessageBarBody>
          {isMine
            ? `Only pending requests can be edited. This request is ${request.status}.`
            : 'You can only edit your own requests.'}
        </MessageBarBody>
        <MessageBarActions>
          <Button onClick={() => navigate(detailsPath)}>View request</Button>
        </MessageBarActions>
      </MessageBar>
    );
  }

  return (
    <FormLayout
      title={
        <span className={styles.title}>
          Edit request <StatusBadge status={request.status} />
        </span>
      }
      subtitle="Update the details below. Your manager sees the latest version."
    >
      {saveError && (
        <MessageBar intent="error" className={styles.error}>
          <MessageBarBody>{saveError}</MessageBarBody>
        </MessageBar>
      )}
      <LeaveRequestForm
        initialValue={{
          leaveType: request.leaveType,
          startDate: request.startDate,
          endDate: request.endDate,
          title: request.title,
          ccPeople: request.ccPeople,
        }}
        approver={{ name: request.approverName, email: request.approverEmail }}
        submitLabel="Save changes"
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate(detailsPath)}
      />
    </FormLayout>
  );
}
