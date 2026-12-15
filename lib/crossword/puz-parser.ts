
import type { CrosswordClue, CrosswordPuzzle } from "./parser";

export interface PuzCrosswordPuzzle extends CrosswordPuzzle {
  copyright: string;
}

function readPuzString(
  buffer: Buffer,
  offset: number
): { value: string; nextOffset: number } {
  const end = buffer.indexOf(0, offset);

  if (end === -1) {
    throw new Error("Invalid PUZ file: unterminated string.");
  }

  const value = new TextDecoder("windows-1252").decode(
    buffer.subarray(offset, end)
  );

  return {
    value,
    nextOffset: end + 1,
  };
}

export function parsePuz(
  buffer: Buffer,
  date: string
): PuzCrosswordPuzzle {
  const HEADER_SIZE = 0x34;
  const MAGIC = "ACROSS&DOWN";

  if (buffer.length < HEADER_SIZE) {
    throw new Error("Invalid PUZ file: file is too small.");
  }

  if (buffer.toString("ascii", 0x02, 0x0e).replace(/\0/g, "") !== MAGIC) {
    throw new Error("Invalid PUZ file: missing ACROSS&DOWN signature.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Invalid crossword date.");
  }

  const cols = buffer.readUInt8(0x2c);
  const rows = buffer.readUInt8(0x2d);
  const clueCount = buffer.readUInt16LE(0x2e);

  if (rows === 0 || cols === 0 || clueCount === 0) {
    throw new Error("Invalid PUZ file: invalid puzzle dimensions or clue count.");
  }

  const cellCount = rows * cols;
  const solutionStart = HEADER_SIZE;
  const fillStart = solutionStart + cellCount;
  const stringsStart = fillStart + cellCount;

  if (buffer.length < stringsStart) {
    throw new Error("Invalid PUZ file: incomplete grid data.");
  }

  const solution = buffer.subarray(
    solutionStart,
    solutionStart + cellCount
  );

  const grid: string[][] = [];

  for (let row = 0; row < rows; row++) {
    const currentRow: string[] = [];

    for (let col = 0; col < cols; col++) {
      const character = String.fromCharCode(
        solution[row * cols + col]
      );

      currentRow.push(character === "." ? "#" : character.toUpperCase());
    }

    grid.push(currentRow);
  }

  let offset = stringsStart;

  const titleData = readPuzString(buffer, offset);
  const title = titleData.value;
  offset = titleData.nextOffset;

  const authorData = readPuzString(buffer, offset);
  const author = authorData.value;
  offset = authorData.nextOffset;

  const copyrightData = readPuzString(buffer, offset);
  const copyright = copyrightData.value;
  offset = copyrightData.nextOffset;

  const clueStrings: string[] = [];

  for (let i = 0; i < clueCount; i++) {
    const clueData = readPuzString(buffer, offset);
    clueStrings.push(clueData.value);
    offset = clueData.nextOffset;
  }

  const across: CrosswordClue[] = [];
  const down: CrosswordClue[] = [];

  let clueIndex = 0;
  let number = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (grid[row][col] === "#") continue;

      const startsAcross =
        col === 0 || grid[row][col - 1] === "#";

      const startsDown =
        row === 0 || grid[row - 1][col] === "#";

      if (!startsAcross && !startsDown) continue;

      number++;

      if (startsAcross) {
        const answer: string[] = [];
        let currentCol = col;

        while (
          currentCol < cols &&
          grid[row][currentCol] !== "#"
        ) {
          answer.push(grid[row][currentCol]);
          currentCol++;
        }

        if (clueIndex >= clueStrings.length) {
          throw new Error("Invalid PUZ file: missing Across clues.");
        }

        across.push({
          direction: "across",
          number,
          row,
          col,
          clue: clueStrings[clueIndex++],
          answer: answer.join(""),
        });
      }

      if (startsDown) {
        const answer: string[] = [];
        let currentRow = row;

        while (
          currentRow < rows &&
          grid[currentRow][col] !== "#"
        ) {
          answer.push(grid[currentRow][col]);
          currentRow++;
        }

        if (clueIndex >= clueStrings.length) {
          throw new Error("Invalid PUZ file: missing Down clues.");
        }

        down.push({
          direction: "down",
          number,
          row,
          col,
          clue: clueStrings[clueIndex++],
          answer: answer.join(""),
        });
      }
    }
  }

  if (clueIndex !== clueCount) {
    throw new Error(
      `PUZ clue count mismatch: expected ${clueCount}, parsed ${clueIndex}.`
    );
  }

  const editorMatch = copyright.match(/Editor:\s*([^.]*)/i);

  return {
    title,
    author,
    editor: editorMatch?.[1]?.trim() ?? "",
    copyright,
    date,
    rows,
    cols,
    grid,
    across,
    down,
  };
}