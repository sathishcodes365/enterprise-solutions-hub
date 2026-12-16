import {
  Avatar,
  Button,
  Card,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Text,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import {
  ArrowLeft16Regular,
  CalendarArrowRight20Regular,
  CalendarLtr20Regular,
  Clock20Regular,
  Dismiss20Regular,
  Edit20Regular,
  NumberSymbolSquare20Regular,
  type FluentIcon,
} from '@fluentui/react-icons';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LeaveTypeTag } from '../components/LeaveTypeTag';
import { ErrorState, LoadingState } from '../components/PageStates';
import { StatusBadge } from '../components/StatusBadge';
import { useCurrentUser } from '../context/UserContext';
import { useAsync } from '../hooks/useAsync';
import { useNotify } from '../hooks/useNotify';
import { cancelRequest, getRequestById } from '../services/leaveService';
import type { LeaveStatus } from '../types/leave';
import { formatDate, formatDateTime } from '../utils/dates';
import { getErrorMessage } from '../utils/errors';

const useStyles = makeStyles({
  back: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    marginBottom: tokens.spacingVerticalL,
    color: tokens.colorBrandForegroundLink,
    textDecoration: 'none',
    fontWeight: tokens.fontWeightSemibold,
    ':hover': { textDecoration: 'underline', color: tokens.colorBrandForegroundLinkHover },
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)',
    gap: tokens.spacingHorizontalXL,
    alignItems: 'start',
    '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  card: { padding: 0, gap: 0, overflow: 'hidden' },
  strip: { height: '6px' },
  Pending: { backgroundColor: tokens.colorPaletteMarigoldBorderActive },
  Approved: { backgroundColor: tokens.colorPaletteGreenBorderActive },
  Rejected: { backgroundColor: tokens.colorPaletteRedBorderActive },
  Cancelled: { backgroundColor: tokens.colorNeutralStroke1 },
  body: { padding: tokens.spacingVerticalXXL, display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalXL },
  titleRow: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS },
  tags: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, flexWrap: 'wrap' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: tokens.spacingHorizontalL,
    margin: 0,
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground3,
  },
  itemIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '36px',
    height: '36px',
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
  },
  itemText: { display: 'flex', flexDirection: 'column', margin: 0, minWidth: 0 },
  label: { color: tokens.colorNeutralForeground3 },
  actions: { display: 'flex', gap: tokens.spacingHorizontalS, flexWrap: 'wrap' },
  side: { padding: tokens.spacingVerticalXL, gap: tokens.spacingVerticalL },
  person: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM },
  personText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  email: { color: tokens.colorNeutralForeground3, overflow: 'hidden', textOverflow: 'ellipsis' },
  divider: { height: '1px', backgroundColor: tokens.colorNeutralStroke2 },
});

const statusMessage: Record<LeaveStatus, string> = {
  Pending: 'Waiting for approval',
  Approved: 'Enjoy your time off!',
  Rejected: 'This request was not approved',
  Cancelled: 'You cancelled this request',
};

export function RequestDetailsPage() {
  const styles = useStyles();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const user = useCurrentUser();
  const { data: request, loading, error, reload, setData } = useAsync(() => getRequestById(id), [id]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState<string>();

  const handleCancel = async () => {
    setCancelling(true);
    setActionError(undefined);
    try {
      const updated = await cancelRequest(id);
      setData(() => updated);
      setConfirmOpen(false);
      notify('Request cancelled');
    } catch (e: unknown) {
      setActionError(getErrorMessage(e));
      setConfirmOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const backLink = (
    <RouterLink to="/" className={styles.back}>
      <ArrowLeft16Regular /> Back to My Requests
    </RouterLink>
  );

  if (loading) return <LoadingState label="Loading request..." />;
  if (error || !request) {
    return (
      <>
        {backLink}
        <ErrorState message={error ?? 'Request not found.'} onRetry={reload} />
      </>
    );
  }

  const isMine = request.requesterEmail.toLowerCase() === user.email.toLowerCase();
  const canModify = isMine && request.status === 'Pending';

  const facts: { label: string; value: string; icon: FluentIcon }[] = [
    { label: 'Start date', value: formatDate(request.startDate), icon: CalendarLtr20Regular },
    { label: 'End date', value: formatDate(request.endDate), icon: CalendarArrowRight20Regular },
    { label: 'Working days', value: `${request.days} ${request.days === 1 ? 'day' : 'days'}`, icon: NumberSymbolSquare20Regular },
    { label: 'Submitted on', value: formatDateTime(request.createdOn), icon: Clock20Regular },
  ];

  return (
    <>
      {backLink}
      <div className={styles.layout}>
        <Card className={styles.card}>
          <div className={mergeClasses(styles.strip, styles[request.status])} />
          <div className={styles.body}>
            <div className={styles.titleRow}>
              <div className={styles.tags}>
                <LeaveTypeTag type={request.leaveType} />
                <StatusBadge status={request.status} size="large" />
              </div>
              <Text as="h2" size={600} weight="bold">
                {request.title}
              </Text>
              <Text className={styles.label}>{statusMessage[request.status]}</Text>
            </div>

            <dl className={styles.grid}>
              {facts.map(({ label, value, icon: Icon }) => (
                <div key={label} className={styles.item}>
                  <span className={styles.itemIcon}>
                    <Icon />
                  </span>
                  <div className={styles.itemText}>
                    <dt className={styles.label}>
                      <Text size={200}>{label}</Text>
                    </dt>
                    <dd style={{ margin: 0 }}>
                      <Text weight="semibold">{value}</Text>
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            {request.managerComment && (
              <MessageBar
                intent={request.status === 'Rejected' ? 'error' : request.status === 'Approved' ? 'success' : 'info'}
              >
                <MessageBarBody>
                  <MessageBarTitle>Comment from {request.approverName}</MessageBarTitle>
                  {request.managerComment}
                </MessageBarBody>
              </MessageBar>
            )}

            {actionError && (
              <MessageBar intent="error">
                <MessageBarBody>{actionError}</MessageBarBody>
              </MessageBar>
            )}

            {canModify && (
              <div className={styles.actions}>
                <Button
                  appearance="primary"
                  icon={<Edit20Regular />}
                  onClick={() => navigate(`/request/${request.id}/edit`)}
                >
                  Edit
                </Button>
                <Button icon={<Dismiss20Regular />} onClick={() => setConfirmOpen(true)}>
                  Cancel request
                </Button>
              </div>
            )}
          </div>
        </Card>

        <Card className={styles.side}>
          <Text weight="semibold">People</Text>
          <div className={styles.person}>
            <Avatar name={request.requesterName} color="colorful" size={40} />
            <div className={styles.personText}>
              <Text size={200} className={styles.label}>
                Requested by
              </Text>
              <Text weight="semibold">{request.requesterName}</Text>
              <Text size={200} className={styles.email}>
                {request.requesterEmail}
              </Text>
            </div>
          </div>
          <div className={styles.divider} />
          <div className={styles.person}>
            <Avatar name={request.approverName} color="colorful" size={40} />
            <div className={styles.personText}>
              <Text size={200} className={styles.label}>
                Approver
              </Text>
              <Text weight="semibold">{request.approverName}</Text>
              <Text size={200} className={styles.email}>
                {request.approverEmail}
              </Text>
            </div>
          </div>
          <div className={styles.divider} />
          <Text size={200} className={styles.label}>
            CC ({request.ccPeople.length})
          </Text>
          {request.ccPeople.length === 0 ? (
            <Text size={200} className={styles.label}>
              No one was CC'd on this request.
            </Text>
          ) : (
            request.ccPeople.map((person) => (
              <div key={person.email} className={styles.person}>
                <Avatar name={person.name} color="colorful" size={28} />
                <div className={styles.personText}>
                  <Text size={300} weight="semibold">
                    {person.name}
                  </Text>
                  <Text size={200} className={styles.email}>
                    {person.email}
                  </Text>
                </div>
              </div>
            ))
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel this leave request?"
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        busy={cancelling}
        onConfirm={handleCancel}
        onDismiss={() => setConfirmOpen(false)}
      >
        The request for {request.days} {request.days === 1 ? 'day' : 'days'} ({formatDate(request.startDate)} to{' '}
        {formatDate(request.endDate)}) will be marked as Cancelled. This can't be undone.
      </ConfirmDialog>
    </>
  );
}
