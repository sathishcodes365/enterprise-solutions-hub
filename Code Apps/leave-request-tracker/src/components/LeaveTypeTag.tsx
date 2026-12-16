import { makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { leaveTypeColorKey, leaveTypeIcon, useLeaveTypeColors } from '../theme/leaveTypeStyles';
import type { LeaveType } from '../types/leave';

const useStyles = makeStyles({
  tag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    padding: `2px ${tokens.spacingHorizontalS} 2px ${tokens.spacingHorizontalXS}`,
    borderRadius: tokens.borderRadiusCircular,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    whiteSpace: 'nowrap',
  },
});

export function LeaveTypeTag({ type }: { type: LeaveType }) {
  const styles = useStyles();
  const colors = useLeaveTypeColors();
  const Icon = leaveTypeIcon[type];
  return (
    <span className={mergeClasses(styles.tag, colors[leaveTypeColorKey(type)])}>
      <Icon />
      {type}
    </span>
  );
}
