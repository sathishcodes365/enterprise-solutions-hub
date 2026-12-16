import { makeStyles, tokens } from '@fluentui/react-components';
import {
  Airplane20Regular,
  Balloon20Regular,
  HeartPulse20Regular,
  Home20Regular,
  type FluentIcon,
} from '@fluentui/react-icons';
import type { LeaveType } from '../types/leave';

export const leaveTypeIcon: Record<LeaveType, FluentIcon> = {
  Casual: Balloon20Regular,
  Sick: HeartPulse20Regular,
  Earned: Airplane20Regular,
  'Work from home': Home20Regular,
};

/** Background/foreground color pair per leave type; Fluent palette tokens adapt to light and dark. */
export const useLeaveTypeColors = makeStyles({
  Casual: { backgroundColor: tokens.colorPaletteBlueBackground2, color: tokens.colorPaletteBlueForeground2 },
  Sick: { backgroundColor: tokens.colorPaletteCranberryBackground2, color: tokens.colorPaletteCranberryForeground2 },
  Earned: { backgroundColor: tokens.colorPaletteGreenBackground2, color: tokens.colorPaletteGreenForeground2 },
  wfh: { backgroundColor: tokens.colorPaletteLavenderBackground2, color: tokens.colorPaletteLavenderForeground2 },
});

export function leaveTypeColorKey(type: LeaveType): 'Casual' | 'Sick' | 'Earned' | 'wfh' {
  return type === 'Work from home' ? 'wfh' : type;
}
