/**
 * Local mock data. Only src/services/leaveService.ts may import this file.
 * It goes away when the service is switched to SharePoint + Office 365 Users.
 */
import type { CurrentUser, LeaveRequest, LeaveStatus, LeaveType, Person } from '../types/leave';
import { countWeekdays } from '../utils/dates';

/** Stands in for Office 365 Users MyProfileV2 + ManagerV2. */
export const mockCurrentUser: CurrentUser = {
  name: 'Alex Morgan',
  email: 'alex.morgan@contoso.com',
  isManager: true,
  managerName: 'Jordan Lee',
  managerEmail: 'jordan.lee@contoso.com',
};

const alex: Person = { name: mockCurrentUser.name, email: mockCurrentUser.email };
const jordan: Person = { name: mockCurrentUser.managerName, email: mockCurrentUser.managerEmail };
const sam: Person = { name: 'Sam Patel', email: 'sam.patel@contoso.com' };
const meera: Person = { name: 'Meera Iyer', email: 'meera.iyer@contoso.com' };
const daniel: Person = { name: 'Daniel Kim', email: 'daniel.kim@contoso.com' };
const priya: Person = { name: 'Priya Raman', email: 'priya.raman@contoso.com' };
const lisa: Person = { name: 'Lisa Thomas', email: 'lisa.thomas@contoso.com' };

/** Stands in for the Office 365 Users directory (SearchUserV2). */
export const mockDirectory: Person[] = [
  alex,
  jordan,
  sam,
  meera,
  daniel,
  priya,
  lisa,
  { name: 'Rahul Verma', email: 'rahul.verma@contoso.com' },
  { name: 'Emily Chen', email: 'emily.chen@contoso.com' },
  { name: 'Arjun Rao', email: 'arjun.rao@contoso.com' },
  { name: 'Kevin Brown', email: 'kevin.brown@contoso.com' },
  { name: 'Sofia Martinez', email: 'sofia.martinez@contoso.com' },
  { name: 'Nikhil Joshi', email: 'nikhil.joshi@contoso.com' },
];

function makeRequest(
  id: number,
  requester: Person,
  approver: Person,
  leaveType: LeaveType,
  title: string,
  startDate: string,
  endDate: string,
  status: LeaveStatus,
  createdOn: string,
  managerComment?: string,
  ccPeople: Person[] = [],
): LeaveRequest {
  return {
    id: String(id),
    title,
    leaveType,
    startDate,
    endDate,
    days: countWeekdays(startDate, endDate),
    status,
    requesterName: requester.name,
    requesterEmail: requester.email,
    approverName: approver.name,
    approverEmail: approver.email,
    managerComment,
    ccPeople,
    createdOn,
  };
}

export const mockRequests: LeaveRequest[] = [
  // Alex's own requests (approved by Alex's manager, Jordan)
  makeRequest(1, alex, jordan, 'Casual', 'Family function', '2026-03-12', '2026-03-13', 'Approved', '2026-02-25T09:15:00Z', 'Enjoy the celebration!'),
  makeRequest(2, alex, jordan, 'Sick', 'Flu and fever', '2026-06-01', '2026-06-03', 'Approved', '2026-06-01T07:40:00Z'),
  makeRequest(3, alex, jordan, 'Earned', 'Year-end vacation', '2026-12-21', '2026-12-24', 'Pending', '2026-11-20T11:05:00Z', undefined, [priya, sam]),
  makeRequest(4, alex, jordan, 'Work from home', 'Internet installation at home', '2026-12-08', '2026-12-08', 'Pending', '2026-11-27T16:30:00Z'),
  makeRequest(5, alex, jordan, 'Earned', 'Tech conference trip', '2026-09-14', '2026-09-18', 'Rejected', '2026-08-20T10:00:00Z', 'This is release week. Please pick other dates.'),
  makeRequest(6, alex, jordan, 'Casual', 'Personal errand', '2026-04-20', '2026-04-20', 'Cancelled', '2026-04-10T08:20:00Z'),

  // Alex's team (Alex is the approver)
  makeRequest(7, sam, alex, 'Sick', 'Dental surgery recovery', '2026-12-02', '2026-12-03', 'Pending', '2026-11-28T09:00:00Z'),
  makeRequest(8, meera, alex, 'Earned', 'Trip to visit family', '2026-12-14', '2026-12-18', 'Pending', '2026-11-18T13:45:00Z', undefined, [lisa]),
  makeRequest(9, daniel, alex, 'Work from home', 'Waiting for furniture delivery', '2026-12-04', '2026-12-04', 'Pending', '2026-11-29T18:10:00Z'),
  makeRequest(10, sam, alex, 'Casual', 'Moving to a new apartment', '2026-10-05', '2026-10-06', 'Approved', '2026-09-28T12:00:00Z', 'Approved. Good luck with the move.'),
];
