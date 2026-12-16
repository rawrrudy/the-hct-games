export type RegionRule =
  | { type: "sum"; value: number }
  | { type: "greater"; value: number }
  | { type: "less"; value: number }
  | { type: "equal" }
  | { type: "not-equal" }
  | { type: "none" };

export interface Cell {
  row: number;
  col: number;
}

export interface BoardCell extends Cell {
  regionId: string;
}

export interface Region {
  id: string;
  rule: RegionRule;
  cells: Cell[];
}

export interface Domino {
  id: string;
  values: [number, number];
}

export interface DominoPlacement {
  dominoId: string;
  first: Cell;
  second: Cell;
}

export type Difficulty = "easy" | "medium" | "hard";

export interface PipsPuzzle {
  id: string;
  date: string;
  difficulty: Difficulty;

  rows: number;
  cols: number;

  board: BoardCell[][];
  regions: Region[];

  dominoes: Domino[];
  solution: DominoPlacement[];
}
