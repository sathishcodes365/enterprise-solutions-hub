import { Badge, type BadgeProps } from '@fluentui/react-components';
import type { LeaveStatus } from '../types/leave';

const statusColor: Record<LeaveStatus, BadgeProps['color']> = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
  Cancelled: 'subtle',
};

export function StatusBadge({ status, size = 'medium' }: { status: LeaveStatus; size?: BadgeProps['size'] }) {
  return (
    <Badge appearance="tint" color={statusColor[status]} size={size} shape="rounded">
      {status}
    </Badge>
  );
}
