import { Card, Text, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import type { ReactNode } from 'react';

export type CardAccent = 'marigold' | 'green' | 'blue' | 'purple' | 'red';

const useStyles = makeStyles({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacingHorizontalL,
    padding: tokens.spacingVerticalL,
    borderLeftWidth: '4px',
    borderLeftStyle: 'solid',
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '48px',
    height: '48px',
    borderRadius: tokens.borderRadiusXLarge,
    fontSize: '24px',
  },
  text: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  label: { color: tokens.colorNeutralForeground3 },
  value: { fontVariantNumeric: 'tabular-nums', lineHeight: tokens.lineHeightHero800 },
  caption: { color: tokens.colorNeutralForeground3 },

  marigold: { borderLeftColor: tokens.colorPaletteMarigoldBorderActive },
  marigoldIcon: { backgroundColor: tokens.colorPaletteMarigoldBackground2, color: tokens.colorPaletteMarigoldForeground2 },
  green: { borderLeftColor: tokens.colorPaletteGreenBorderActive },
  greenIcon: { backgroundColor: tokens.colorPaletteGreenBackground2, color: tokens.colorPaletteGreenForeground2 },
  blue: { borderLeftColor: tokens.colorPaletteBlueBorderActive },
  blueIcon: { backgroundColor: tokens.colorPaletteBlueBackground2, color: tokens.colorPaletteBlueForeground2 },
  purple: { borderLeftColor: tokens.colorPalettePurpleBorderActive },
  purpleIcon: { backgroundColor: tokens.colorPalettePurpleBackground2, color: tokens.colorPalettePurpleForeground2 },
  red: { borderLeftColor: tokens.colorPaletteRedBorderActive },
  redIcon: { backgroundColor: tokens.colorPaletteRedBackground2, color: tokens.colorPaletteRedForeground2 },
});

interface SummaryCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  accent: CardAccent;
  caption?: string;
}

export function SummaryCard({ label, value, icon, accent, caption }: SummaryCardProps) {
  const styles = useStyles();
  return (
    <Card className={mergeClasses(styles.card, styles[accent])}>
      <span className={mergeClasses(styles.icon, styles[`${accent}Icon`])}>{icon}</span>
      <div className={styles.text}>
        <Text size={300} className={styles.label}>
          {label}
        </Text>
        <Text size={800} weight="bold" className={styles.value}>
          {value}
        </Text>
        {caption && (
          <Text size={200} className={styles.caption}>
            {caption}
          </Text>
        )}
      </div>
    </Card>
  );
}
