/**
 * The ONLY data-access layer for the app. Screens call these functions and never touch data directly.
 *
 * Currently backed by in-memory mock data (resets on page reload).
 * To go live, replace the bodies below with:
 *   - Office 365 Users (MyProfile / Manager) for getCurrentUser
 *   - SharePoint list "LeaveRequests" for everything else
 * Keep the function signatures the same and no screen needs to change.
 */
import { mockCurrentUser, mockDirectory, mockRequests } from '../data/mockData';
import type { CurrentUser, LeaveRequest, LeaveRequestInput, LeaveStatus, Person } from '../types/leave';
import { countWeekdays } from '../utils/dates';
import { hasErrors, validateLeaveInput } from '../utils/validation';

const MOCK_LATENCY_MS = 400;

let requests: LeaveRequest[] = mockRequests.map(copy);
let nextId = requests.reduce((max, r) => Math.max(max, Number(r.id)), 0) + 1;

function respond<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), MOCK_LATENCY_MS));
}

function sameEmail(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function byNewest(a: LeaveRequest, b: LeaveRequest): number {
  return b.createdOn.localeCompare(a.createdOn);
}

function findRequest(id: string): LeaveRequest {
  const request = requests.find((r) => r.id === id);
  if (!request) throw new Error(`Leave request ${id} was not found.`);
  return request;
}

function assertPending(request: LeaveRequest, action: string): void {
  if (request.status !== 'Pending') {
    throw new Error(`Only pending requests can be ${action}. This request is ${request.status}.`);
  }
}

function assertValidInput(input: LeaveRequestInput): void {
  const errors = validateLeaveInput(input);
  if (hasErrors(errors)) {
    throw new Error(Object.values(errors).filter(Boolean).join(' '));
  }
}

function save(updated: LeaveRequest): LeaveRequest {
  requests = requests.map((r) => (r.id === updated.id ? updated : r));
  return copy(updated);
}

function copy(request: LeaveRequest): LeaveRequest {
  return { ...request, ccPeople: request.ccPeople.map((p) => ({ ...p })) };
}

const MAX_CC = 10;

/** De-duplicates CC people and removes the requester and approver (they are notified anyway). */
function normalizeCc(ccPeople: Person[], requesterEmail: string, approverEmail: string): Person[] {
  const seen = new Set([requesterEmail.toLowerCase(), approverEmail.toLowerCase()]);
  const result: Person[] = [];
  for (const person of ccPeople) {
    const email = person.email.trim().toLowerCase();
    if (!email || seen.has(email)) continue;
    seen.add(email);
    result.push({ name: person.name.trim() || person.email, email: person.email.trim() });
  }
  if (result.length > MAX_CC) throw new Error(`You can CC at most ${MAX_CC} people.`);
  return result;
}

/**
 * The signed-in user and their direct manager.
 * Office 365 Users later: MyProfileV2() for the user, then ManagerV2(profile.id) for the manager.
 */
export async function getCurrentUser(): Promise<CurrentUser> {
  return respond({ ...mockCurrentUser });
}

/**
 * Directory search for the CC picker (excludes the signed-in user).
 * Office 365 Users later: SearchUserV2({ searchTerm: query, top: 8 }).
 */
export async function searchPeople(query: string): Promise<Person[]> {
  const term = query.trim().toLowerCase();
  if (term.length < 2) return [];
  return respond(
    mockDirectory
      .filter((p) => !sameEmail(p.email, mockCurrentUser.email))
      .filter((p) => p.name.toLowerCase().includes(term) || p.email.toLowerCase().includes(term))
      .slice(0, 8)
      .map((p) => ({ ...p })),
  );
}

/** Requests the current user submitted, newest first. */
export async function getMyRequests(): Promise<LeaveRequest[]> {
  const me = mockCurrentUser.email;
  return respond(
    requests
      .filter((r) => sameEmail(r.requesterEmail, me))
      .sort(byNewest)
      .map(copy),
  );
}

/** Requests where the current user is the approver, optionally filtered by status, newest first. */
export async function getTeamRequests(status?: LeaveStatus): Promise<LeaveRequest[]> {
  const me = mockCurrentUser.email;
  return respond(
    requests
      .filter((r) => sameEmail(r.approverEmail, me) && (!status || r.status === status))
      .sort(byNewest)
      .map(copy),
  );
}

export async function getRequestById(id: string): Promise<LeaveRequest> {
  await respond(undefined);
  return copy(findRequest(id));
}

export async function createRequest(input: LeaveRequestInput): Promise<LeaveRequest> {
  await respond(undefined);
  assertValidInput(input);
  // The approver is always the requester's direct manager (Office 365 Users ManagerV2), never user-chosen.
  const { managerName, managerEmail } = mockCurrentUser;
  if (!managerEmail) {
    throw new Error('No manager is set on your Office 365 profile, so there is no one to approve this request.');
  }

  const created: LeaveRequest = {
    id: String(nextId++),
    title: input.title.trim(),
    leaveType: input.leaveType,
    startDate: input.startDate,
    endDate: input.endDate,
    days: countWeekdays(input.startDate, input.endDate),
    status: 'Pending',
    requesterName: mockCurrentUser.name,
    requesterEmail: mockCurrentUser.email,
    approverName: managerName,
    approverEmail: managerEmail,
    ccPeople: normalizeCc(input.ccPeople, mockCurrentUser.email, managerEmail),
    createdOn: new Date().toISOString(),
  };
  requests = [...requests, created];
  return copy(created);
}

export async function updateRequest(id: string, input: LeaveRequestInput): Promise<LeaveRequest> {
  await respond(undefined);
  const existing = findRequest(id);
  if (!sameEmail(existing.requesterEmail, mockCurrentUser.email)) {
    throw new Error('You can only edit your own requests.');
  }
  assertPending(existing, 'edited');
  assertValidInput(input);

  return save({
    ...existing,
    title: input.title.trim(),
    leaveType: input.leaveType,
    startDate: input.startDate,
    endDate: input.endDate,
    days: countWeekdays(input.startDate, input.endDate),
    ccPeople: normalizeCc(input.ccPeople, existing.requesterEmail, existing.approverEmail),
  });
}

/** Requests are never deleted; cancelling sets status = Cancelled. */
export async function cancelRequest(id: string): Promise<LeaveRequest> {
  await respond(undefined);
  const existing = findRequest(id);
  if (!sameEmail(existing.requesterEmail, mockCurrentUser.email)) {
    throw new Error('You can only cancel your own requests.');
  }
  assertPending(existing, 'cancelled');
  return save({ ...existing, status: 'Cancelled' });
}

export async function approveRequest(id: string, comment?: string): Promise<LeaveRequest> {
  await respond(undefined);
  const existing = findRequest(id);
  if (!sameEmail(existing.approverEmail, mockCurrentUser.email)) {
    throw new Error('You are not the approver for this request.');
  }
  assertPending(existing, 'approved');
  const trimmed = comment?.trim();
  return save({ ...existing, status: 'Approved', managerComment: trimmed || undefined });
}

export async function rejectRequest(id: string, comment: string): Promise<LeaveRequest> {
  await respond(undefined);
  const existing = findRequest(id);
  if (!sameEmail(existing.approverEmail, mockCurrentUser.email)) {
    throw new Error('You are not the approver for this request.');
  }
  assertPending(existing, 'rejected');
  const trimmed = comment.trim();
  if (!trimmed) throw new Error('A comment is required when rejecting a request.');
  return save({ ...existing, status: 'Rejected', managerComment: trimmed });
}
