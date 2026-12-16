import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Field,
  MessageBar,
  MessageBarBody,
  Spinner,
  Text,
  Textarea,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { useState } from 'react';
import type { LeaveRequest } from '../types/leave';
import { formatDateRange } from '../utils/dates';

export type Decision = 'approve' | 'reject';

const useStyles = makeStyles({
  content: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalM },
  rejectButton: {
    backgroundColor: tokens.colorPaletteRedBackground3,
    ':hover': { backgroundColor: tokens.colorPaletteRedForeground1 },
  },
});

interface DecisionDialogProps {
  request: LeaveRequest;
  decision: Decision;
  busy: boolean;
  error?: string;
  onConfirm: (comment: string) => void;
  onDismiss: () => void;
}

/** Approve / Reject dialog. A comment is optional to approve and required to reject. Remount per request (use a key). */
export function DecisionDialog({ request, decision, busy, error, onConfirm, onDismiss }: DecisionDialogProps) {
  const styles = useStyles();
  const [comment, setComment] = useState('');
  const [attempted, setAttempted] = useState(false);
  const isReject = decision === 'reject';
  const commentMissing = isReject && !comment.trim();

  const handleConfirm = () => {
    setAttempted(true);
    if (!commentMissing) onConfirm(comment);
  };

  return (
    <Dialog open onOpenChange={(_, data) => !data.open && !busy && onDismiss()}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>{isReject ? 'Reject leave request' : 'Approve leave request'}</DialogTitle>
          <DialogContent className={styles.content}>
            <Text>
              <strong>{request.requesterName}</strong> · {request.leaveType} · {formatDateRange(request.startDate, request.endDate)} (
              {request.days} {request.days === 1 ? 'day' : 'days'})
            </Text>
            <Text italic>"{request.title}"</Text>
            {request.ccPeople.length > 0 && (
              <Text size={200}>CC: {request.ccPeople.map((p) => p.name).join(', ')}</Text>
            )}
            <Field
              label={isReject ? 'Comment' : 'Comment (optional)'}
              required={isReject}
              validationMessage={attempted && commentMissing ? 'A comment is required to reject a request.' : undefined}
            >
              <Textarea
                value={comment}
                onChange={(_, data) => setComment(data.value)}
                placeholder={isReject ? 'Tell the employee why' : 'Add a note for the employee'}
                resize="vertical"
                disabled={busy}
              />
            </Field>
            {error && (
              <MessageBar intent="error">
                <MessageBarBody>{error}</MessageBarBody>
              </MessageBar>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={onDismiss} disabled={busy}>
              Cancel
            </Button>
            <Button
              appearance="primary"
              className={isReject ? styles.rejectButton : undefined}
              onClick={handleConfirm}
              disabled={busy}
              icon={busy ? <Spinner size="tiny" /> : undefined}
            >
              {isReject ? 'Reject' : 'Approve'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
