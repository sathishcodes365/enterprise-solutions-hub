import { Switch, Tooltip, makeStyles, tokens } from '@fluentui/react-components';
import { WeatherMoon20Filled, WeatherSunny20Filled } from '@fluentui/react-icons';
import { useThemeMode } from '../context/ThemeModeContext';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXXS,
    padding: `0 ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorNeutralBackground3,
  },
  sun: { color: tokens.colorPaletteMarigoldForeground2, display: 'flex' },
  moon: { color: tokens.colorPaletteLavenderForeground2, display: 'flex' },
  switch: { marginLeft: '-4px', marginRight: '-4px' },
});

export function ThemeToggle() {
  const styles = useStyles();
  const { mode, toggleMode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Tooltip content={isDark ? 'Switch to light mode' : 'Switch to dark mode'} relationship="description">
      <div className={styles.root}>
        <span className={styles.sun} aria-hidden>
          <WeatherSunny20Filled />
        </span>
        <Switch className={styles.switch} checked={isDark} onChange={toggleMode} aria-label="Dark mode" />
        <span className={styles.moon} aria-hidden>
          <WeatherMoon20Filled />
        </span>
      </div>
    </Tooltip>
  );
}
