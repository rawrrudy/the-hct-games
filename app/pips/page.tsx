
"use client";

import { useState } from "react";

type Cell = {
  row: number;
  col: number;
};

type PlacedDomino = {
  id: number;
  values: [number, number];
  cells: [Cell, Cell];
};

const regions = [
  { id: "A", color: "#f5e6c8", label: "SUM = 6" },
  { id: "B", color: "#dce9dc", label: "EQUAL" },
  { id: "C", color: "#e5ddf0", label: "SUM = 4" },
  { id: "D", color: "#f0dede", label: "ALL DIFFERENT" },
];

const initialBoard = [
  ["A", "A", "B", "B"],
  ["A", "C", "C", "B"],
  ["D", "C", "D", "B"],
  ["D", "D", "D", "C"],
];

const initialDominoes: [number, number][] = [
  [1, 5],
  [3, 3],
  [2, 4],
  [0, 6],
  [1, 2],
  [4, 5],
  [0, 3],
  [2, 6],
];

function Pip({ value }: { value: number }) {
  const positions: Record<number, string[]> = {
    0: [],
    1: ["center"],
    2: ["top-left", "bottom-right"],
    3: ["top-left", "center", "bottom-right"],
    4: ["top-left", "top-right", "bottom-left", "bottom-right"],
    5: ["top-left", "top-right", "center", "bottom-left", "bottom-right"],
    6: ["top-left", "top-right", "middle-left", "middle-right", "bottom-left", "bottom-right"],
  };

  const coordinates: Record<string, [number, number]> = {
    "top-left": [25, 25],
    "top-right": [75, 25],
    "middle-left": [25, 50],
    "middle-right": [75, 50],
    "bottom-left": [25, 75],
    "bottom-right": [75, 75],
    center: [50, 50],
  };

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      {positions[value].map((position) => {
        const [cx, cy] = coordinates[position];

        return (
          <circle
            key={position}
            cx={cx}
            cy={cy}
            r="7"
            fill="#292929"
          />
        );
      })}
    </svg>
  );
}

export default function PipsPage() {
  const [dominoes, setDominoes] = useState(initialDominoes);
  const [selectedDomino, setSelectedDomino] = useState<number | null>(null);
  const [firstCell, setFirstCell] = useState<Cell | null>(null);
  const [placements, setPlacements] = useState<PlacedDomino[]>([]);
  const [message, setMessage] = useState("Select a domino to begin.");

  const occupiedCells = new Set(
    placements.flatMap((placement) =>
      placement.cells.map((cell) => `${cell.row}-${cell.col}`)
    )
  );

  const handleCellClick = (row: number, col: number) => {
    if (selectedDomino === null) {
      setMessage("Select a domino from the tray first.");
      return;
    }

    const key = `${row}-${col}`;

    if (occupiedCells.has(key)) {
      setMessage("That cell is already occupied, silly :P");
      return;
    }

    if (!firstCell) {
      setFirstCell({ row, col });
      setMessage("Now select an adjacent cell.");
      return;
    }

    const distance =
      Math.abs(firstCell.row - row) +
      Math.abs(firstCell.col - col);

    if (distance !== 1) {
      setMessage("Choose a cell directly beside the first one.");
      return;
    }

    const domino = dominoes[selectedDomino];

    const placement: PlacedDomino = {
      id: selectedDomino,
      values: domino,
      cells: [firstCell, { row, col }],
    };

    setPlacements((previous) => [...previous, placement]);
    setDominoes((previous) =>
      previous.filter((_, index) => index !== selectedDomino)
    );

    setSelectedDomino(null);
    setFirstCell(null);
    setMessage("Domino placed! Select another one.");
  };

  const handleDominoClick = (index: number) => {
    if (selectedDomino === index) {
      setSelectedDomino(null);
      setFirstCell(null);
      setMessage("Domino selection cancelled.");
      return;
    }

    setSelectedDomino(index);
    setFirstCell(null);
    setMessage("Select the first board cell.");
  };

  const resetGame = () => {
    setDominoes(initialDominoes);
    setSelectedDomino(null);
    setFirstCell(null);
    setPlacements([]);
    setMessage("Board reset. Select a domino to begin.");
  };

  const getCellValue = (row: number, col: number) => {
    for (const placement of placements) {
      const cellIndex = placement.cells.findIndex(
        (cell) => cell.row === row && cell.col === col
      );

      if (cellIndex !== -1) {
        return placement.values[cellIndex];
      }
    }

    return null;
  };

  const getRegionLabel = (row: number, col: number) => {
    const labelPositions: Record<string, string> = {
      "0-0": "A",
      "0-2": "B",
      "1-1": "C",
      "2-0": "D",
    };

    const regionId = labelPositions[`${row}-${col}`];

    return regions.find((region) => region.id === regionId)?.label;
  };

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#292929] px-5 py-10">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10">
          <a href="/" className="text-sm text-[#999] hover:text-[#292929]">
            ← The HCT Games
          </a>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight">Pips</h1>
              <p className="text-sm text-[#999] mt-2">
                A little logic goes a looooooooooooooong way :)
              </p>
            </div>

            <span className="text-xs uppercase tracking-widest text-[#a58b4c]">
              Daily puzzle
            </span>
          </div>
        </header>

        <div className="border-t border-[#e8e5df] mb-8" />

        <div className="flex flex-col items-center">
          <div className="w-full max-w-[440px] flex items-center justify-between mb-4">
            <span className="text-xs text-[#999]">
              {placements.length} / 8 dominoes placed
            </span>

            <button
              onClick={resetGame}
              className="text-xs text-[#999] hover:text-[#292929] underline underline-offset-4"
            >
              Reset board
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1 w-full max-w-[440px] aspect-square">
            {initialBoard.flatMap((row, rowIndex) =>
              row.map((regionId, colIndex) => {
                const region = regions.find((r) => r.id === regionId)!;
                const value = getCellValue(rowIndex, colIndex);
                const isFirstCell =
                  firstCell?.row === rowIndex &&
                  firstCell?.col === colIndex;

                return (
                  <button
                    key={`${rowIndex}-${colIndex}`}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    style={{ backgroundColor: region.color }}
                    className={`relative rounded-lg border-2 flex items-center justify-center transition
                      ${isFirstCell ? "border-[#292929]" : "border-white/70"}
                      ${value !== null ? "bg-opacity-100" : "hover:brightness-95"}
                    `}
                  >
                    {getRegionLabel(rowIndex, colIndex) && (
                      <span className="absolute top-2 left-2 text-[9px] font-semibold tracking-wide">
                        {getRegionLabel(rowIndex, colIndex)}
                      </span>
                    )}

                    {value !== null && (
                      <div className="w-[65%] h-[65%]">
                        <Pip value={value} />
                      </div>
                    )}

                    {isFirstCell && (
                      <span className="absolute bottom-2 text-[9px] font-semibold">
                        FIRST
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <p className="text-xs text-[#999] mt-4 text-center min-h-5">
            {message}
          </p>

          <div className="w-full max-w-[440px] mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold tracking-wide">DOMINOES</h2>
              <span className="text-xs text-[#999]">
                {dominoes.length} remaining
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {dominoes.map((domino, index) => (
                <button
                  key={`${domino[0]}-${domino[1]}-${index}`}
                  onClick={() => handleDominoClick(index)}
                  className={`flex aspect-[2/1] bg-white border rounded-lg p-1 transition
                    ${
                      selectedDomino === index
                        ? "border-[#a58b4c] ring-2 ring-[#a58b4c]/20"
                        : "border-[#e8e5df] hover:border-[#c5a85b]"
                    }
                  `}
                >
                  <div className="flex-1">
                    <Pip value={domino[0]} />
                  </div>

                  <div className="w-px bg-[#e8e5df] my-1" />

                  <div className="flex-1">
                    <Pip value={domino[1]} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
