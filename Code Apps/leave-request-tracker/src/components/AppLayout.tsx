import { Avatar, Button, Text, Toaster, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { Navigation24Regular } from '@fluentui/react-icons';
import { useState } from 'react';
import { Outlet, matchPath, useLocation } from 'react-router-dom';
import { useCurrentUser } from '../context/UserContext';
import { TOASTER_ID } from '../hooks/useNotify';
import { Sidebar } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';

const MOBILE = '@media (max-width: 768px)';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  backdrop: {
    display: 'none',
    [MOBILE]: {
      display: 'block',
      position: 'fixed',
      inset: 0,
      zIndex: 15,
      backgroundColor: tokens.colorBackgroundOverlay,
    },
  },
  content: { flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalXXL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    [MOBILE]: { padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}` },
  },
  menuButton: { display: 'none', [MOBILE]: { display: 'inline-flex' } },
  titleBlock: { display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 },
  breadcrumb: { color: tokens.colorNeutralForeground3 },
  title: { margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  headerRight: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalL },
  headerUser: { [MOBILE]: { display: 'none' } },
  main: {
    flexGrow: 1,
    width: '100%',
    maxWidth: '1240px',
    margin: '0 auto',
    padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXXL}`,
    [MOBILE]: { padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalL}` },
  },
});

const PAGE_TITLES: { pattern: string; title: string }[] = [
  { pattern: '/', title: 'My Requests' },
  { pattern: '/new', title: 'Apply Leave' },
  { pattern: '/request/:id/edit', title: 'Edit Request' },
  { pattern: '/request/:id', title: 'Request Details' },
  { pattern: '/approvals', title: 'Team Approvals' },
];

function getPageTitle(pathname: string): string {
  return PAGE_TITLES.find((p) => matchPath(p.pattern, pathname))?.title ?? 'Not found';
}

export function AppLayout() {
  const styles = useStyles();
  const user = useCurrentUser();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = getPageTitle(pathname);

  return (
    <div className={styles.root}>
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        onNavigate={() => setMobileOpen(false)}
      />
      {mobileOpen && <div className={styles.backdrop} onClick={() => setMobileOpen(false)} aria-hidden />}

      <div className={styles.content}>
        <header className={styles.header}>
          <Button
            className={styles.menuButton}
            appearance="subtle"
            icon={<Navigation24Regular />}
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          />
          <div className={styles.titleBlock}>
            <Text size={200} className={styles.breadcrumb}>
              Leave / {title}
            </Text>
            <Text as="h1" size={600} weight="bold" className={mergeClasses(styles.title)}>
              {title}
            </Text>
          </div>
          <div className={styles.headerRight}>
            <ThemeToggle />
            <Avatar name={user.name} color="colorful" size={36} className={styles.headerUser} />
          </div>
        </header>

        <main className={styles.main}>
          <Outlet />
        </main>
      </div>

      <Toaster toasterId={TOASTER_ID} position="top-end" />
    </div>
  );
}
