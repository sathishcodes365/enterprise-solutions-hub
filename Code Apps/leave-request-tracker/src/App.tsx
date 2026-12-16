import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { useCurrentUser } from './context/UserContext';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { EditRequestPage } from './pages/EditRequestPage';
import { MyRequestsPage } from './pages/MyRequestsPage';
import { NewRequestPage } from './pages/NewRequestPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RequestDetailsPage } from './pages/RequestDetailsPage';

function ManagerOnly({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  return user.isManager ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<MyRequestsPage />} />
        <Route path="new" element={<NewRequestPage />} />
        <Route path="request/:id" element={<RequestDetailsPage />} />
        <Route path="request/:id/edit" element={<EditRequestPage />} />
        <Route
          path="approvals"
          element={
            <ManagerOnly>
              <ApprovalsPage />
            </ManagerOnly>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
