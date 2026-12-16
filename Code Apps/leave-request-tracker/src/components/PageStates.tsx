import {
  Button,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
  Text,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import type { ReactNode } from 'react';

const useStyles = makeStyles({
  center: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalXXXL} ${tokens.spacingHorizontalL}`,
    textAlign: 'center',
  },
  fullPage: { minHeight: '100vh' },
  emptyIcon: { fontSize: '40px', color: tokens.colorNeutralForeground3 },
  muted: { color: tokens.colorNeutralForeground3 },
  errorWrap: { padding: tokens.spacingVerticalL },
});

export function LoadingState({ label = 'Loading...', fullPage }: { label?: string; fullPage?: boolean }) {
  const styles = useStyles();
  return (
    <div className={mergeClasses(styles.center, fullPage && styles.fullPage)}>
      <Spinner label={label} />
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  fullPage,
}: {
  message: string;
  onRetry?: () => void;
  fullPage?: boolean;
}) {
  const styles = useStyles();
  return (
    <div className={mergeClasses(styles.errorWrap, fullPage && styles.center, fullPage && styles.fullPage)}>
      <MessageBar intent="error">
        <MessageBarBody>
          <MessageBarTitle>Something went wrong</MessageBarTitle>
          {message}
        </MessageBarBody>
        {onRetry && (
          <MessageBarActions>
            <Button onClick={onRetry}>Retry</Button>
          </MessageBarActions>
        )}
      </MessageBar>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  const styles = useStyles();
  return (
    <div className={styles.center}>
      {icon && <span className={styles.emptyIcon}>{icon}</span>}
      <Text size={500} weight="semibold">
        {title}
      </Text>
      {message && <Text className={styles.muted}>{message}</Text>}
      {action}
    </div>
  );
}
