import { Card, Text, makeStyles, tokens } from '@fluentui/react-components';
import { Info20Regular } from '@fluentui/react-icons';
import type { ReactNode } from 'react';
import { LEAVE_TYPES } from '../types/leave';
import { LeaveTypeTag } from './LeaveTypeTag';

const useStyles = makeStyles({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 2fr) minmax(240px, 1fr)',
    gap: tokens.spacingHorizontalXL,
    alignItems: 'start',
    '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  formCard: { padding: tokens.spacingVerticalXXL },
  heading: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalXXS, marginBottom: tokens.spacingVerticalXL },
  muted: { color: tokens.colorNeutralForeground3 },
  side: { padding: tokens.spacingVerticalXL, gap: tokens.spacingVerticalM },
  sideTitle: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, color: tokens.colorBrandForeground1 },
  tags: { display: 'flex', flexWrap: 'wrap', gap: tokens.spacingHorizontalS },
  list: { margin: 0, paddingLeft: tokens.spacingHorizontalL, display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS },
});

/** Two-column layout for New / Edit Request: the form card on the left, guidance on the right. */
export function FormLayout({ title, subtitle, children }: { title: ReactNode; subtitle: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <div className={styles.grid}>
      <Card className={styles.formCard}>
        <div className={styles.heading}>
          <Text as="h2" size={500} weight="semibold">
            {title}
          </Text>
          <Text className={styles.muted}>{subtitle}</Text>
        </div>
        {children}
      </Card>
      <Card className={styles.side}>
        <Text weight="semibold" className={styles.sideTitle}>
          <Info20Regular /> Good to know
        </Text>
        <div className={styles.tags}>
          {LEAVE_TYPES.map((type) => (
            <LeaveTypeTag key={type} type={type} />
          ))}
        </div>
        <ul className={styles.list}>
          <li>
            <Text size={300}>Only weekdays are counted. Saturdays and Sundays are skipped.</Text>
          </li>
          <li>
            <Text size={300}>Your request goes to your direct manager (from your Office 365 profile) for approval.</Text>
          </li>
          <li>
            <Text size={300}>Use CC to keep HR or teammates informed. CC'd people can't approve.</Text>
          </li>
          <li>
            <Text size={300}>You can edit or cancel a request while it is Pending.</Text>
          </li>
          <li>
            <Text size={300}>Requests are never deleted; cancelled ones stay in your history.</Text>
          </li>
        </ul>
      </Card>
    </div>
  );
}
