import React, { useState } from "react";

export type DayNumber = 1 | 2 | 3;

interface TacticalAssetPin {
  id: string;
  label: string;
  type: "HOTSHOT" | "HANDCREW" | "ENGINE" | "WATER_TENDER" | "DOZER" | "AIR" | "HELI";
  status: "ACTIVE" | "DELAYED" | "FATIGUE_HOLD" | "STANDBY";
  x: number;
  y: number;
  division: "DIV-A" | "DIV-B" | "DIV-C" | "ICP";
  note: string;
  count?: number;
}

interface DayMapConfig {
  day: DayNumber;
  date: string;
  acres: string;
  containment: number;
  windLabel: string;
  windAngleDeg: number;
  windArrowColor: string;
  redFlag: boolean;
  mainFirePath: string;
  activeHeatFrontPath: string;
  slopOverPath?: string;
  containedLinePath: string;
  retardantDropPath?: string;
  assets: TacticalAssetPin[];
}

const DAY_CONFIGS: Record<DayNumber, DayMapConfig> = {
  1: {
    day: 1,
    date: "2026-09-14",
    acres: "1,420 AC",
    containment: 12,
    windLabel: "ENE 25-32 MPH (GUSTS 45)",
    windAngleDeg: 245,
    windArrowColor: "#ef4444",
    redFlag: true,
    mainFirePath:
      "M 270 300 C 295 255, 365 245, 435 265 C 495 280, 535 315, 515 355 C 485 395, 395 405, 325 385 C 275 370, 250 335, 270 300 Z",
    activeHeatFrontPath:
      "M 435 265 C 495 280, 535 315, 515 355 C 495 380, 460 392, 425 396",
    containedLinePath: "M 275 355 C 295 382, 345 392, 385 394",
    retardantDropPath: "M 532 252 Q 558 310 528 375",
    assets: [
      {
        id: "VLAT-910",
        label: "TANKER 910 (DC-10)",
        type: "AIR",
        status: "ACTIVE",
        x: 545,
        y: 265,
        division: "DIV-B",
        note: "07:30 VLAT retardant box ahead of DIV-B head fire before 11:00 wind peak.",
      },
      {
        id: "DZ-2",
        label: "DOZER 3448 (D6N)",
        type: "DOZER",
        status: "ACTIVE",
        x: 518,
        y: 368,
        division: "DIV-B",
        note: "Constructing contingency ridge line tying into retardant drop.",
      },
      {
        id: "C-1",
        label: "ARROWHEAD IHC (20)",
        type: "HOTSHOT",
        count: 20,
        status: "ACTIVE",
        x: 455,
        y: 252,
        division: "DIV-B",
        note: "Direct handline flanking north shoulder of Rattlesnake Ridge (20 personnel).",
      },
      {
        id: "ST-9320C",
        label: "ST-9320C (3 ENG)",
        type: "ENGINE",
        count: 3,
        status: "ACTIVE",
        x: 340,
        y: 215,
        division: "DIV-A",
        note: "Structure defense & Hwy 79 holding at Oak Grove Campground.",
      },
      {
        id: "WT-41",
        label: "WT-41 WATER TENDER",
        type: "WATER_TENDER",
        status: "ACTIVE",
        x: 262,
        y: 248,
        division: "DIV-A",
        note: "4,000 gal tactical water tender; 22 min turnaround from Oak Grove hydrant.",
      },
      {
        id: "C-2",
        label: "PALOMAR CREW 4 (14)",
        type: "HANDCREW",
        count: 14,
        status: "ACTIVE",
        x: 315,
        y: 396,
        division: "DIV-C",
        note: "Mopping up & cold trailing south heel above Coldwater Canyon (14 personnel).",
      },
      {
        id: "DZ-1",
        label: "DOZER 3441 (D8T)",
        type: "DOZER",
        status: "DELAYED",
        x: 155,
        y: 430,
        division: "ICP",
        note: "OUT OF SERVICE: Blown hydraulic hose at ICP; ETA 10:30.",
      },
    ],
  },
  2: {
    day: 2,
    date: "2026-09-15",
    acres: "2,180 AC",
    containment: 34,
    windLabel: "WSW 18-24 MPH (REVERSAL 10:00)",
    windAngleDeg: 65,
    windArrowColor: "#f59e0b",
    redFlag: false,
    mainFirePath:
      "M 265 295 C 295 245, 385 235, 485 248 C 565 262, 610 315, 582 370 C 545 415, 415 415, 315 390 C 268 375, 248 335, 265 295 Z",
    slopOverPath:
      "M 345 192 C 368 172, 410 174, 422 195 C 426 208, 398 214, 368 212 C 348 210, 338 202, 345 192 Z",
    activeHeatFrontPath: "M 345 192 C 368 172, 410 174, 422 195",
    containedLinePath:
      "M 265 315 C 260 365, 315 395, 425 405 C 510 412, 565 390, 585 355",
    assets: [
      {
        id: "C-3",
        label: "LAGUNA HOTSHOTS (20)",
        type: "HOTSHOT",
        count: 20,
        status: "ACTIVE",
        x: 382,
        y: 170,
        division: "DIV-A",
        note: "Fresh Type 1 IHC punching direct line around 45-acre Hwy 79 slop-over (20 personnel).",
      },
      {
        id: "DZ-1",
        label: "DOZER 3441 (D8T)",
        type: "DOZER",
        status: "ACTIVE",
        x: 432,
        y: 192,
        division: "DIV-A",
        note: "Repaired overnight; cutting dozer line protecting 69kV power corridor.",
      },
      {
        id: "H-538",
        label: "COPTER 538 (S-70i)",
        type: "HELI",
        status: "DELAYED",
        x: 245,
        y: 175,
        division: "DIV-A",
        note: "WEATHER HOLD until 09:30 due to valley smoke inversion below 2,800 ft.",
      },
      {
        id: "WT-41",
        label: "WT-41 WATER TENDER",
        type: "WATER_TENDER",
        status: "ACTIVE",
        x: 270,
        y: 236,
        division: "DIV-A",
        note: "4,000 gal tactical water tender supporting DIV-A structure defense.",
      },
      {
        id: "C-1",
        label: "ARROWHEAD IHC (20)",
        type: "HOTSHOT",
        count: 20,
        status: "FATIGUE_HOLD",
        x: 560,
        y: 285,
        division: "DIV-B",
        note: "AMBER FATIGUE CAP: Restricted to low-intensity patrol & cold trailing (20 personnel).",
      },
      {
        id: "C-2",
        label: "PALOMAR CREW 4 (14)",
        type: "HANDCREW",
        count: 14,
        status: "ACTIVE",
        x: 332,
        y: 205,
        division: "DIV-A",
        note: "Reassigned from contained DIV-C to anchor left flank of slop-over (14 personnel).",
      },
    ],
  },
  3: {
    day: 3,
    date: "2026-09-16",
    acres: "2,235 AC",
    containment: 78,
    windLabel: "WSW 6-10 MPH (MARINE LAYER 62% RH)",
    windAngleDeg: 65,
    windArrowColor: "#38bdf8",
    redFlag: false,
    mainFirePath:
      "M 265 295 C 295 245, 385 235, 485 248 C 565 262, 610 315, 582 370 C 545 415, 415 415, 315 390 C 268 375, 248 335, 265 295 Z",
    slopOverPath:
      "M 345 192 C 368 172, 410 174, 422 195 C 426 208, 398 214, 368 212 C 348 210, 338 202, 345 192 Z",
    activeHeatFrontPath: "M 372 192 L 395 195",
    containedLinePath:
      "M 345 192 C 368 172, 410 174, 422 195 M 265 295 C 250 345, 285 385, 345 396 C 435 412, 545 412, 582 370 C 608 320, 565 262, 485 248",
    assets: [
      {
        id: "C-3",
        label: "LAGUNA HOTSHOTS (20)",
        type: "HOTSHOT",
        count: 20,
        status: "ACTIVE",
        x: 382,
        y: 185,
        division: "DIV-A",
        note: "Grid-searching & mopping up 150 ft inward on contained slop-over (20 personnel).",
      },
      {
        id: "ST-9320C",
        label: "ST-9320C (1 ENG)",
        type: "ENGINE",
        count: 1,
        status: "ACTIVE",
        x: 345,
        y: 222,
        division: "DIV-A",
        note: "Progressive hose-lay mop-up cooling root & stump heat.",
      },
      {
        id: "WT-41",
        label: "WT-41 WATER TENDER",
        type: "WATER_TENDER",
        status: "ACTIVE",
        x: 268,
        y: 245,
        division: "DIV-A",
        note: "4,000 gal tactical water tender refilling DIV-A hose-lay mop-up.",
      },
      {
        id: "DZ-1",
        label: "DOZER 3441 (D8T)",
        type: "DOZER",
        status: "ACTIVE",
        x: 432,
        y: 192,
        division: "DIV-A",
        note: "Installing erosion control water-bars (suppression repair).",
      },
      {
        id: "H-538",
        label: "COPTER 538 (S-70i)",
        type: "HELI",
        status: "STANDBY",
        x: 165,
        y: 410,
        division: "ICP",
        note: "On helibase standby for bucket drops on interior smokes & medevac.",
      },
      {
        id: "C-1",
        label: "ARROWHEAD IHC (20)",
        type: "HOTSHOT",
        count: 20,
        status: "FATIGUE_HOLD",
        x: 145,
        y: 445,
        division: "ICP",
        note: "MANDATORY R&R / DEMOB: Released at 12:00 PM after 8-day rotation (20 personnel).",
      },
    ],
  },
};

const ASSET_COLORS: Record<TacticalAssetPin["type"], string> = {
  HOTSHOT: "#f97316",
  HANDCREW: "#fb923c",
  ENGINE: "#ef4444",
  WATER_TENDER: "#38bdf8",
  DOZER: "#eab308",
  AIR: "#38bdf8",
  HELI: "#22d3ee",
};

const renderFireTruck = (color: string, key?: number) => (
  <g key={key}>
    {/* Chassis & body */}
    <rect x="-11" y="-5" width="14" height="8" rx="1" fill={color} stroke="#0f172a" strokeWidth="0.7" />
    {/* Cab */}
    <path d="M 3 -5 L 8 -5 L 11 -1 L 11 3 L 3 3 Z" fill={color} stroke="#0f172a" strokeWidth="0.7" />
    {/* Windshield */}
    <path d="M 4.5 -3.8 L 7.6 -3.8 L 9.5 -1 L 4.5 -1 Z" fill="#bae6fd" />
    {/* Ladder & stripe */}
    <line x1="-10" y1="-6.3" x2="2" y2="-6.3" stroke="#e2e8f0" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="-10.5" y1="0" x2="10.5" y2="0" stroke="#fef08a" strokeWidth="0.9" />
    {/* Lightbar */}
    <rect x="3.5" y="-6.8" width="3.5" height="1.6" rx="0.6" fill="#fef08a" />
    {/* Wheels */}
    <circle cx="-6.5" cy="4" r="2.3" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
    <circle cx="7" cy="4" r="2.3" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
  </g>
);

const renderWaterTender = () => (
  <g>
    {/* Heavy rounded water tank on back */}
    <rect x="-13" y="-6.5" width="16" height="9.5" rx="4" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.8" />
    <path d="M -11 -1.5 Q -5 -4 1 -1.5 L 1 2 L -11 2 Z" fill="#0284c7" opacity="0.85" />
    <rect x="-11" y="-7.6" width="4" height="1.3" rx="0.4" fill="#64748b" />
    {/* Red fire cab */}
    <path d="M 4 -4.5 L 9.5 -4.5 L 12.5 -0.5 L 12.5 3 L 4 3 Z" fill="#ef4444" stroke="#0f172a" strokeWidth="0.7" />
    <path d="M 5.5 -3.3 L 8.8 -3.3 L 10.8 -0.6 L 5.5 -0.6 Z" fill="#bae6fd" />
    <rect x="4.5" y="-6.1" width="3.2" height="1.4" rx="0.5" fill="#fef08a" />
    {/* Twin rear axles + front axle */}
    <circle cx="-9" cy="4.2" r="2.2" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
    <circle cx="-3.5" cy="4.2" r="2.2" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
    <circle cx="8.5" cy="4.2" r="2.2" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
  </g>
);

const renderDozer = () => (
  <g>
    {/* Blade lift arm */}
    <line x1="2" y1="0" x2="10" y2="1" stroke="#a16207" strokeWidth="1.8" />
    {/* Front curved blade */}
    <path d="M 9.5 -6.5 Q 13 -1 10.5 5.5 L 8.5 5.5 Q 10.5 -0.5 8 -6 Z" fill="#facc15" stroke="#0f172a" strokeWidth="0.7" />
    {/* Engine hood */}
    <rect x="-2" y="-4" width="9.5" height="6" rx="0.8" fill="#eab308" stroke="#0f172a" strokeWidth="0.7" />
    {/* Exhaust stack */}
    <line x1="4.5" y1="-4" x2="4.5" y2="-8.2" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
    {/* Cab */}
    <rect x="-9" y="-8" width="7.2" height="10" rx="1" fill="#ca8a04" stroke="#0f172a" strokeWidth="0.7" />
    <rect x="-7.4" y="-6.6" width="4.2" height="3.8" rx="0.4" fill="#bae6fd" />
    {/* Caterpillar track treads */}
    <rect x="-10.5" y="1.2" width="17" height="4.8" rx="2.4" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.9" />
    <circle cx="-8" cy="3.6" r="1.2" fill="#64748b" />
    <circle cx="-4" cy="3.6" r="1.2" fill="#64748b" />
    <circle cx="0" cy="3.6" r="1.2" fill="#64748b" />
    <circle cx="4" cy="3.6" r="1.2" fill="#64748b" />
  </g>
);

const renderHelicopter = () => (
  <g>
    {/* Tail boom */}
    <path d="M -3 -0.5 L -14 -2.5 L -14.5 -0.5 L -3 2 Z" fill="#0891b2" stroke="#0f172a" strokeWidth="0.6" />
    {/* Tail rotor */}
    <line x1="-14.5" y1="-6" x2="-14.5" y2="2" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
    {/* Skids */}
    <line x1="-4" y1="3.5" x2="-4" y2="6.2" stroke="#94a3b8" strokeWidth="1" />
    <line x1="4" y1="3.5" x2="4" y2="6.2" stroke="#94a3b8" strokeWidth="1" />
    <line x1="-7.5" y1="6.2" x2="8" y2="6.2" stroke="#cbd5e1" strokeWidth="1.4" strokeLinecap="round" />
    {/* Fuselage */}
    <path d="M -5 0 C -5 -4, 3 -4.5, 9.5 -0.5 C 10.5 0.5, 10 3, 7 3.8 L -3 3.5 C -5 3, -5 1.5, -5 0 Z" fill="#22d3ee" stroke="#0f172a" strokeWidth="0.8" />
    {/* Cockpit glass */}
    <path d="M 3 -2.6 C 5.5 -2.6, 8 -1.2, 9 0.5 L 3 0.5 Z" fill="#0f172a" opacity="0.7" />
    {/* Main rotor mast & blades */}
    <line x1="1" y1="-3.5" x2="1" y2="-6.8" stroke="#cbd5e1" strokeWidth="1.4" />
    <line x1="-13" y1="-6.8" x2="15" y2="-6.8" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" opacity="0.92" />
    <circle cx="1" cy="-6.8" r="1.4" fill="#f97316" />
  </g>
);

const renderAirTanker = () => (
  <g transform="rotate(-15)">
    {/* Fuselage */}
    <path d="M -13 0 L 12 0" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" />
    {/* Main wings */}
    <path d="M 3 -1.5 L -4 -12 L -1.5 -12 L 6 -1.5 Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.5" />
    <path d="M 3 1.5 L -4 12 L -1.5 12 L 6 1.5 Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.5" />
    {/* Tailplane */}
    <path d="M -9 -1 L -13 -5.5 L -11 -5.5 L -7 -1 Z" fill="#ef4444" />
    <path d="M -9 1 L -13 5.5 L -11 5.5 L -7 1 Z" fill="#ef4444" />
  </g>
);

const renderSoldierCrew = (count: number, color: string) => {
  const cols = 5;
  const rows = Math.ceil(count / cols);
  const spacingX = 4.6;
  const spacingY = 5.4;
  const startX = -((cols - 1) * spacingX) / 2;
  const startY = -((rows - 1) * spacingY) / 2;

  return (
    <g>
      <rect
        x={-(cols * spacingX) / 2 - 2.5}
        y={-(rows * spacingY) / 2 - 2.8}
        width={cols * spacingX + 5}
        height={rows * spacingY + 5.6}
        rx="4"
        fill="#0f172a"
        fillOpacity="0.82"
        stroke={color}
        strokeWidth="1"
      />
      {Array.from({ length: count }).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const rowItems = r === rows - 1 ? count - r * cols : cols;
        const rowOffsetX = ((cols - rowItems) * spacingX) / 2;
        const cx = startX + rowOffsetX + c * spacingX;
        const cy = startY + r * spacingY;
        return (
          <g key={i} transform={`translate(${cx}, ${cy})`}>
            {/* Hardhat / head */}
            <circle cx="0" cy="-1.2" r="1.25" fill={color} />
            {/* Shoulders / torso */}
            <path d="M -1.5 1.8 C -1.5 0.1, 1.5 0.1, 1.5 1.8 Z" fill="#f8fafc" opacity="0.95" />
          </g>
        );
      })}
    </g>
  );
};

const renderAssetIcon = (asset: TacticalAssetPin) => {
  const color = ASSET_COLORS[asset.type];
  switch (asset.type) {
    case "HELI":
      return renderHelicopter();
    case "DOZER":
      return renderDozer();
    case "AIR":
      return renderAirTanker();
    case "WATER_TENDER":
      return renderWaterTender();
    case "ENGINE": {
      const count = asset.count ?? 1;
      if (count >= 3) {
        return (
          <g>
            {[-23, 0, 23].map((dx, i) => (
              <g key={i} transform={`translate(${dx}, 0) scale(0.82)`}>
                {renderFireTruck(color, i)}
              </g>
            ))}
          </g>
        );
      }
      return renderFireTruck(color);
    }
    case "HOTSHOT":
    case "HANDCREW":
      return renderSoldierCrew(asset.count ?? 20, color);
    default:
      return <circle r="10" fill="#0f172a" stroke={color} strokeWidth="2.5" />;
  }
};

interface WildfireTacticalMapProps {
  selectedDay: DayNumber;
  onSelectDay?: (day: DayNumber) => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
}

export const WildfireTacticalMap: React.FC<WildfireTacticalMapProps> = ({
  selectedDay,
  onSelectDay,
  isPlaying = false,
  onTogglePlay,
}) => {
  const [selectedAsset, setSelectedAsset] = useState<TacticalAssetPin | null>(null);
  const [activeDivisionFilter, setActiveDivisionFilter] = useState<string>("ALL");
  const [zoom, setZoom] = useState<number>(1);

  const clampZoom = (z: number) => Math.min(3.5, Math.max(1, Number(z.toFixed(2))));

  const resetView = () => {
    setZoom(1);
  };

  const config = DAY_CONFIGS[selectedDay];

  const filteredAssets =
    activeDivisionFilter === "ALL"
      ? config.assets
      : config.assets.filter((a) => a.division === activeDivisionFilter);

  const windVectors = [
    { x: 140, y: 120 },
    { x: 640, y: 125 },
    { x: 650, y: 420 },
    { x: 220, y: 260 },
  ];

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100 shadow-2xl">
      <div className="flex flex-col items-center justify-center text-center gap-1.5 px-5 py-3.5 bg-slate-900/90 border-b border-slate-800">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="inline-block w-3 h-3 rounded-full bg-orange-500 animate-pulse" />
          <h3 className="text-lg font-bold tracking-wider uppercase text-slate-100">
            Tactical Wildfire Defense Map
          </h3>
          {config.redFlag && (
            <span className="px-2.5 py-0.5 text-xs font-bold tracking-wider uppercase bg-red-500/20 text-red-400 border border-red-500/40 rounded">
              Red Flag Warning
            </span>
          )}
        </div>
        <p className="text-sm text-slate-400">
          {config.date} • {config.acres} •{" "}
          <span className="text-emerald-400 font-semibold">
            {config.containment}% Contained
          </span>{" "}
          • Wind: <span className="text-amber-300">{config.windLabel}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 bg-slate-900/50 border-b border-slate-800/80 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 mr-1">Filter Divisions:</span>
          {["ALL", "DIV-A", "DIV-B", "DIV-C", "ICP"].map((div) => (
            <button
              key={div}
              onClick={() => setActiveDivisionFilter(div)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition ${
                activeDivisionFilter === div
                  ? "bg-slate-700 text-white border border-slate-500"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700"
              }`}
            >
              {div}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-1.5 bg-red-500 inline-block rounded" /> Active Heat Front
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-1.5 bg-slate-400 inline-block rounded" /> Contained Line
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-1.5 bg-pink-500 inline-block rounded" /> VLAT Retardant
          </span>
        </div>
      </div>

      <div className="relative w-full aspect-[16/9] bg-[#161b17] overflow-hidden select-none">
        {/* Zoom Controls */}
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5 bg-slate-900/90 backdrop-blur border border-slate-700 rounded-lg p-1.5 shadow-lg">
          <button
            onClick={() => setZoom((z) => clampZoom(z + 0.25))}
            className="w-8 h-8 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-white text-base font-bold cursor-pointer"
            title="Zoom in"
          >
            +
          </button>
          <button
            onClick={() => setZoom((z) => clampZoom(z - 0.25))}
            className="w-8 h-8 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-white text-base font-bold cursor-pointer"
            title="Zoom out"
          >
            −
          </button>
          <button
            onClick={resetView}
            className="w-8 h-8 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-amber-300 cursor-pointer"
            title="Reset zoom"
          >
            {zoom.toFixed(1)}×
          </button>
        </div>

        <div
          className="w-full h-full origin-center transition-transform duration-150 ease-out"
          style={{
            transform: `scale(${zoom})`,
          }}
        >
        <svg
          viewBox="0 0 800 500"
          className="w-full h-full select-none"
          role="img"
          aria-label={`Wildfire tactical map for Day ${selectedDay}`}
        >
          <defs>
            <pattern id="tacticalGrid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#2c3a30" strokeWidth="0.5" opacity="0.45" />
            </pattern>
            <pattern id="chaparralScrub" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="6" r="0.8" fill="#4f6b4f" opacity="0.28" />
              <circle cx="15" cy="3" r="0.6" fill="#6b7f5a" opacity="0.22" />
              <circle cx="11" cy="15" r="0.9" fill="#3f5941" opacity="0.3" />
              <circle cx="21" cy="19" r="0.7" fill="#596d4b" opacity="0.22" />
            </pattern>
            <radialGradient id="terrainShade" cx="55%" cy="56%" r="55%">
              <stop offset="0%" stopColor="#3b3629" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#262d24" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#141a15" stopOpacity="1" />
            </radialGradient>
            <radialGradient id="ridgeHighlight" cx="42%" cy="46%" r="36%">
              <stop offset="0%" stopColor="#7a684b" stopOpacity="0.22" />
              <stop offset="60%" stopColor="#4c5942" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#161b17" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.48" />
              <stop offset="70%" stopColor="#ea580c" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#7c2d12" stopOpacity="0.12" />
            </radialGradient>
            <marker
              id="windArrowHead"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" fill={config.windArrowColor} />
            </marker>
          </defs>

          {/* Base topographic terrain & hillshade */}
          <rect width="800" height="500" fill="url(#terrainShade)" />
          <rect width="800" height="500" fill="url(#ridgeHighlight)" />
          <rect width="800" height="500" fill="url(#chaparralScrub)" />

          {/* Hypsometric elevation tint bands */}
          <g stroke="none">
            <path
              d="M 85 270 C 180 140, 505 118, 690 225 C 770 280, 745 450, 520 472 C 265 490, 55 395, 85 270 Z"
              fill="#232d22"
              opacity="0.55"
            />
            <path
              d="M 150 278 C 230 175, 495 162, 650 250 C 715 300, 690 432, 495 450 C 295 462, 120 375, 150 278 Z"
              fill="#2d3427"
              opacity="0.6"
            />
            <path
              d="M 225 288 C 290 212, 480 205, 595 272 C 638 312, 610 400, 472 414 C 325 424, 200 355, 225 288 Z"
              fill="#3a3829"
              opacity="0.65"
            />
            <path
              d="M 310 298 C 355 252, 458 248, 525 294 C 550 320, 530 368, 450 375 C 370 382, 292 340, 310 298 Z"
              fill="#4b402d"
              opacity="0.62"
            />
            {/* Secondary north knoll */}
            <path
              d="M 295 130 C 345 92, 435 95, 470 135 C 482 162, 430 185, 355 180 C 300 175, 275 152, 295 130 Z"
              fill="#2f3528"
              opacity="0.5"
            />
          </g>

          {/* Subtle UTM tactical grid */}
          <rect width="800" height="500" fill="url(#tacticalGrid)" />

          {/* Minor intermediate contour lines */}
          <g fill="none" stroke="#8a7a5c" strokeWidth="0.65" opacity="0.28">
            <path d="M 35 240 C 145 95, 520 75, 745 190 C 795 220, 815 295, 785 380" />
            <path d="M 118 275 C 205 158, 500 140, 670 238 C 742 292, 718 442, 508 462 C 280 478, 88 386, 118 275 Z" />
            <path d="M 178 282 C 250 190, 488 178, 622 260 C 678 308, 650 416, 482 432 C 308 444, 152 362, 178 282 Z" />
            <path d="M 248 292 C 308 224, 472 218, 568 282 C 606 316, 582 386, 462 398 C 338 408, 224 348, 248 292 Z" />
            <path d="M 282 295 C 332 240, 464 236, 545 288 C 575 318, 554 376, 456 385 C 354 394, 260 344, 282 295 Z" />
            <path d="M 338 302 C 375 268, 448 265, 498 298 C 516 318, 502 352, 444 358 C 386 364, 325 334, 338 302 Z" />
            <path d="M 378 306 C 400 286, 438 285, 462 304 C 470 318, 460 335, 430 338 C 400 340, 368 324, 378 306 Z" />
            {/* North knoll contours */}
            <path d="M 268 128 C 325 78, 448 80, 498 128 C 512 168, 455 198, 355 194 C 282 190, 242 158, 268 128 Z" />
            <path d="M 318 134 C 355 106, 418 108, 444 136 C 452 155, 418 170, 362 166 C 322 163, 302 150, 318 134 Z" />
            {/* Eastern spur contours */}
            <path d="M 605 120 C 655 102, 725 112, 765 150" />
            <path d="M 628 148 C 672 132, 732 142, 768 176" />
          </g>

          {/* Major index contour lines with elevations */}
          <g fill="none" stroke="#a6936f" strokeWidth="1.25" opacity="0.48">
            <path d="M 150 278 C 230 175, 495 162, 650 250 C 715 300, 690 432, 495 450 C 295 462, 120 375, 150 278 Z" />
            <path d="M 225 288 C 290 212, 480 205, 595 272 C 638 312, 610 400, 472 414 C 325 424, 200 355, 225 288 Z" />
            <path d="M 310 298 C 355 252, 458 248, 525 294 C 550 320, 530 368, 450 375 C 370 382, 292 340, 310 298 Z" />
          </g>

          {/* Contour elevation labels */}
          <g fill="#bba782" fontSize="8.5" fontFamily="monospace" opacity="0.72">
            <text x="165" y="232">2,400</text>
            <text x="230" y="246">2,800</text>
            <text x="315" y="264">3,200</text>
            <text x="415" y="316" fontWeight="bold" fill="#d4c3a3">
              ▲ 3,840 FT
            </text>
            <text x="462" y="294" fill="#9fb095" fontSize="8">
              RATTLESNAKE RIDGE
            </text>
            <text x="358" y="138">2,650</text>
          </g>

          {/* Hydrography: Lake Henshaw edge + Coldwater Canyon creek */}
          <g>
            <path
              d="M -10 250 Q 45 260 58 310 Q 65 360 22 405 L -10 420 Z"
              fill="#1d4ed8"
              fillOpacity="0.28"
              stroke="#38bdf8"
              strokeWidth="1.2"
              strokeOpacity="0.55"
            />
            <text x="8" y="330" fill="#7dd3fc" fontSize="7.5" fontFamily="monospace" opacity="0.85">
              LAKE
            </text>
            <text x="4" y="340" fill="#7dd3fc" fontSize="7.5" fontFamily="monospace" opacity="0.85">
              HENSHAW
            </text>
            <path
              d="M 55 348 Q 145 365 215 410 T 385 468 T 565 495"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeDasharray="6 3 2 3"
              opacity="0.5"
            />
            <text x="422" y="476" fill="#7dd3fc" fontSize="8" fontFamily="monospace" opacity="0.72">
              COLDWATER CREEK
            </text>
          </g>

          {/* Map scale bar & compass rose */}
          <g transform="translate(650, 468)" fontFamily="monospace" fontSize="8" fill="#cbd5e1" opacity="0.85">
            <line x1="0" y1="0" x2="100" y2="0" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="0" y1="-4" x2="0" y2="4" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="50" y1="-3" x2="50" y2="3" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1="100" y1="-4" x2="100" y2="4" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="0" y="12" textAnchor="middle">0</text>
            <text x="50" y="12" textAnchor="middle">0.5</text>
            <text x="100" y="12" textAnchor="middle">1.0 MI</text>
          </g>
          <g transform="translate(46, 56)" opacity="0.82">
            <circle cx="0" cy="0" r="18" fill="#0f172a" fillOpacity="0.65" stroke="#64748b" strokeWidth="1" />
            <polygon points="0,-14 4,-2 0,-5 -4,-2" fill="#f97316" />
            <polygon points="0,14 3,2 0,5 -3,2" fill="#64748b" />
            <text x="0" y="-21" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
              N
            </text>
          </g>

          <g stroke="#475569" strokeWidth="1.2" strokeDasharray="6 6">
            <line x1="430" y1="40" x2="410" y2="275" />
            <line x1="80" y1="335" x2="365" y2="325" />
            <line x1="410" y1="335" x2="720" y2="445" />
          </g>

          <g fontFamily="monospace" fontSize="11" fontWeight="bold">
            <rect x="190" y="60" width="155" height="22" rx="4" fill="#0f172a" stroke="#334155" />
            <text x="200" y="75" fill="#94a3b8">
              DIV-A • HWY 79 NORTH
            </text>

            <rect x="545" y="60" width="175" height="22" rx="4" fill="#0f172a" stroke="#334155" />
            <text x="555" y="75" fill="#94a3b8">
              DIV-B • EAST HEAD RIDGE
            </text>

            <rect x="210" y="455" width="175" height="22" rx="4" fill="#0f172a" stroke="#334155" />
            <text x="220" y="470" fill="#94a3b8">
              DIV-C • COLDWATER SOUTH
            </text>
          </g>

          <path d="M 60 235 Q 290 218 520 185 T 760 155" fill="none" stroke="#64748b" strokeWidth="2.5" />
          <text x="82" y="225" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            HWY 79 CORRIDOR
          </text>

          <g fill="#cbd5e1" fontSize="9" fontFamily="monospace">
            <circle cx="388" cy="142" r="3.5" fill="#facc15" />
            <text x="396" y="145" fill="#fde047">
              69kV TRANSMISSION LINE
            </text>

            <circle cx="622" cy="312" r="3.5" fill="#38bdf8" />
            <text x="630" y="315" fill="#7dd3fc">
              COMMS REPEATER
            </text>

            <circle cx="315" cy="212" r="3.5" fill="#a78bfa" />
            <text x="215" y="206" fill="#c4b5fd">
              OAK GROVE CAMPGROUND
            </text>
          </g>

          <g transform="translate(135, 425)">
            <rect
              x="-14"
              y="-14"
              width="28"
              height="28"
              rx="5"
              fill="#1e293b"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              ICP
            </text>
          </g>

          <path
            d={config.mainFirePath}
            fill="url(#fireGlow)"
            stroke="#f97316"
            strokeWidth="2"
            className="transition-all duration-700 ease-in-out"
          />

          {config.slopOverPath && (
            <path
              d={config.slopOverPath}
              fill="url(#fireGlow)"
              stroke="#ef4444"
              strokeWidth="2"
              className="transition-all duration-700 ease-in-out"
            />
          )}

          {config.retardantDropPath && (
            <path
              d={config.retardantDropPath}
              fill="none"
              stroke="#ec4899"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="10 6"
              opacity="0.85"
            />
          )}

          <path
            d={config.containedLinePath}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-all duration-700 ease-in-out"
          />

          <path
            d={config.activeHeatFrontPath}
            fill="none"
            stroke="#ef4444"
            strokeWidth="4.5"
            strokeLinecap="round"
            className="animate-pulse transition-all duration-700 ease-in-out"
          />

          {windVectors.map((vec, idx) => (
            <g
              key={idx}
              transform={`translate(${vec.x}, ${vec.y}) rotate(${config.windAngleDeg})`}
              className="transition-transform duration-700 ease-in-out"
            >
              <line
                x1="-22"
                y1="0"
                x2="22"
                y2="0"
                stroke={config.windArrowColor}
                strokeWidth="2"
                strokeDasharray="4 2"
                markerEnd="url(#windArrowHead)"
                opacity="0.85"
              />
            </g>
          ))}

          {filteredAssets.map((asset) => {
            const isSelected = selectedAsset?.id === asset.id;
            const isHeld = asset.status === "DELAYED" || asset.status === "FATIGUE_HOLD";
            const labelOffsetX =
              asset.type === "ENGINE" && (asset.count ?? 1) >= 3
                ? 36
                : asset.type === "HOTSHOT" || asset.type === "HANDCREW"
                ? 18
                : 17;

            return (
              <g
                key={asset.id}
                transform={`translate(${asset.x},${asset.y})`}
                onClick={() => {
                  setSelectedAsset(asset);
                }}
                className="cursor-pointer transition-all duration-500"
              >
                {(isSelected || isHeld) && (
                  <ellipse
                    rx={asset.type === "ENGINE" && (asset.count ?? 1) >= 3 ? 35 : 19}
                    ry="17"
                    fill="none"
                    stroke={isHeld ? "#f59e0b" : "#ffffff"}
                    strokeWidth="1.5"
                    strokeDasharray={isHeld ? "3 2" : undefined}
                  />
                )}
                {renderAssetIcon(asset)}
                <g transform={`translate(${labelOffsetX}, -7)`}>
                  <rect
                    x="0"
                    y="0"
                    width={asset.label.length * 5.6 + 10}
                    height="15"
                    rx="3"
                    fill="#0f172a"
                    fillOpacity="0.92"
                    stroke={isHeld ? "#f59e0b" : "#334155"}
                    strokeWidth="0.9"
                  />
                  <text
                    x="5"
                    y="10.5"
                    fill={isHeld ? "#fcd34d" : "#f1f5f9"}
                    fontSize="8.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {asset.label}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
        </div>

        {onSelectDay && (
          <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1.5 bg-slate-950/90 backdrop-blur p-1.5 rounded-lg border border-slate-700 shadow-lg">
            {([1, 2, 3] as DayNumber[]).map((day) => (
              <button
                key={day}
                onClick={() => {
                  setSelectedAsset(null);
                  onSelectDay(day);
                }}
                className={`px-3.5 py-1.5 text-sm font-semibold rounded-md transition cursor-pointer ${
                  selectedDay === day
                    ? "bg-orange-600 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Day {day}
              </button>
            ))}
            {onTogglePlay && (
              <button
                onClick={() => {
                  setSelectedAsset(null);
                  onTogglePlay();
                }}
                className={`px-3.5 py-1.5 text-sm font-semibold rounded-md transition cursor-pointer border ${
                  isPlaying
                    ? "bg-amber-600 text-white border-amber-400"
                    : "bg-slate-800 text-emerald-300 border-slate-700 hover:bg-slate-700"
                }`}
                title={isPlaying ? "Pause map animation" : "Animate map through Days 1–3"}
              >
                {isPlaying ? "⏸ Pause" : "▶ Play"}
              </button>
            )}
          </div>
        )}

        {selectedAsset && (
          <div className="absolute bottom-16 left-3 right-3 sm:right-auto sm:w-[26rem] z-30 bg-slate-900/95 backdrop-blur border border-slate-700 rounded-lg p-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ASSET_COLORS[selectedAsset.type] }} />
                <span className="text-sm font-bold font-mono text-white">
                  {selectedAsset.label} ({selectedAsset.division})
                </span>
              </div>
              <button onClick={() => setSelectedAsset(null)} className="text-sm text-slate-400 hover:text-white px-1">
                ✕
              </button>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`px-2 py-0.5 text-xs font-mono font-bold rounded ${
                  selectedAsset.status === "ACTIVE"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : selectedAsset.status === "STANDBY"
                    ? "bg-sky-500/20 text-sky-300"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {selectedAsset.status}
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">{selectedAsset.note}</p>
          </div>
        )}
      </div>
    </div>
  );
};
