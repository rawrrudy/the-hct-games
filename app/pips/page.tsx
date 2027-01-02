"use client";

import { useState } from "react";
import { DragEvent } from "react";

type Cell = {
  row: number;
  col: number;
};

type Domino = {
  id: number;
  values: [number, number];
};

type Placement = {
  id: number;
  values: [number, number];
  row: number;
  col: number;
  orientation: "horizontal" | "vertical";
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

const startingDominoes: Domino[] = [
  { id: 1, values: [1, 5] },
  { id: 2, values: [3, 3] },
  { id: 3, values: [2, 4] },
  { id: 4, values: [0, 6] },
  { id: 5, values: [1, 2] },
  { id: 6, values: [4, 5] },
  { id: 7, values: [0, 3] },
  { id: 8, values: [2, 6] },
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
  const [dominoes, setDominoes] = useState(startingDominoes);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [hoverCell, setHoverCell] = useState<Cell | null>(null);
  const [message, setMessage] = useState("Drag a domino onto the board.");

  const occupied = new Set(
    placements.flatMap((placement) => {
      const secondRow =
        placement.row +
        (placement.orientation === "vertical" ? 1 : 0);

      const secondCol =
        placement.col +
        (placement.orientation === "horizontal" ? 1 : 0);

      return [
        `${placement.row}-${placement.col}`,
        `${secondRow}-${secondCol}`,
      ];
    })
  );

  const isValidPlacement = (
    row: number,
    col: number,
    direction: "horizontal" | "vertical"
  ) => {
    const secondRow = row + (direction === "vertical" ? 1 : 0);
    const secondCol = col + (direction === "horizontal" ? 1 : 0);

    if (secondRow >= 4 || secondCol >= 4) return false;

    if (
      occupied.has(`${row}-${col}`) ||
      occupied.has(`${secondRow}-${secondCol}`)
    ) {
      return false;
    }

    return true;
  };

  const placeDomino = (id: number, row: number, col: number) => {
    const domino = dominoes.find((item) => item.id === id);

    if (!domino) return;

    if (!isValidPlacement(row, col, orientation)) {
      setMessage("That domino doesn't fit there. Try another position or rotate it.");
      return;
    }

    setPlacements((previous) => [
      ...previous,
      {
        id,
        values: domino.values,
        row,
        col,
        orientation,
      },
    ]);

    setDominoes((previous) => previous.filter((item) => item.id !== id));
    setSelectedId(null);
    setDraggedId(null);
    setHoverCell(null);
    setMessage("AWESOMESAUCE PLACEMENT!!! Keep going!");
  };

  const handleBoardClick = (row: number, col: number) => {
    if (selectedId === null) {
      setMessage("Select or drag a domino from the tray first.");
      return;
    }

    placeDomino(selectedId, row, col);
  };

  const handleDragStart = (
    event: DragEvent<HTMLButtonElement>,
    id: number
  ) => {
    event.dataTransfer.setData("text/plain", String(id));
    event.dataTransfer.effectAllowed = "move";
    setDraggedId(id);
    setSelectedId(id);
  };

  const handleDrop = (
    event: DragEvent<HTMLButtonElement>,
    row: number,
    col: number
  ) => {
    event.preventDefault();

    const id = Number(event.dataTransfer.getData("text/plain"));

    if (id) placeDomino(id, row, col);
  };

  const resetGame = () => {
    setDominoes(startingDominoes);
    setPlacements([]);
    setSelectedId(null);
    setDraggedId(null);
    setHoverCell(null);
    setOrientation("horizontal");
    setMessage("Board resetted! Drag a domino onto the board.");
  };

  const regionLabels: Record<string, string> = {
    "0-0": "SUM = 6",
    "0-2": "EQUAL",
    "1-1": "SUM = 4", 
    "2-0": "ALL DIFFERENT",
  };

  const previewValid = 
    hoverCell !== null &&
    isValidPlacement(hoverCell.row, hoverCell.col, orientation);
  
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
                A little logic goes a looooooooooong way :)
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

          <div
            className="grid grid-cols-4 grid-rows-4 gap-1 w-full max-w-[440px] aspect-square relative"
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                setHoverCell(null);
              }
            }}
          >
            {initialBoard.flatMap((row, rowIndex) =>
              row.map((regionId, colIndex) => {
                const key = `${rowIndex}-${colIndex}`;
                const region = regions.find((r) => r.id === regionId)!;
                const isHovered =
                  hoverCell?.row === rowIndex &&
                  hoverCell?.col === colIndex;

                return (
                  <button
                    key={key}
                    onClick={() => handleBoardClick(rowIndex, colIndex)}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                      setHoverCell({ row: rowIndex, col: colIndex });
                    }}
                    onDrop={(event) => 
                      handleDrop(event, rowIndex, colIndex)
                    }
                    onDragEnter={() =>
                      setHoverCell({ row: rowIndex, col: colIndex })
                    }
                    style={{
                      backgroundColor: region.color,
                      gridRow: rowIndex + 1,
                      gridColumn: colIndex + 1,
                    }}
                    className={`rounded-lg border-2 border-white/70 relative transition-colors ${
                      isHovered
                        ? previewValid
                          ? "!border-[#a58b4c] brightness-95"
                          : "!border-red-400 brightness-95"
                        : ""
                    }`}
                  >
                    {regionLabels[key] && (
                      <span className="absolute top-2 left-2 text-[9px] font-semibold z-0">
                        {regionLabels[key]}
                      </span>
                    )}
                  </button>
                );
              })
            )}

            {placements.map((placement: Placement) => {
              const horizontal = placement.orientation === "horizontal";

              return (
                <div
                  key={placement.id}
                  style={{
                    gridRow: `${placement.row + 1} / span ${horizontal ? 1 : 2}`,
                    gridColumn: `${placement.col + 1} / span ${horizontal ? 2 : 1}`,
                  }}
                  className={`z-10 min-w-0 min-h-0 bg-white border-2 border-[#d7d2c8] rounded-lg shadow-sm flex overflow-hidden ${
                    horizontal ? "flex-row" : "flex-col"
                  }`}
                >
                  <div className="flex-1 min-w-0 min-h-0 p-1">
                    <Pip value={placement.values[0]} />
                  </div>

                  <div
                    className={`bg-[#d7d2c8] shrink-0 ${
                      horizontal ? "w-px my-1" : "h-px mx-1"
                    }`}
                  />

                  <div className="flex-1 min-w-0 min-h-0 p-1">
                    <Pip value={placement.values[1]} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full max-w-[440px] flex items-center justify-between mt-5">
            <p className="text-xs text-[#999] min-h-5">{message}</p>

            <button
              onClick={() =>
                setOrientation((previous) =>
                  previous === "horizontal" ? "vertical" : "horizontal"
                )
              }
              className="text-xs border border-[#e8e5df] bg-white rounded-md px-3 py-2 hover:border-[#c5a85b] transition"
            >
              <span className="mr-2">↻</span>
              Rotate {orientation}
            </button>
          </div>

          <div className="w-full max-w-[440px] mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold tracking-wide">DOMINOES</h2>
              <span className="text-xs text-[#999]">
                {dominoes.length} remaining
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {dominoes.map((domino) => (
                <button
                  key={domino.id}
                  draggable
                  onDragStart={(event) => handleDragStart(event, domino.id)}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setHoverCell(null);
                  }}
                  onClick={() => {
                    setSelectedId(domino.id);
                    setDraggedId(null);
                    setMessage("Now click an empty board cell to place this domino.");
                  }}
                  className={`flex aspect-[2/1] bg-white border rounded-lg p-1 cursor-grab active:cursor-grabbing transition-all duration-150 ${
                    selectedId === domino.id
                      ? "border-[#a58b4c] ring-2 ring-[#a58b4c]/20 scale-[1.03]"
                      : "border-[#e8e5df] hover:border-[#c5a85b] hover:-translate-y-0.5"
                  } ${
                    draggedId === domino.id ? "opacity-40 scale-95" : ""
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <Pip value={domino.values[0]} />
                  </div>

                  <div className="w-px bg-[#e8e5df] my-1 shrink-0" />

                  <div className="flex-1 min-w-0">
                    <Pip value={domino.values[1]} />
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