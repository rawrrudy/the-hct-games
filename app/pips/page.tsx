
"use client";

import { useState } from "react";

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

const initialDominoes = [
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
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#292929] px-5 py-10">
      <div className="max-w-4xl mx-auto">

        <header className="mb-10">
          <a href="/" className="text-sm text-[#999] hover:text-[#292929]">
            ← The HCT Games
          </a>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight">
                Pips
              </h1>
              <p className="text-sm text-[#999] mt-2">
                A little logic goes a loooooooong way :)
              </p>
            </div>

            <span className="text-xs uppercase tracking-widest text-[#a58b4c]">
              Daily puzzle
            </span>
          </div>
        </header>

        <div className="border-t border-[#e8e5df] mb-8" />

        <div className="flex flex-col items-center">

          <div className="grid grid-cols-4 gap-1 w-full max-w-[440px] aspect-square">
            {initialBoard.flatMap((row, rowIndex) =>
              row.map((regionId, colIndex) => {
                const region = regions.find((r) => r.id === regionId)!;

                return (
                  <button
                    key={`${rowIndex}-${colIndex}`}
                    onClick={() => setSelected(rowIndex * 4 + colIndex)}
                    style={{ backgroundColor: region.color }}
                    className="relative rounded-lg border-2 border-white/70 flex items-center justify-center hover:brightness-95 transition"
                  >
                    {rowIndex === 0 && colIndex === 0 && (
                      <span className="absolute top-2 left-2 text-[10px] font-semibold">
                        {region.label}
                      </span>
                    )}

                    {rowIndex === 0 && colIndex === 2 && (
                      <span className="absolute top-2 left-2 text-[10px] font-semibold">
                        {region.label}
                      </span>
                    )}

                    {rowIndex === 1 && colIndex === 1 && (
                      <span className="absolute top-2 left-2 text-[10px] font-semibold">
                        {region.label}
                      </span>
                    )}

                    {rowIndex === 2 && colIndex === 0 && (
                      <span className="absolute top-2 left-2 text-[10px] font-semibold">
                        {region.label}
                      </span>
                    )}

                    {selected === rowIndex * 4 + colIndex && (
                      <div className="absolute inset-0 border-2 border-[#292929] rounded-lg pointer-events-none" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          <p className="text-xs text-[#999] mt-4">
            Select a board cell to inspect it.
          </p>

          <div className="w-full max-w-[440px] mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold">DOMINOES</h2>
              <span className="text-xs text-[#999]">
                {initialDominoes.length} remaining
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {initialDominoes.map((domino, index) => (
                <button
                  key={index}
                  onClick={() => setSelected(index)}
                  className="flex aspect-[2/1] bg-white border border-[#e8e5df] rounded-lg p-1 hover:border-[#c5a85b] transition"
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
