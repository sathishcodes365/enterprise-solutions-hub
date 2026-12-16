import { Avatar, Button, Text, Tooltip, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import {
  CalendarAdd24Filled,
  CalendarAdd24Regular,
  CalendarLtr20Filled,
  ChevronDoubleLeft20Regular,
  ChevronDoubleRight20Regular,
  DocumentBulletList24Filled,
  DocumentBulletList24Regular,
  PeopleCheckmark24Filled,
  PeopleCheckmark24Regular,
  type FluentIcon,
} from '@fluentui/react-icons';
import { NavLink } from 'react-router-dom';
import { useCurrentUser } from '../context/UserContext';
import { useThemeMode } from '../context/ThemeModeContext';
import { gradients } from '../theme/theme';

const MOBILE = '@media (max-width: 768px)';

const useStyles = makeStyles({
  sidebar: {
    position: 'sticky',
    top: 0,
    height: '100vh',
    width: '200px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    color: '#FFFFFF',
    transitionProperty: 'width, transform',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    zIndex: 20,
    boxShadow: tokens.shadow16,
    [MOBILE]: {
      position: 'fixed',
      left: 0,
      transform: 'translateX(-100%)',
    },
  },
  light: { backgroundImage: gradients.sidebarLight },
  dark: { backgroundImage: gradients.sidebarDark },
  collapsed: {
    width: '64px',
    [MOBILE]: { width: '200px' },
  },
  mobileOpen: {
    [MOBILE]: { transform: 'translateX(0)' },
  },

  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalM}`,
    minHeight: '40px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '32px',
    height: '32px',
    borderRadius: tokens.borderRadiusXLarge,
    backgroundImage: gradients.logo,
    boxShadow: tokens.shadow8,
  },
  brandText: { display: 'flex', flexDirection: 'column', lineHeight: 1.2, overflow: 'hidden' },
  brandSub: { opacity: 0.7 },

  sectionLabel: {
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalL}`,
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightSemibold,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    opacity: 0.6,
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    padding: `0 ${tokens.spacingHorizontalS}`,
    flexGrow: 1,
  },
  link: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalSNudge} ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusLarge,
    color: 'rgba(255, 255, 255, 0.78)',
    textDecoration: 'none',
    fontWeight: tokens.fontWeightMedium,
    whiteSpace: 'nowrap',
    ':hover': { backgroundColor: 'rgba(255, 255, 255, 0.10)', color: '#FFFFFF' },
    ':focus-visible': { outline: '2px solid #FFFFFF', outlineOffset: '-2px' },
  },
  linkActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    color: '#FFFFFF',
    fontWeight: tokens.fontWeightSemibold,
    '::before': {
      content: '""',
      position: 'absolute',
      left: '-8px',
      top: '8px',
      bottom: '8px',
      width: '4px',
      borderRadius: '0 4px 4px 0',
      backgroundColor: '#FFB547',
    },
  },
  linkCollapsed: { justifyContent: 'center', [MOBILE]: { justifyContent: 'flex-start' } },
  icon: { display: 'flex', flexShrink: 0 },

  footer: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingHorizontalS,
    borderTop: '1px solid rgba(255, 255, 255, 0.12)',
  },
  user: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: tokens.spacingHorizontalXS,
    overflow: 'hidden',
  },
  userText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  userEmail: { opacity: 0.7, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  collapseButton: {
    color: 'rgba(255, 255, 255, 0.8)',
    ':hover': { color: '#FFFFFF', backgroundColor: 'rgba(255, 255, 255, 0.10)' },
    ':hover:active': { color: '#FFFFFF', backgroundColor: 'rgba(255, 255, 255, 0.16)' },
    [MOBILE]: { display: 'none' },
  },
  hideWhenCollapsed: { [MOBILE]: { display: 'flex' } },
  hidden: { display: 'none' },
});

interface NavItem {
  to: string;
  label: string;
  icon: FluentIcon;
  activeIcon: FluentIcon;
  end?: boolean;
  managerOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'My Requests', icon: DocumentBulletList24Regular, activeIcon: DocumentBulletList24Filled, end: true },
  { to: '/new', label: 'Apply Leave', icon: CalendarAdd24Regular, activeIcon: CalendarAdd24Filled },
  {
    to: '/approvals',
    label: 'Team Approvals',
    icon: PeopleCheckmark24Regular,
    activeIcon: PeopleCheckmark24Filled,
    managerOnly: true,
  },
];

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onNavigate: () => void;
}

export function Sidebar({ collapsed, mobileOpen, onToggleCollapsed, onNavigate }: SidebarProps) {
  const styles = useStyles();
  const user = useCurrentUser();
  const { mode } = useThemeMode();
  // Labels are hidden on the collapsed desktop rail but always shown in the mobile drawer.
  const hideLabel = mergeClasses(collapsed && styles.hidden, collapsed && styles.hideWhenCollapsed);

  return (
    <aside
      className={mergeClasses(
        styles.sidebar,
        mode === 'dark' ? styles.dark : styles.light,
        collapsed && styles.collapsed,
        mobileOpen && styles.mobileOpen,
      )}
      aria-label="Sidebar"
    >
      <div className={styles.brand}>
        <span className={styles.logo}>
          <CalendarLtr20Filled />
        </span>
        <div className={mergeClasses(styles.brandText, hideLabel)}>
          <Text weight="bold" size={300}>
            Leave Tracker
          </Text>
          <Text size={200} className={styles.brandSub}>
            Request &amp; approve
          </Text>
        </div>
      </div>

      <div className={mergeClasses(styles.sectionLabel, hideLabel)}>Menu</div>
      <nav className={styles.nav} aria-label="Main">
        {NAV_ITEMS.filter((item) => !item.managerOnly || user.isManager).map((item) => {
          const link = (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              aria-label={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                mergeClasses(styles.link, isActive && styles.linkActive, collapsed && styles.linkCollapsed)
              }
            >
              {({ isActive }) => {
                const Icon = isActive ? item.activeIcon : item.icon;
                return (
                  <>
                    <span className={styles.icon}>
                      <Icon />
                    </span>
                    <span className={hideLabel}>{item.label}</span>
                  </>
                );
              }}
            </NavLink>
          );
          return collapsed ? (
            <Tooltip key={item.to} content={item.label} relationship="label" positioning="after">
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.user}>
          <Avatar name={user.name} size={28} color="colorful" />
          <div className={mergeClasses(styles.userText, hideLabel)}>
            <Text weight="semibold" size={300}>
              {user.name}
            </Text>
            <Text size={200} className={styles.userEmail}>
              {user.isManager ? 'Manager' : 'Employee'} · {user.email}
            </Text>
          </div>
        </div>
        <Button
          appearance="transparent"
          className={styles.collapseButton}
          icon={collapsed ? <ChevronDoubleRight20Regular /> : <ChevronDoubleLeft20Regular />}
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? undefined : 'Collapse'}
        </Button>
      </div>
    </aside>
  );
}
