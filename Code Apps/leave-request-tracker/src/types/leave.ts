export const LEAVE_TYPES = ['Casual', 'Sick', 'Earned', 'Work from home'] as const;
export type LeaveType = (typeof LEAVE_TYPES)[number];

export const LEAVE_STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled'] as const;
export type LeaveStatus = (typeof LEAVE_STATUSES)[number];

/** A person from the directory (Office 365 Users later: DisplayName + Mail). */
export interface Person {
  name: string;
  email: string;
}

export interface LeaveRequest {
  id: string;
  /** Reason for the leave. Maps to the SharePoint "Title" column later. */
  title: string;
  leaveType: LeaveType;
  /** ISO date, YYYY-MM-DD */
  startDate: string;
  /** ISO date, YYYY-MM-DD */
  endDate: string;
  /** Weekdays only, calculated from startDate/endDate. */
  days: number;
  status: LeaveStatus;
  requesterName: string;
  requesterEmail: string;
  approverName: string;
  approverEmail: string;
  managerComment?: string;
  /** People kept informed about this request (not approvers). */
  ccPeople: Person[];
  /** ISO date-time */
  createdOn: string;
}

/** Fields the employee fills in on the New / Edit Request form. */
export interface LeaveRequestInput {
  title: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  ccPeople: Person[];
}

export interface CurrentUser {
  /** Office 365 Users: MyProfileV2().displayName */
  name: string;
  /** Office 365 Users: MyProfileV2().mail */
  email: string;
  isManager: boolean;
  /** Office 365 Users: ManagerV2(myId).displayName. Empty if the user has no manager. */
  managerName: string;
  /** Office 365 Users: ManagerV2(myId).mail. Empty if the user has no manager. */
  managerEmail: string;
}

export function isLeaveType(value: unknown): value is LeaveType {
  return typeof value === 'string' && (LEAVE_TYPES as readonly string[]).includes(value);
}

export function isLeaveStatus(value: unknown): value is LeaveStatus {
  return typeof value === 'string' && (LEAVE_STATUSES as readonly string[]).includes(value);
}
