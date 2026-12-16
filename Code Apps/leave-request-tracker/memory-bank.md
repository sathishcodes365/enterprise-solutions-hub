# Leave Request Tracker — Memory Bank

## Project

- Path: `Code Apps/leave-request-tracker/`
- App name: Leave Request Tracker
- Stack: React 19 + TypeScript + Vite 7, Fluent UI React v9, react-router-dom (HashRouter)
- CLI: `@microsoft/power-apps-cli` 1.4.2 (project dev dependency, run via `npx --no-install pa`)
- Environment: not initialized yet (no `power.config.json`)
- App URL: not deployed (user is testing locally first)

## Completed Steps

- [x] Prerequisites validated (Node v26.13.1, Git 2.56.1)
- [x] Scaffold (npx degit, Vite template)
- [ ] Initialize (`pa app init`), skipped: no deploy requested yet
- [ ] Baseline deploy, skipped by user request
- [x] Implement app with LOCAL MOCK DATA (all 5 screens)
- [x] `npm run build` passes, `npm run lint` clean

## Build note (this machine)

Windows Application Control blocks Rollup's native binary (`rollup.win32-x64-msvc.node`).
`package.json` has `"overrides": { "rollup": "npm:@rollup/wasm-node@4.69.1" }` to use the WASM build.
Keep it when upgrading Vite, and bump the version to match the Rollup that Vite needs.

## Architecture

- `src/services/leaveService.ts`: the ONLY data-access layer. Functions: getCurrentUser, getMyRequests,
  getTeamRequests(status?), getRequestById, createRequest, updateRequest, cancelRequest, approveRequest,
  rejectRequest. Currently in-memory mock data (resets on reload, 400 ms simulated latency).
- `src/data/mockData.ts`: mock user (Alex Morgan, isManager = true, manager Jordan Lee) + 10 requests. Only the service imports it.
- `src/types/leave.ts`: LeaveRequest, LeaveRequestInput, CurrentUser, LEAVE_TYPES, LEAVE_STATUSES, type guards.
- `src/utils/`: dates (weekday count, formatting), validation (shared by form and service), errors.
- `src/hooks/`: useAsync (loading/error/reload/setData), useNotify (toasts).
- `src/context/UserContext.tsx`: loads current user once; `useCurrentUser()`.

## Design (greytHR-inspired, v2)

- Left sidebar (`components/Sidebar.tsx`): gradient, collapsible to an icon rail, drawer on mobile (<768px)
- Header (`components/AppLayout.tsx`): breadcrumb + page title from route, theme toggle, avatar
- Light/dark: `context/ThemeModeContext.tsx` wraps FluentProvider; choice saved in localStorage (`leave-tracker-theme`), defaults to OS setting
- Custom indigo/violet brand ramp + gradients in `theme/theme.ts`; leave-type colors/icons in `theme/leaveTypeStyles.ts`
- Home: welcome banner, colored stat cards, "leave used by type" tiles, request list card

## Screens (src/pages)

- `/` MyRequestsPage: summary cards, status tabs, table, empty state
- `/new` NewRequestPage
- `/request/:id` RequestDetailsPage: Edit / Cancel (confirm) when Pending and own request
- `/request/:id/edit` EditRequestPage: guarded to own + Pending
- `/approvals` ApprovalsPage: managers only (ManagerOnly route guard); approve/reject dialog, comment required to reject

## Shared components (src/components)

AppLayout (top bar, nav, Toaster), StatusBadge, SummaryCard, LeaveRequestForm, ConfirmDialog, DecisionDialog, PageStates (Loading/Error/Empty)

## Data Sources

- None yet (mock data). Planned:
  - SharePoint list `LeaveRequests` (via /add-sharepoint)
  - Office 365 Users (MyProfile + Manager for getCurrentUser; via /add-connector)
- Office 365 Users mapping:
  - `getCurrentUser()` = MyProfileV2 (name/email) + ManagerV2(profile.id) (direct manager = approver, never user-chosen)
  - `searchPeople(query)` = SearchUserV2({ searchTerm, top: 8 }), used by the CC PeoplePicker
- CC: `LeaveRequest.ccPeople: Person[]` (deduped, excludes requester/approver, max 10). For SharePoint use a
  multi-person column (or multiline text with JSON). CC is only stored; no notification is sent yet
  (needs Office 365 Outlook SendEmailV2 or a Power Automate flow).
- Switch-over: replace only the function bodies in `leaveService.ts`; keep the signatures.
  The SharePoint item ID is numeric, so convert to/from the string `id`. isManager needs a rule (e.g. has direct reports).

## Next Steps

- Test locally: `npm run dev`
- `pa app init -n 'Leave Request Tracker' -e <environment-id>` when ready to connect/deploy
- Add SharePoint + Office 365 Users, then swap leaveService.ts implementation
