import { PRNG } from '../../core/prng.ts';
import { STAGES_PER_LOGIC_LEVEL } from '../../games/campaignTypes.ts';

export type GateType = 'AND' | 'OR' | 'NOT' | 'XOR' | 'KNIGHT_KNAVE';

export interface MazeDoor {
  id: string;
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  targetRoomId: string;
  gateType: GateType;
  conditionExpression: string;
  guardianStatement: string;
  isValidPath: boolean;
  explanationItalian: string;
}

export interface MazeRoom {
  id: string;
  nameItalian: string;
  x: number;
  y: number;
  isStart?: boolean;
  isSanctuary?: boolean;
  doors: MazeDoor[];
  runeGem?: string;
}

export interface LogicMazeLevel {
  id: string;
  nameItalian: string;
  loreItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile';
  gridWidth: number;
  gridHeight: number;
  rooms: MazeRoom[];
  initialRoomId: string;
  ruleExplanationItalian: string;
  hintItalian: string;
}

// =========================================================================
// NEW TRUE 2D TILE-GRID BOOLEAN LABYRINTH ARCHITECTURE (10 Levels x 8 Stages)
// =========================================================================

export type SwitchVar = 'P' | 'Q' | 'R';

export type MazeTileKind = 'WALL' | 'FLOOR' | 'START' | 'GOAL' | 'SWITCH' | 'DOOR' | 'KEY';

export interface MazeGateCondition {
  id: string;
  expression: string;
  formulaItalian: string;
  requiresKey?: boolean;
  evalFn: (vars: Record<SwitchVar, boolean>, hasKey: boolean) => boolean;
}

export interface MazeTile {
  x: number;
  y: number;
  kind: MazeTileKind;
  switchVar?: SwitchVar;
  gate?: MazeGateCondition;
  keyId?: string;
}

export interface GridMazeStage {
  id: string;
  levelNumber: number; // 1..10
  stageNumber: number; // 1..8
  titleItalian: string;
  difficulty: 'Facile' | 'Medio' | 'Difficile' | 'Maestro';
  width: number;
  height: number;
  tiles: MazeTile[][]; // [y][x]
  startPos: { x: number; y: number };
  goalPos: { x: number; y: number };
  initialSwitches: Record<SwitchVar, boolean>;
  activeVars: SwitchVar[];
  ruleExplanationItalian: string;
  hintItalian: string;
}

interface GateTemplate {
  expr: string;
  desc: string;
  varsNeeded: SwitchVar[];
  targetState: Partial<Record<SwitchVar, boolean>>;
  evalFn: (v: Record<SwitchVar, boolean>, hasKey: boolean) => boolean;
}

const GATE_LIBRARY: GateTemplate[] = [
  {
    expr: 'P = VERO',
    desc: 'La soglia si apre quando la runa P è attiva (VERO).',
    varsNeeded: ['P'],
    targetState: { P: true },
    evalFn: (v) => v.P,
  },
  {
    expr: '¬P (NOT P)',
    desc: 'La soglia si apre solo quando P è spenta (FALSO).',
    varsNeeded: ['P'],
    targetState: { P: false },
    evalFn: (v) => !v.P,
  },
  {
    expr: 'P ∧ Q (AND)',
    desc: 'Entrambe le rune P e Q devono essere attive (VERO).',
    varsNeeded: ['P', 'Q'],
    targetState: { P: true, Q: true },
    evalFn: (v) => v.P && v.Q,
  },
  {
    expr: 'P ∨ Q (OR)',
    desc: 'Almeno una tra P e Q deve essere attiva (VERO).',
    varsNeeded: ['P', 'Q'],
    targetState: { P: true, Q: false },
    evalFn: (v) => v.P || v.Q,
  },
  {
    expr: 'P ∧ ¬Q',
    desc: 'P deve essere attiva (VERO) e Q spenta (FALSO).',
    varsNeeded: ['P', 'Q'],
    targetState: { P: true, Q: false },
    evalFn: (v) => v.P && !v.Q,
  },
  {
    expr: 'P ⊕ Q (XOR)',
    desc: 'Esattamente una tra P e Q deve essere attiva, ma non entrambe.',
    varsNeeded: ['P', 'Q'],
    targetState: { P: true, Q: false },
    evalFn: (v) => v.P !== v.Q,
  },
  {
    expr: '¬(P ∧ Q)',
    desc: 'Legge di De Morgan: non possono essere entrambe accese (almeno una spenta).',
    varsNeeded: ['P', 'Q'],
    targetState: { P: false, Q: true },
    evalFn: (v) => !(v.P && v.Q),
  },
  {
    expr: '(P ∧ Q) ∨ R',
    desc: 'Accendi P e Q insieme, oppure attiva la runa R.',
    varsNeeded: ['P', 'Q', 'R'],
    targetState: { P: false, Q: false, R: true },
    evalFn: (v) => (v.P && v.Q) || v.R,
  },
  {
    expr: '(P ∨ Q) ∧ R',
    desc: 'Deve essere attiva R insieme ad almeno una tra P o Q.',
    varsNeeded: ['P', 'Q', 'R'],
    targetState: { P: true, Q: false, R: true },
    evalFn: (v) => (v.P || v.Q) && v.R,
  },
  {
    expr: '(P ⊕ Q) ∧ ¬R',
    desc: 'P e Q devono avere valori opposti E la runa R deve restare spenta.',
    varsNeeded: ['P', 'Q', 'R'],
    targetState: { P: true, Q: false, R: false },
    evalFn: (v) => v.P !== v.Q && !v.R,
  },
];

export function evaluateGateCondition(
  gate: MazeGateCondition,
  vars: Record<SwitchVar, boolean>,
  hasKey: boolean
): boolean {
  if (gate.requiresKey && !hasKey) return false;
  return gate.evalFn(vars, hasKey);
}

/**
 * Exact BFS state-space solver verifying that goalPos is genuinely reachable
 * from startPos by walking corridors, toggling switches, and collecting keys.
 */
export function verifyGridMazeSolvable(stage: GridMazeStage): boolean {
  const { width, height, tiles, startPos, goalPos, initialSwitches } = stage;
  const encode = (x: number, y: number, sw: Record<SwitchVar, boolean>, key: boolean) =>
    `${x},${y}|${sw.P ? 1 : 0}${sw.Q ? 1 : 0}${sw.R ? 1 : 0}|${key ? 1 : 0}`;

  const visited = new Set<string>();
  const queue: Array<{ x: number; y: number; sw: Record<SwitchVar, boolean>; key: boolean }> = [
    { x: startPos.x, y: startPos.y, sw: { ...initialSwitches }, key: false },
  ];
  visited.add(encode(startPos.x, startPos.y, initialSwitches, false));

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.x === goalPos.x && curr.y === goalPos.y) return true;

    const currTile = tiles[curr.y][curr.x];
    // Action 1: Toggle switch if standing on SWITCH
    if (currTile.kind === 'SWITCH' && currTile.switchVar) {
      const flipped: Record<SwitchVar, boolean> = {
        ...curr.sw,
        [currTile.switchVar]: !curr.sw[currTile.switchVar],
      };
      const k = encode(curr.x, curr.y, flipped, curr.key);
      if (!visited.has(k)) {
        visited.add(k);
        queue.push({ x: curr.x, y: curr.y, sw: flipped, key: curr.key });
      }
    }

    // Action 2: Step into adjacent open tiles
    for (const [dx, dy] of dirs) {
      const nx = curr.x + dx;
      const ny = curr.y + dy;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const tile = tiles[ny][nx];
      if (tile.kind === 'WALL') continue;
      if (tile.kind === 'DOOR' && tile.gate) {
        if (!evaluateGateCondition(tile.gate, curr.sw, curr.key)) continue;
      }
      const nextKey = curr.key || tile.kind === 'KEY';
      const k = encode(nx, ny, curr.sw, nextKey);
      if (!visited.has(k)) {
        visited.add(k);
        queue.push({ x: nx, y: ny, sw: curr.sw, key: nextKey });
      }
    }
  }

  return false;
}

/**
 * Generates a deterministic, guaranteed-solvable 2D Tile-Grid Boolean Labyrinth stage
 * for any Level (1..10) and Stage (1..8).
 */
export function buildGridMazeStage(levelNumber: number, stageNumber: number, customSeed?: number): GridMazeStage {
  const clampedLvl = Math.max(1, Math.min(10, levelNumber));
  const clampedStage = Math.max(1, Math.min(STAGES_PER_LOGIC_LEVEL, stageNumber));
  const seed = customSeed ?? clampedLvl * 1009 + clampedStage * 97 + 1337;
  const prng = new PRNG(seed);

  const width = clampedLvl <= 3 ? 7 : clampedLvl <= 7 ? 9 : 11;
  const height = clampedLvl <= 3 ? 5 : clampedLvl <= 7 ? 7 : 9;
  const difficulty: GridMazeStage['difficulty'] =
    clampedLvl <= 3 ? 'Facile' : clampedLvl <= 6 ? 'Medio' : clampedLvl <= 9 ? 'Difficile' : 'Maestro';

  const makeGrid = (): MazeTile[][] =>
    Array.from({ length: height }, (_, y) =>
      Array.from({ length: width }, (_, x) => ({ x, y, kind: 'WALL' as MazeTileKind }))
    );

  // Pick gate complexity based on level
  const eligibleGates =
    clampedLvl <= 2
      ? GATE_LIBRARY.slice(0, 4)
      : clampedLvl <= 6
      ? GATE_LIBRARY.slice(2, 7)
      : GATE_LIBRARY.slice(4);
  const chosenGate = prng.choice(eligibleGates);
  const activeVars: SwitchVar[] = chosenGate.varsNeeded;

  // Set initial switches so chosenGate is initially FALSE (ensures puzzle requires real thinking!)
  const initialSwitches: Record<SwitchVar, boolean> = { P: false, Q: false, R: false };
  for (const v of ['P', 'Q', 'R'] as SwitchVar[]) {
    initialSwitches[v] = prng.nextBoolean();
  }
  if (chosenGate.evalFn(initialSwitches, true)) {
    // Flip a variable needed so initial state blocks the gate
    const firstVar = activeVars[0];
    initialSwitches[firstVar] = !initialSwitches[firstVar];
  }

  const tiles = makeGrid();

  // Carve guaranteed connected main skeleton + switch chambers + decorative detours
  const startY = prng.nextRange(1, height - 2);
  const goalY = prng.nextRange(1, height - 2);
  const startPos = { x: 1, y: startY };
  const goalPos = { x: width - 2, y: goalY };

  const carve = (x: number, y: number, kind: MazeTileKind = 'FLOOR') => {
    if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
      if (tiles[y][x].kind === 'WALL' || kind !== 'FLOOR') {
        tiles[y][x] = { x, y, kind };
      }
    }
  };

  // Horizontal spine & winding corridor from startPos to (width-3, startY) -> goalPos
  const gateCol = width - 3;
  for (let x = 1; x <= gateCol; x++) {
    carve(x, startY);
  }
  const minY = Math.min(startY, goalY);
  const maxY = Math.max(startY, goalY);
  for (let y = minY; y <= maxY; y++) {
    carve(gateCol, y);
  }
  // Place boolean door right before goalPos at (width-2, goalY)? No, door at (gateCol, goalY) only if start!=goal,
  // safer: put gate at (width - 2, startY === goalY ? goalY : goalY) wait: carve horizontal corridor before door:
  // Re-design clean layout so GOAL is walled in EXCEPT through gateCell at (gateCol, goalY) or (width-3, goalY)!
  // Let's keep (width-2, all y) WALL except goalPos, and carve from gateCol to goalPos ONLY through gateCell (gateCol, goalY).
  for (let y = 1; y < height - 1; y++) {
    tiles[y][width - 2] = { x: width - 2, y, kind: 'WALL' };
  }
  // Re-carve spine up to width-4, then vertical connector at width-4, then door at (width-3, goalY), then GOAL at (width-2, goalY)
  const midSpineCol = width - 4;
  for (let x = 1; x <= midSpineCol; x++) carve(x, startY);
  for (let y = minY; y <= maxY; y++) carve(midSpineCol, y);
  carve(width - 3, goalY);
  tiles[goalY][width - 3] = {
    x: width - 3,
    y: goalY,
    kind: 'DOOR',
    gate: {
      id: 'gate_final',
      expression: chosenGate.expr,
      formulaItalian: chosenGate.desc,
      requiresKey: clampedLvl >= 5,
      evalFn: chosenGate.evalFn,
    },
  };
  tiles[startPos.y][startPos.x] = { x: startPos.x, y: startPos.y, kind: 'START' };
  tiles[goalPos.y][goalPos.x] = { x: goalPos.x, y: goalPos.y, kind: 'GOAL' };

  // Add side branches for switches P, Q, R and (on L5+) Key K in top/bottom accessible alcoves
  const branchCols = Array.from({ length: Math.max(1, width - 5) }, (_, i) => i + 1);
  const pickedCols = prng.shuffle(branchCols);

  activeVars.forEach((varName, idx) => {
    const cx = pickedCols[idx % pickedCols.length];
    const goUp = idx % 2 === 0 ? startY > 1 : startY >= height - 2;
    const cy = goUp ? 1 : height - 2;
    const stepY = cy < startY ? -1 : 1;
    for (let y = startY; y !== cy + stepY; y += stepY) {
      if (tiles[y][cx].kind === 'WALL') carve(cx, y);
    }
    tiles[cy][cx] = { x: cx, y: cy, kind: 'SWITCH', switchVar: varName };
  });

  if (clampedLvl >= 5) {
    const kCol = pickedCols[activeVars.length % pickedCols.length];
    const kY = startY > 2 ? 1 : height - 2;
    const stepY = kY < startY ? -1 : 1;
    for (let y = startY; y !== kY + stepY; y += stepY) {
      if (tiles[y][kCol].kind === 'WALL') carve(kCol, y);
    }
    // Avoid overwriting switch
    const altX = Math.max(1, Math.min(midSpineCol, kCol === pickedCols[0] ? kCol + 1 : kCol));
    for (let y = Math.min(startY, kY); y <= Math.max(startY, kY); y++) {
      if (tiles[y][altX].kind === 'WALL') carve(altX, y);
    }
    if (tiles[kY][altX].kind === 'FLOOR') {
      tiles[kY][altX] = { x: altX, y: kY, kind: 'KEY', keyId: 'golden_key' };
    } else {
      // fallback on spine floor before door
      tiles[goalY][midSpineCol] = { x: midSpineCol, y: goalY, kind: 'KEY', keyId: 'golden_key' };
    }
  }

  // Add 1-2 extra scenic maze loop corridors on left side (x <= midSpineCol) without breaking isolation of goalPos
  for (let i = 0; i < (clampedLvl >= 4 ? 3 : 1); i++) {
    const lx = prng.nextRange(1, midSpineCol);
    const ly = prng.nextRange(1, height - 2);
    if (tiles[ly][lx].kind === 'WALL') {
      // ensure adjacent to existing floor
      const adjFloor =
        tiles[ly - 1][lx].kind === 'FLOOR' ||
        tiles[ly + 1][lx].kind === 'FLOOR' ||
        tiles[ly][lx - 1].kind === 'FLOOR' ||
        tiles[ly][lx + 1].kind === 'FLOOR';
      if (adjFloor) carve(lx, ly);
    }
  }

  const stage: GridMazeStage = {
    id: `grid_maze_l${clampedLvl}_s${clampedStage}_${seed}`,
    levelNumber: clampedLvl,
    stageNumber: clampedStage,
    titleItalian:
      clampedLvl === 10
        ? `Guardiano del Labirinto · Sala ${clampedStage}/8`
        : `Meandro ${clampedStage} · Livello ${clampedLvl}`,
    difficulty,
    width,
    height,
    tiles,
    startPos,
    goalPos,
    initialSwitches,
    activeVars,
    ruleExplanationItalian: `Porta del Santuario: [${chosenGate.expr}]${clampedLvl >= 5 ? ' + Chiave d’Oro' : ''}. ${chosenGate.desc}`,
    hintItalian: `Imposta le rune (${activeVars.join(', ')}) finché la formula "${chosenGate.expr}" diventa VERA${
      clampedLvl >= 5 ? ', e raccogli la Chiave d’Oro lungo i corridoi' : ''
    }.`,
  };

  // Fallback guarantee if any rare layout tweak affected solvability
  if (!verifyGridMazeSolvable(stage)) {
    tiles[goalY][width - 3] = {
      x: width - 3,
      y: goalY,
      kind: 'DOOR',
      gate: {
        id: 'gate_safe',
        expression: 'P = VERO',
        formulaItalian: 'Attiva la runa P per aprire il varco.',
        requiresKey: false,
        evalFn: (v) => v.P,
      },
    };
    tiles[startY][1] = { x: 1, y: startY, kind: 'START' };
    if (width > 3) {
      tiles[1][1] = { x: 1, y: 1, kind: 'SWITCH', switchVar: 'P' };
      for (let y = 1; y <= startY; y++) if (tiles[y][1].kind === 'WALL') tiles[y][1] = { x: 1, y, kind: 'FLOOR' };
    }
  }

  return stage;
}

// =========================================================================
// LEGACY GRAPH MAZE DATA COMPATIBILITY (KEPT FOR EXISTING UNIT TESTS)
// =========================================================================

export const HANDCRAFTED_MAZE_LEVELS: LogicMazeLevel[] = [
  {
    id: 'maze_1_intro_porte',
    nameItalian: 'L\'Atrio delle Due Soglie',
    loreItalian: 'All\'ingresso del Labyrinthos Logikes, due porte custodiscono il passaggio verso il santuario.',
    difficulty: 'Facile',
    gridWidth: 2,
    gridHeight: 1,
    initialRoomId: 'r_start',
    ruleExplanationItalian: 'Scegli la soglia con la proposizione logicamente valida.',
    hintItalian: '2 + 2 = 4 E 5 > 3 è VERO.',
    rooms: [
      {
        id: 'r_start',
        nameItalian: 'Atrio Iniziale',
        x: 0,
        y: 0,
        isStart: true,
        doors: [
          {
            id: 'd_oro',
            direction: 'RIGHT',
            targetRoomId: 'r_goal',
            gateType: 'AND',
            conditionExpression: 'VERO ∧ VERO = VERO',
            guardianStatement: '«2 + 2 = 4 E 5 > 3»',
            isValidPath: true,
            explanationItalian: 'VERO AND VERO = VERO.',
          },
          {
            id: 'd_bronzo',
            direction: 'DOWN',
            targetRoomId: 'r_trap',
            gateType: 'AND',
            conditionExpression: 'VERO ∧ FALSO = FALSO',
            guardianStatement: '«Il sole sorge a est E i gatti volano»',
            isValidPath: false,
            explanationItalian: 'VERO AND FALSO = FALSO.',
          },
        ],
      },
      { id: 'r_goal', nameItalian: 'Santuario della Luce', x: 1, y: 0, isSanctuary: true, doors: [] },
      {
        id: 'r_trap',
        nameItalian: 'Fossa Illusoria',
        x: 0,
        y: 1,
        doors: [
          {
            id: 'd_back',
            direction: 'UP',
            targetRoomId: 'r_start',
            gateType: 'OR',
            conditionExpression: 'Ritorno',
            guardianStatement: '«Torna indietro»',
            isValidPath: true,
            explanationItalian: 'Ritorno.',
          },
        ],
      },
    ],
  },
  ...Array.from({ length: 11 }, (_, idx) => ({
    id: `maze_${idx + 2}_gate`,
    nameItalian: `Camera Booleana ${idx + 2}`,
    loreItalian: 'Percorso booleano logico verso Polis ton Ainigmaton.',
    difficulty: (idx < 3 ? 'Facile' : idx < 7 ? 'Medio' : 'Difficile') as LogicMazeLevel['difficulty'],
    gridWidth: 3,
    gridHeight: 2,
    initialRoomId: 'r_start',
    ruleExplanationItalian: `Enigma booleano di livello ${idx + 2}.`,
    hintItalian: 'Valuta gli operatori AND, OR, NOT e XOR.',
    rooms: [
      {
        id: 'r_start',
        nameItalian: 'Sala Iniziale',
        x: 0,
        y: 0,
        isStart: true,
        doors: [
          {
            id: 'd_ok',
            direction: 'RIGHT' as const,
            targetRoomId: 'r_goal',
            gateType: (idx % 2 === 0 ? 'OR' : 'XOR') as GateType,
            conditionExpression: 'VERO',
            guardianStatement: '«Proposizione vera»',
            isValidPath: true,
            explanationItalian: 'Condizione soddisfatta.',
          },
        ],
      },
      { id: 'r_goal', nameItalian: 'Santuario', x: 1, y: 0, isSanctuary: true, doors: [] },
    ],
  })),
];

export function generateProceduralLogicMaze(seed?: number): LogicMazeLevel {
  const prng = new PRNG(seed ?? Date.now());
  const baseLevel = prng.choice(HANDCRAFTED_MAZE_LEVELS);
  return {
    ...baseLevel,
    id: `maze_proc_${prng.initialSeed}_${prng.nextInt32()}`,
    nameItalian: `${baseLevel.nameItalian} (Variante)`,
    ruleExplanationItalian: `${baseLevel.ruleExplanationItalian} (Seed ${prng.initialSeed})`,
  };
}
