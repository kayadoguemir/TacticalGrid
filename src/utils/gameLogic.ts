import { Cell, GameState, Direction, Difficulty, Prediction } from '../types/game';

export const GRID_SIZE = 10;
export const WIN_SCORE = 1000;
export const CORRECT_POINTS = 100;
export const WRONG_PENALTY = -50;

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { dangerCount: number; hints: number; label: string; emoji: string }
> = {
  easy:   { dangerCount: 12, hints: 5, label: 'Kolay',  emoji: '😊' },
  medium: { dangerCount: 20, hints: 3, label: 'Orta',   emoji: '😐' },
  hard:   { dangerCount: 28, hints: 1, label: 'Zor',    emoji: '💀' },
};

export function createGrid(
  characterRow: number,
  characterCol: number,
  dangerCount: number
): Cell[][] {
  const dangers = new Set<string>();
  while (dangers.size < dangerCount) {
    const r = Math.floor(Math.random() * GRID_SIZE);
    const c = Math.floor(Math.random() * GRID_SIZE);
    // Keep a safe zone around start
    if (Math.abs(r - characterRow) <= 1 && Math.abs(c - characterCol) <= 1) continue;
    dangers.add(`${r},${c}`);
  }

  return Array.from({ length: GRID_SIZE }, (_, r) =>
    Array.from({ length: GRID_SIZE }, (_, c) => ({
      row: r,
      col: c,
      isDanger: dangers.has(`${r},${c}`),
      isRevealed: r === characterRow && c === characterCol,
      isCharacter: r === characterRow && c === characterCol,
    }))
  );
}

export function createInitialState(difficulty: Difficulty = 'medium'): GameState {
  const startRow = 5;
  const startCol = 5;
  const { dangerCount, hints } = DIFFICULTY_CONFIG[difficulty];
  return {
    grid: createGrid(startRow, startCol, dangerCount),
    score: 0,
    characterPos: { row: startRow, col: startCol },
    phase: 'move',
    pendingDirection: null,
    pendingTarget: null,
    lastResult: null,
    message: 'Bir yön seç ve tahminini yap!',
    hintsLeft: hints,
    moveCount: 0,
    difficulty,
  };
}

export function getTargetCell(
  state: GameState,
  direction: Direction
): { row: number; col: number } | null {
  const { row, col } = state.characterPos;
  const delta: Record<Direction, [number, number]> = {
    up:    [-1,  0],
    down:  [ 1,  0],
    left:  [ 0, -1],
    right: [ 0,  1],
  };
  const [dr, dc] = delta[direction];
  const newRow = row + dr;
  const newCol = col + dc;
  if (newRow < 0 || newRow >= GRID_SIZE || newCol < 0 || newCol >= GRID_SIZE) return null;
  return { row: newRow, col: newCol };
}

export function applyPrediction(
  state: GameState,
  prediction: Prediction
): GameState {
  if (!state.pendingTarget) return state;

  const { row, col } = state.pendingTarget;
  const willDie = state.grid[row][col].isDanger;
  const predictedDie = prediction === 'die';
  const isCorrect = predictedDie === willDie;

  const scoreDelta = isCorrect ? CORRECT_POINTS : WRONG_PENALTY;
  const newScore = Math.max(0, state.score + scoreDelta);

  const newGrid = state.grid.map((r) =>
    r.map((cell) => {
      if (cell.row === state.characterPos.row && cell.col === state.characterPos.col) {
        return { ...cell, isCharacter: false };
      }
      if (cell.row === row && cell.col === col) {
        return { ...cell, isRevealed: true, isCharacter: true };
      }
      return cell;
    })
  );

  let phase: GameState['phase'] = 'move';
  let message = '';

  if (willDie) {
    phase = 'gameover';
    message = isCorrect
      ? `Doğru tahmin ettin ama karakter öldü! 💀 Skor: ${newScore}`
      : `Yanlış tahmin! Karakter öldü! 💀 Skor: ${newScore}`;
  } else if (newScore >= WIN_SCORE) {
    phase = 'win';
    message = `Tebrikler! ${WIN_SCORE} puana ulaştın! 🏆`;
  } else {
    message = isCorrect
      ? `✅ Doğru tahmin! +${CORRECT_POINTS} puan`
      : `❌ Yanlış tahmin! ${WRONG_PENALTY} puan`;
  }

  return {
    ...state,
    grid: newGrid,
    score: newScore,
    characterPos: { row, col },
    phase,
    pendingDirection: null,
    pendingTarget: null,
    lastResult: isCorrect ? 'correct' : 'wrong',
    message,
    moveCount: state.moveCount + 1,
  };
}

export function useHint(state: GameState): GameState {
  if (state.hintsLeft <= 0 || !state.pendingTarget) return state;

  const { row, col } = state.pendingTarget;
  // Reveal 3x3 area around pending target (non-character cells)
  const newGrid = state.grid.map((r) =>
    r.map((cell) => {
      if (
        Math.abs(cell.row - row) <= 1 &&
        Math.abs(cell.col - col) <= 1 &&
        !cell.isCharacter
      ) {
        return { ...cell, isRevealed: true };
      }
      return cell;
    })
  );

  return {
    ...state,
    grid: newGrid,
    hintsLeft: state.hintsLeft - 1,
    message: `İpucu kullanıldı! ${state.hintsLeft - 1} hak kaldı.`,
  };
}

