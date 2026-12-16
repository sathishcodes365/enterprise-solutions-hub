import { MessageBar, MessageBarBody, makeStyles, tokens } from '@fluentui/react-components';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormLayout } from '../components/FormLayout';
import { LeaveRequestForm } from '../components/LeaveRequestForm';
import { useCurrentUser } from '../context/UserContext';
import { useNotify } from '../hooks/useNotify';
import { createRequest } from '../services/leaveService';
import type { LeaveRequestInput } from '../types/leave';
import { getErrorMessage } from '../utils/errors';

const useStyles = makeStyles({
  error: { marginBottom: tokens.spacingVerticalL },
});

export function NewRequestPage() {
  const styles = useStyles();
  const navigate = useNavigate();
  const notify = useNotify();
  const user = useCurrentUser();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const handleSubmit = async (input: LeaveRequestInput) => {
    setSubmitting(true);
    setError(undefined);
    try {
      await createRequest(input);
      notify('Request submitted');
      navigate('/');
    } catch (e: unknown) {
      setError(getErrorMessage(e));
      setSubmitting(false);
    }
  };

  return (
    <FormLayout title="Apply for leave" subtitle={
        user.managerName
          ? `Your request will be sent to ${user.managerName}, your direct manager, for approval.`
          : 'No manager is set on your profile, so this request cannot be submitted yet.'
      }>
      {error && (
        <MessageBar intent="error" className={styles.error}>
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}
      <LeaveRequestForm
        approver={{ name: user.managerName, email: user.managerEmail }}
        submitLabel="Submit request"
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/')}
      />
    </FormLayout>
  );
}
