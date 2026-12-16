import { isLeaveType, type LeaveRequestInput } from '../types/leave';
import { countWeekdays, parseIsoDate } from './dates';

export type LeaveInputErrors = Partial<Record<keyof LeaveRequestInput, string>>;

/** Form values before validation: the leave type may still be unselected. */
export type LeaveFormValues = Omit<LeaveRequestInput, 'leaveType'> & { leaveType: string };

export function validateLeaveInput(input: LeaveFormValues): LeaveInputErrors {
  const errors: LeaveInputErrors = {};

  if (!isLeaveType(input.leaveType)) errors.leaveType = 'Select a leave type.';
  if (!input.title.trim()) errors.title = 'Enter a reason.';

  const start = parseIsoDate(input.startDate);
  const end = parseIsoDate(input.endDate);
  if (!start) errors.startDate = 'Select a start date.';
  if (!end) errors.endDate = 'Select an end date.';

  if (start && end) {
    if (end < start) {
      errors.endDate = 'End date must be on or after the start date.';
    } else if (countWeekdays(input.startDate, input.endDate) === 0) {
      errors.endDate = 'The selected dates contain no working days.';
    }
  }

  return errors;
}

export function hasErrors(errors: LeaveInputErrors): boolean {
  return Object.values(errors).some(Boolean);
}
