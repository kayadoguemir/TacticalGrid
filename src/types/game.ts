export type Prediction = 'survive' | 'die';
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Phase = 'predict' | 'move' | 'gameover' | 'win';
export type GameMode = 'solo' | 'versus';

export interface Cell {
  row: number;
  col: number;
  isDanger: boolean;
  isRevealed: boolean;
  isCharacter: boolean;
}

export interface GameState {
  grid: Cell[][];
  score: number;
  characterPos: { row: number; col: number };
  phase: Phase;
  pendingDirection: Direction | null;
  pendingTarget: { row: number; col: number } | null;
  lastResult: 'correct' | 'wrong' | null;
  message: string;
  hintsLeft: number;
  moveCount: number;
  difficulty: Difficulty;
}

export interface PlayerResult {
  name: string;
  score: number;
  moves: number;
  survived: boolean;
}

export interface VersusSession {
  difficulty: Difficulty;
  players: [string, string];
  results: PlayerResult[];
  currentPlayerIndex: number;
}

export interface ScoreEntry {
  score: number;
  difficulty: Difficulty;
  date: string;
  moves: number;
  playerName?: string;
  mode?: GameMode;
}
