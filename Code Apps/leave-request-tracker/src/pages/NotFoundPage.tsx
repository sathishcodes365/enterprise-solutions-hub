import { Button } from '@fluentui/react-components';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/PageStates';

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <EmptyState
      title="Page not found"
      message="The page you're looking for doesn't exist."
      action={<Button onClick={() => navigate('/')}>Go to My Requests</Button>}
    />
  );
}
