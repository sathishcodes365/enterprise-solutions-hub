import {
  Avatar,
  Button,
  Field,
  Input,
  Select,
  Spinner,
  Text,
  Textarea,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { useState, type FormEvent } from 'react';
import { PersonAvailable16Regular } from '@fluentui/react-icons';
import { useCurrentUser } from '../context/UserContext';
import { LEAVE_TYPES, isLeaveType, type LeaveRequestInput, type LeaveType, type Person } from '../types/leave';
import { countWeekdays } from '../utils/dates';
import { hasErrors, validateLeaveInput, type LeaveInputErrors } from '../utils/validation';
import { PeoplePicker } from './PeoplePicker';

const useStyles = makeStyles({
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
    maxWidth: '560px',
  },
  dates: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: tokens.spacingHorizontalL,
  },
  days: {
    display: 'flex',
    alignItems: 'baseline',
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground3,
  },
  actions: { display: 'flex', gap: tokens.spacingHorizontalS, flexWrap: 'wrap' },
  approver: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground3,
  },
  approverText: { display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1 },
  muted: { color: tokens.colorNeutralForeground3, overflow: 'hidden', textOverflow: 'ellipsis' },
  source: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXXS,
    color: tokens.colorBrandForeground1,
    whiteSpace: 'nowrap',
  },
});

interface FormState {
  leaveType: LeaveType | '';
  startDate: string;
  endDate: string;
  title: string;
  ccPeople: Person[];
}

interface LeaveRequestFormProps {
  initialValue?: LeaveRequestInput;
  /** Who will approve: always the requester's direct manager (not editable). */
  approver: Person;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (input: LeaveRequestInput) => void;
  onCancel: () => void;
}

export function LeaveRequestForm({
  initialValue,
  approver,
  submitLabel,
  submitting,
  onSubmit,
  onCancel,
}: LeaveRequestFormProps) {
  const styles = useStyles();
  const user = useCurrentUser();
  const [form, setForm] = useState<FormState>(
    initialValue ?? { leaveType: '', startDate: '', endDate: '', title: '', ccPeople: [] },
  );
  const [errors, setErrors] = useState<LeaveInputErrors>({});
  const [attempted, setAttempted] = useState(false);

  const days = countWeekdays(form.startDate, form.endDate);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    const next = { ...form, [key]: value };
    setForm(next);
    // Once the user has tried to submit, re-validate live so errors clear as they fix them.
    if (attempted) setErrors(validateLeaveInput(next));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    const validation = validateLeaveInput(form);
    setErrors(validation);
    const { leaveType } = form;
    if (!hasErrors(validation) && isLeaveType(leaveType)) {
      onSubmit({
        leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        title: form.title,
        ccPeople: form.ccPeople,
      });
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field label="Approver" hint="Your direct manager approves this request. This can't be changed here.">
        <div className={styles.approver}>
          <Avatar name={approver.name || 'No manager'} color="colorful" size={32} />
          <div className={styles.approverText}>
            <Text weight="semibold">{approver.name || 'No manager found'}</Text>
            <Text size={200} className={styles.muted}>
              {approver.email || 'Ask HR to set your manager in Office 365'}
            </Text>
          </div>
          <Text size={200} className={styles.source}>
            <PersonAvailable16Regular /> Direct manager
          </Text>
        </div>
      </Field>

      <Field label="Leave type" required validationMessage={errors.leaveType}>
        <Select
          value={form.leaveType}
          onChange={(_, data) => update('leaveType', isLeaveType(data.value) ? data.value : '')}
          disabled={submitting}
        >
          <option value="" disabled>
            Select a leave type
          </option>
          {LEAVE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </Select>
      </Field>

      <div className={styles.dates}>
        <Field label="Start date" required validationMessage={errors.startDate}>
          <Input
            type="date"
            value={form.startDate}
            onChange={(_, data) => update('startDate', data.value)}
            disabled={submitting}
          />
        </Field>
        <Field label="End date" required validationMessage={errors.endDate}>
          <Input
            type="date"
            value={form.endDate}
            min={form.startDate || undefined}
            onChange={(_, data) => update('endDate', data.value)}
            disabled={submitting}
          />
        </Field>
      </div>

      <Field label="Days (weekdays only)" hint="Calculated automatically. Saturdays and Sundays are not counted.">
        <div className={styles.days} aria-live="polite">
          <Text size={500} weight="semibold">
            {days}
          </Text>
          <Text>{days === 1 ? 'day' : 'days'}</Text>
        </div>
      </Field>

      <Field label="Reason" required validationMessage={errors.title}>
        <Textarea
          value={form.title}
          onChange={(_, data) => update('title', data.value)}
          placeholder="e.g. Family function"
          maxLength={255}
          resize="vertical"
          disabled={submitting}
        />
      </Field>

      <Field
        label="CC (optional)"
        hint="These people are kept informed about this request. They don't approve it."
      >
        <PeoplePicker
          value={form.ccPeople}
          onChange={(people) => update('ccPeople', people)}
          excludeEmails={[user.email, approver.email]}
          placeholder="Search by name or email, e.g. HR or a teammate"
          disabled={submitting}
        />
      </Field>

      <div className={styles.actions}>
        <Button
          appearance="primary"
          type="submit"
          disabled={submitting}
          icon={submitting ? <Spinner size="tiny" /> : undefined}
        >
          {submitting ? 'Saving...' : submitLabel}
        </Button>
        <Button onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
