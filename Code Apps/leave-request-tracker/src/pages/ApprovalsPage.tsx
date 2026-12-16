import {
  Avatar,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import {
  CalendarClock24Regular,
  Checkmark20Regular,
  Dismiss20Regular,
  People24Regular,
  PeopleCheckmark24Regular,
} from '@fluentui/react-icons';
import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DecisionDialog, type Decision } from '../components/DecisionDialog';
import { LeaveTypeTag } from '../components/LeaveTypeTag';
import { EmptyState, ErrorState, LoadingState } from '../components/PageStates';
import { SummaryCard } from '../components/SummaryCard';
import { useAsync } from '../hooks/useAsync';
import { useNotify } from '../hooks/useNotify';
import { approveRequest, getTeamRequests, rejectRequest } from '../services/leaveService';
import type { LeaveRequest } from '../types/leave';
import { formatDateRange } from '../utils/dates';
import { getErrorMessage } from '../utils/errors';

const useStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalXL },
  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: tokens.spacingHorizontalL,
  },
  listCard: { padding: 0, gap: 0 },
  listHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalXL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  muted: { color: tokens.colorNeutralForeground3 },
  tableWrap: { overflowX: 'auto' },
  headerCell: { fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3 },
  firstCell: { paddingLeft: tokens.spacingHorizontalXL },
  employee: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, padding: `${tokens.spacingVerticalS} 0` },
  link: {
    color: tokens.colorNeutralForeground1,
    fontWeight: tokens.fontWeightSemibold,
    textDecoration: 'none',
    ':hover': { textDecoration: 'underline', color: tokens.colorBrandForegroundLinkHover },
  },
  reason: { maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  numeric: { fontVariantNumeric: 'tabular-nums' },
  actions: { display: 'flex', gap: tokens.spacingHorizontalS },
  approve: {
    backgroundColor: tokens.colorPaletteGreenBackground3,
    color: tokens.colorNeutralForegroundOnBrand,
    border: 'none',
    ':hover': { backgroundColor: tokens.colorPaletteGreenForeground1, color: tokens.colorNeutralForegroundOnBrand },
    ':hover:active': { backgroundColor: tokens.colorPaletteGreenForeground1, color: tokens.colorNeutralForegroundOnBrand },
  },
  reject: {
    color: tokens.colorPaletteRedForeground1,
    border: `1px solid ${tokens.colorPaletteRedBorder2}`,
    ':hover': { color: tokens.colorPaletteRedForeground1, backgroundColor: tokens.colorPaletteRedBackground1 },
    ':hover:active': { color: tokens.colorPaletteRedForeground1, backgroundColor: tokens.colorPaletteRedBackground2 },
  },
});

interface PendingDecision {
  request: LeaveRequest;
  decision: Decision;
}

export function ApprovalsPage() {
  const styles = useStyles();
  const notify = useNotify();
  const { data: requests, loading, error, reload, setData } = useAsync(() => getTeamRequests('Pending'), []);

  const [pending, setPending] = useState<PendingDecision>();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string>();

  const stats = useMemo(() => {
    const list = requests ?? [];
    return {
      count: list.length,
      days: list.reduce((total, r) => total + r.days, 0),
      people: new Set(list.map((r) => r.requesterEmail.toLowerCase())).size,
    };
  }, [requests]);

  const openDialog = (request: LeaveRequest, decision: Decision) => {
    setActionError(undefined);
    setPending({ request, decision });
  };

  const handleConfirm = async (comment: string) => {
    if (!pending) return;
    const { request, decision } = pending;
    setBusy(true);
    setActionError(undefined);
    try {
      if (decision === 'approve') await approveRequest(request.id, comment);
      else await rejectRequest(request.id, comment);
      setData((list) => list?.filter((r) => r.id !== request.id));
      setPending(undefined);
      notify(
        `${decision === 'approve' ? 'Approved' : 'Rejected'} ${request.requesterName}'s request`,
        decision === 'approve' ? 'success' : 'warning',
      );
    } catch (e: unknown) {
      setActionError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.page}>
      {loading && <LoadingState label="Loading pending approvals..." />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && requests && (
        <>
          <div className={styles.cards}>
            <SummaryCard accent="marigold" label="Awaiting your action" value={stats.count} icon={<PeopleCheckmark24Regular />} />
            <SummaryCard accent="purple" label="Days requested" value={stats.days} icon={<CalendarClock24Regular />} />
            <SummaryCard accent="blue" label="Team members" value={stats.people} caption="With pending requests" icon={<People24Regular />} />
          </div>

          <Card className={styles.listCard}>
            <div className={styles.listHeader}>
              <Text as="h2" size={500} weight="semibold">
                Pending requests
              </Text>
              <Text size={200} className={styles.muted}>
                Requests from your team where you are the approver
              </Text>
            </div>

            {requests.length === 0 ? (
              <EmptyState
                icon={<PeopleCheckmark24Regular />}
                title="No pending approvals"
                message="You're all caught up. New requests from your team will appear here."
              />
            ) : (
              <div className={styles.tableWrap}>
                <Table aria-label="Pending approvals">
                  <TableHeader>
                    <TableRow>
                      <TableHeaderCell className={mergeClasses(styles.headerCell, styles.firstCell)}>Employee</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Type</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Dates</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Days</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Reason</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Actions</TableHeaderCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell className={styles.firstCell}>
                          <div className={styles.employee}>
                            <Avatar name={request.requesterName} color="colorful" size={32} />
                            <RouterLink to={`/request/${request.id}`} className={styles.link}>
                              {request.requesterName}
                            </RouterLink>
                          </div>
                        </TableCell>
                        <TableCell>
                          <LeaveTypeTag type={request.leaveType} />
                        </TableCell>
                        <TableCell>{formatDateRange(request.startDate, request.endDate)}</TableCell>
                        <TableCell className={styles.numeric}>{request.days}</TableCell>
                        <TableCell>
                          <div className={styles.reason} title={request.title}>
                            {request.title}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={styles.actions}>
                            <Button
                              size="small"
                              shape="circular"
                              className={styles.approve}
                              icon={<Checkmark20Regular />}
                              onClick={() => openDialog(request, 'approve')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="small"
                              shape="circular"
                              className={styles.reject}
                              icon={<Dismiss20Regular />}
                              onClick={() => openDialog(request, 'reject')}
                            >
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </>
      )}

      {pending && (
        <DecisionDialog
          key={`${pending.request.id}-${pending.decision}`}
          request={pending.request}
          decision={pending.decision}
          busy={busy}
          error={actionError}
          onConfirm={handleConfirm}
          onDismiss={() => setPending(undefined)}
        />
      )}
    </div>
  );
}
