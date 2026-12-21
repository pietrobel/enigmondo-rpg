import { ObjectConsoleType } from '../../types.ts';

export const CONSOLE_TYPE_LABELS: Record<ObjectConsoleType, string> = {
  stele_digits: 'Stele a cifre incise',
  analog_dial: 'Quadrante analogico a rulli',
  chalkboard_tiles: 'Lavagna con tessere',
  combination_lock: 'Serratura a combinazione',
  parchment_keypad: 'Pergamena con tastierino compatto',
  fraction_pie: 'Pietra circolare delle frazioni',
  number_line: 'Colonna graduata (retta numerica)',
  balance_scale: 'Bilancia con pesi e contrappesi',
  coordinate_grid: 'Griglia di coordinate cliccabile',
  order_tiles: 'Lastra con tessere da ordinare',
  measure_ruler: 'Righello d’ottone graduato',
  data_table: 'Abaco / tabella a colonne',
};

export { SteleDigitsConsole } from './SteleDigitsConsole.tsx';
export { AnalogDialConsole } from './AnalogDialConsole.tsx';
export { ChalkboardTilesConsole } from './ChalkboardTilesConsole.tsx';
export { CombinationLockConsole } from './CombinationLockConsole.tsx';
export { ParchmentKeypadConsole } from './ParchmentKeypadConsole.tsx';
export { FractionPieConsole } from './FractionPieConsole.tsx';
export { NumberLineConsole } from './NumberLineConsole.tsx';
export { BalanceScaleConsole } from './BalanceScaleConsole.tsx';
export { CoordinateGridConsole } from './CoordinateGridConsole.tsx';
export { OrderTilesConsole } from './OrderTilesConsole.tsx';
export { MeasureRulerConsole } from './MeasureRulerConsole.tsx';
export { DataTableConsole } from './DataTableConsole.tsx';
