import {
  Button,
  Card,
  Tab,
  TabList,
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
  Add20Regular,
  CalendarCheckmark24Regular,
  CalendarClock24Regular,
  CalendarEmpty24Regular,
  CheckmarkCircle24Regular,
  ChevronRight20Regular,
} from '@fluentui/react-icons';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LeaveTypeTag } from '../components/LeaveTypeTag';
import { EmptyState, ErrorState, LoadingState } from '../components/PageStates';
import { StatusBadge } from '../components/StatusBadge';
import { SummaryCard } from '../components/SummaryCard';
import { useCurrentUser } from '../context/UserContext';
import { useAsync } from '../hooks/useAsync';
import { getMyRequests } from '../services/leaveService';
import { gradients } from '../theme/theme';
import { leaveTypeColorKey, leaveTypeIcon, useLeaveTypeColors } from '../theme/leaveTypeStyles';
import { LEAVE_STATUSES, LEAVE_TYPES, isLeaveStatus, type LeaveStatus } from '../types/leave';
import { formatDate, yearOf } from '../utils/dates';

type StatusFilter = LeaveStatus | 'All';

const useStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalXL },

  banner: {
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalL,
    padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXXL}`,
    borderRadius: tokens.borderRadiusXLarge,
    backgroundImage: gradients.banner,
    color: '#FFFFFF',
    boxShadow: tokens.shadow8,
  },
  bannerText: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalXS, position: 'relative' },
  bannerSub: { opacity: 0.9 },
  bannerButton: {
    position: 'relative',
    backgroundColor: '#FFFFFF',
    color: '#3B2E9E',
    border: 'none',
    ':hover': { backgroundColor: '#F1EEFF', color: '#2B2A8C' },
    ':hover:active': { backgroundColor: '#E4DEFF', color: '#2B2A8C' },
  },
  bubble: {
    position: 'absolute',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    pointerEvents: 'none',
  },
  bubbleOne: { width: '220px', height: '220px', right: '-60px', top: '-90px' },
  bubbleTwo: { width: '140px', height: '140px', right: '180px', bottom: '-80px' },

  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: tokens.spacingHorizontalL,
  },

  sectionTitle: { display: 'block', marginBottom: tokens.spacingVerticalM },
  typeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: tokens.spacingHorizontalL,
  },
  typeTile: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalL,
    borderRadius: tokens.borderRadiusXLarge,
  },
  typeHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  typeIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  typeValue: { fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 },
  typeCaption: { opacity: 0.85 },

  listCard: { padding: 0, gap: 0 },
  listHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalXL} 0`,
  },
  tabs: { padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`, overflowX: 'auto' },
  tableWrap: { overflowX: 'auto', borderTop: `1px solid ${tokens.colorNeutralStroke2}` },
  headerCell: { fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3 },
  row: {
    cursor: 'pointer',
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '-2px' },
  },
  firstCell: { paddingLeft: tokens.spacingHorizontalXL },
  reason: {
    maxWidth: '260px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontWeight: tokens.fontWeightSemibold,
  },
  numeric: { fontVariantNumeric: 'tabular-nums' },
  chevron: { color: tokens.colorNeutralForeground3, display: 'flex' },
});

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function MyRequestsPage() {
  const styles = useStyles();
  const typeColors = useLeaveTypeColors();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const [filter, setFilter] = useState<StatusFilter>('All');
  const { data: requests, loading, error, reload } = useAsync(getMyRequests, []);
  const thisYear = new Date().getFullYear();

  const summary = useMemo(() => {
    const list = requests ?? [];
    const approvedThisYear = list.filter((r) => r.status === 'Approved' && yearOf(r.startDate) === thisYear);
    return {
      pending: list.filter((r) => r.status === 'Pending').length,
      approved: list.filter((r) => r.status === 'Approved').length,
      daysTaken: approvedThisYear.reduce((total, r) => total + r.days, 0),
      byType: LEAVE_TYPES.map((type) => {
        const ofType = approvedThisYear.filter((r) => r.leaveType === type);
        return { type, days: ofType.reduce((total, r) => total + r.days, 0), count: ofType.length };
      }),
    };
  }, [requests, thisYear]);

  const visible = useMemo(
    () => (requests ?? []).filter((r) => filter === 'All' || r.status === filter),
    [requests, filter],
  );

  const firstName = user.name.split(' ')[0];
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className={styles.page}>
      <section className={styles.banner}>
        <span className={mergeClasses(styles.bubble, styles.bubbleOne)} />
        <span className={mergeClasses(styles.bubble, styles.bubbleTwo)} />
        <div className={styles.bannerText}>
          <Text size={700} weight="bold">
            {greeting()}, {firstName}!
          </Text>
          <Text size={300} className={styles.bannerSub}>
            {today}
            {requests && ` · ${summary.pending} ${summary.pending === 1 ? 'request is' : 'requests are'} awaiting approval`}
          </Text>
        </div>
        <Button
          className={styles.bannerButton}
          size="large"
          shape="circular"
          icon={<Add20Regular />}
          onClick={() => navigate('/new')}
        >
          Apply Leave
        </Button>
      </section>

      {loading && <LoadingState label="Loading your requests..." />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && requests && (
        <>
          <div className={styles.cards}>
            <SummaryCard
              accent="marigold"
              label="Pending"
              value={summary.pending}
              caption="Waiting for your manager"
              icon={<CalendarClock24Regular />}
            />
            <SummaryCard
              accent="green"
              label="Approved"
              value={summary.approved}
              caption="All time"
              icon={<CheckmarkCircle24Regular />}
            />
            <SummaryCard
              accent="blue"
              label="Days taken"
              value={summary.daysTaken}
              caption={`Approved leave in ${thisYear}`}
              icon={<CalendarCheckmark24Regular />}
            />
          </div>

          <section>
            <Text as="h2" size={500} weight="semibold" className={styles.sectionTitle}>
              Leave used by type · {thisYear}
            </Text>
            <div className={styles.typeGrid}>
              {summary.byType.map(({ type, days, count }) => {
                const Icon = leaveTypeIcon[type];
                return (
                  <div key={type} className={mergeClasses(styles.typeTile, typeColors[leaveTypeColorKey(type)])}>
                    <div className={styles.typeHeader}>
                      <Text weight="semibold">{type}</Text>
                      <span className={styles.typeIcon}>
                        <Icon />
                      </span>
                    </div>
                    <Text size={800} weight="bold" className={styles.typeValue}>
                      {days}
                    </Text>
                    <Text size={200} className={styles.typeCaption}>
                      {days === 1 ? 'day' : 'days'} · {count} {count === 1 ? 'request' : 'requests'}
                    </Text>
                  </div>
                );
              })}
            </div>
          </section>

          <Card className={styles.listCard}>
            <div className={styles.listHeader}>
              <Text as="h2" size={500} weight="semibold">
                My leave requests
              </Text>
              <Button appearance="primary" icon={<Add20Regular />} onClick={() => navigate('/new')}>
                New Request
              </Button>
            </div>
            <TabList
              className={styles.tabs}
              selectedValue={filter}
              onTabSelect={(_, data) => setFilter(isLeaveStatus(data.value) ? data.value : 'All')}
            >
              <Tab value="All">All ({requests.length})</Tab>
              {LEAVE_STATUSES.map((status) => (
                <Tab key={status} value={status}>
                  {status} ({requests.filter((r) => r.status === status).length})
                </Tab>
              ))}
            </TabList>

            {visible.length === 0 ? (
              <EmptyState
                icon={<CalendarEmpty24Regular />}
                title={filter === 'All' ? 'No leave requests yet' : `No ${filter.toLowerCase()} requests`}
                message={filter === 'All' ? 'When you request leave, it will show up here.' : undefined}
                action={
                  filter === 'All' ? (
                    <Button appearance="primary" icon={<Add20Regular />} onClick={() => navigate('/new')}>
                      New Request
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className={styles.tableWrap}>
                <Table aria-label="My leave requests">
                  <TableHeader>
                    <TableRow>
                      <TableHeaderCell className={mergeClasses(styles.headerCell, styles.firstCell)}>Reason</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Type</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Start</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>End</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Days</TableHeaderCell>
                      <TableHeaderCell className={styles.headerCell}>Status</TableHeaderCell>
                      <TableHeaderCell aria-label="Open" style={{ width: '40px' }} />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visible.map((request) => (
                      <TableRow
                        key={request.id}
                        className={styles.row}
                        tabIndex={0}
                        onClick={() => navigate(`/request/${request.id}`)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            navigate(`/request/${request.id}`);
                          }
                        }}
                      >
                        <TableCell className={styles.firstCell}>
                          <div className={styles.reason} title={request.title}>
                            {request.title}
                          </div>
                        </TableCell>
                        <TableCell>
                          <LeaveTypeTag type={request.leaveType} />
                        </TableCell>
                        <TableCell>{formatDate(request.startDate)}</TableCell>
                        <TableCell>{formatDate(request.endDate)}</TableCell>
                        <TableCell className={styles.numeric}>{request.days}</TableCell>
                        <TableCell>
                          <StatusBadge status={request.status} />
                        </TableCell>
                        <TableCell>
                          <span className={styles.chevron}>
                            <ChevronRight20Regular />
                          </span>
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
    </div>
  );
}
