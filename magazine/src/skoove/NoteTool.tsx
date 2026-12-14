"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { usePianoTone } from "./usePianoTone";
import { validMusicPath, type NoteToolContent } from "./pianoNotesData";

type Clef = "treble" | "bass";
type Glyphs = NonNullable<NoteToolContent["glyphs"]>;
type Choice = { note: number; accidental: boolean };
type StaffRange = { clef: Clef; start: number; end: number };
const letters = [..."CDEFGAB"];
const natural = [0, 2, 4, 5, 7, 9, 11];
const middleC = 28;
const lineBottom = { treble: 30, bass: 18 };
const name = (note: number) => `${letters[note % 7]}${Math.floor(note / 7)}`;
const letter = (note: number) => letters[note % 7];
const step = (note: number, clef: Clef) => note - lineBottom[clef];
const vertical = (note: number, clef: Clef, top: number, gap: number) => top + (8 - step(note, clef)) * gap / 2;
const green = "#2e8b6e";
const ink = "#1e2b37";

function Glyph({ shapes, symbol, x, y, gap, fill = ink }: { shapes: Glyphs; symbol: string; x: number; y: number; gap: number; fill?: string }) {
  const shape = shapes.find(item => item.name === symbol);
  const scale = gap / 250;
  if (!shape || !validMusicPath(shape.path)) return null;
  return <path d={shape.path} transform={`translate(${x} ${y}) scale(${scale} ${-scale})`} fill={fill} />;
}

function Staff({ top, gap, width, clef, glyphs, offset = 20 }: { top: number; gap: number; width: number; clef: Clef; glyphs: Glyphs; offset?: number }) {
  return <g aria-hidden>
    {[0, 1, 2, 3, 4].map(row => <line key={row} x1={offset} x2={width} y1={top + row * gap} y2={top + row * gap} stroke="#879497" strokeWidth={1.3} />)}
    <Glyph shapes={glyphs} symbol={clef === "treble" ? "gClef" : "fClef"} x={offset + 10} y={top + (clef === "treble" ? 3 : 1) * gap} gap={gap} />
  </g>;
}

function Head({ note, clef, top, gap, center, selected, accidental = false }: { note: number; clef: Clef; top: number; gap: number; center: number; selected: boolean; accidental?: boolean }) {
  const s = step(note, clef);
  const y = vertical(note, clef, top, gap);
  const ledgers = Array.from({ length: 8 }, (_, index) => index < 4 ? -2 * (index + 1) : 10 + 2 * (index - 4))
    .filter(line => line < 0 ? line >= s : line <= s);
  const fill = selected ? green : ink;
  return <g aria-hidden>
    {ledgers.map(line => <line key={line} x1={center - 12} x2={center + 12} y1={top + (8 - line) * gap / 2} y2={top + (8 - line) * gap / 2} stroke={fill} />)}
    <ellipse cx={center} cy={y} rx={gap * 0.68} ry={gap * 0.4} transform={`rotate(-15 ${center} ${y})`} fill="white" stroke={fill} strokeWidth="2.1" />
    {accidental && <text x={center - 20} y={y + 6} fill={fill} fontSize="18">♯</text>}
  </g>;
}

function Action({ label, onPick, selected, children }: { label: string; onPick: () => void; selected: boolean; children: ReactNode }) {
  const keyboard = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onPick();
  };
  return <g role="button" tabIndex={0} aria-label={label} aria-pressed={selected} onClick={onPick} onKeyDown={keyboard}
    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#146a55]">{children}</g>;
}

function KeyboardStaff({ ranges, glyphs, choice, onPick, finder }: {
  ranges: StaffRange[]; glyphs: Glyphs; choice: Choice; onPick: (choice: Choice) => void; finder?: boolean;
}) {
  const start = Math.min(...ranges.map(range => range.start)), end = Math.max(...ranges.map(range => range.end));
  const noteList = Array.from({ length: end - start + 1 }, (_, index) => index + start);
  const left = 86, gap = 12, keyWidth = 42, keyHeight = finder ? 150 : 156;
  const endX = left + noteList.length * keyWidth;
  const keyY = ranges.length > 1 ? 254 : 166;
  const topAt = (i: number) => 42 + i * 100;
  const selected = (note: number, accidental = false) => choice.note === note && choice.accidental === accidental;

  return <svg viewBox={`0 0 ${endX + 12} ${keyY + keyHeight + 15}`} aria-label="Staff and piano keyboard" className="block h-auto w-full">
    {ranges.map(({ start: from, end: to, clef }, row) => <g key={clef}>
      <Staff top={topAt(row)} gap={gap} width={endX + 2} clef={clef} glyphs={glyphs} />
      {noteList.filter(note => note >= from && note <= to).map(note => {
        const center = left + (note - start + 0.5) * keyWidth;
        const y = vertical(note, clef, topAt(row), gap);
        const on = choice.note === note;
        return <Action key={note} label={`${name(note)} on ${clef} staff`} onPick={() => onPick({ note, accidental: false })} selected={on && !choice.accidental}>
          <line x1={center} x2={center} y1={Math.max(y + 9, topAt(row) + 50)} y2={keyY} stroke={on ? green : "#b9c7c1"} opacity={on ? 1 : 0.6} strokeDasharray={on ? undefined : "3 4"} />
          <rect x={center - 18} y={y - 16} width="36" height="32" fill="transparent" />
          <Head note={note} clef={clef} top={topAt(row)} gap={gap} center={center} selected={on} accidental={on && choice.accidental} />
        </Action>;
      })}
    </g>)}
    {noteList.map((note, i) => {
      const on = selected(note);
      const x = left + i * keyWidth;
      return <Action key={note} label={`${name(note)} piano key`} onPick={() => onPick({ note, accidental: false })} selected={on}>
        <rect x={x} y={keyY} width={keyWidth} height={keyHeight} rx="3" fill={on ? "#d5efe5" : "#fff"} stroke={on ? green : "#516257"} strokeWidth={on ? 2 : 1} />
        <text x={x + keyWidth / 2} y={keyY + keyHeight - 15} textAnchor="middle" fill={on ? green : ink} fontSize="15" fontWeight={on ? "700" : "500"} pointerEvents="none">{letter(note)}</text>
      </Action>;
    })}
    {noteList.slice(0, -1).filter(note => !["E", "B"].includes(letter(note))).map(note => {
      const on = selected(note, true);
      const x = left + (note - start + 1) * keyWidth - 13;
      return <Action key={note} label={`${letter(note)} sharp or ${letter(note + 1)} flat piano key`} onPick={() => onPick({ note, accidental: true })} selected={on}>
        <rect x={x} y={keyY} width={26} height={94} rx="3" fill={on ? green : "#202726"} />
        {!finder && <text x={x + 13} y={keyY + 76} fill="white" fontSize="10" textAnchor="middle" pointerEvents="none">
          {letter(note)}♯<tspan x={x + 13} dy="12">{letter(note + 1)}♭</tspan>
        </text>}
      </Action>;
    })}
  </svg>;
}

const finderRanges: Record<Clef, StaffRange> = {
  treble: { clef: "treble", start: 28, end: 42 },
  bass: { clef: "bass", start: 14, end: 28 },
};
const chartRanges: StaffRange[] = [
  { clef: "treble", start: 28, end: 38 },
  { clef: "bass", start: 18, end: 27 },
];
const mobileChart = [chartRanges[0], { ...chartRanges[1], end: 28 }];

function describe(note: number, clef: Clef) {
  const s = step(note, clef);
  if (s === -2) return "on the first ledger line below the staff";
  if (s === -1) return "in the space just below the staff";
  if (s < 0) return s % 2 === 0 ? "on a ledger line below the staff" : "between the ledger lines below the staff";
  if (s < 9) return `on the ${["first", "second", "third", "fourth", "fifth"][Math.floor(s / 2)]} ${s % 2 === 0 ? "line" : "space"} from the bottom`;
  return s === 9 ? "in the space above the staff" : s % 2 === 0 ? "on a ledger line above the staff" : "between the ledger lines above the staff";
}

function NoteExplorer({ content }: { content: NoteToolContent }) {
  const finder = content.mode !== "chart";
  const [clef, setClef] = useState<Clef>("treble");
  const [choice, setChoice] = useState<Choice>({ note: middleC, accidental: false });
  const [hasPicked, setHasPicked] = useState(false);
  const playTone = usePianoTone();
  const pick = (next: Choice) => { setChoice(next); setHasPicked(true);
    playTone(12 * (Math.floor(next.note / 7) + 1) + natural[next.note % 7] + Number(next.accidental)); };
  const chooseClef = (next: Clef) => { setClef(next); setChoice({ note: middleC, accidental: false }); setHasPicked(false); };
  const glyphs = content.glyphs ?? [];
  const staff = finder ? clef : choice.note >= middleC ? "treble" : "bass";
  const current = choice.accidental ? `${letter(choice.note)}♯ / ${letter(choice.note + 1)}♭` : name(choice.note);
  const targets = { treble: content.trebleLabel || "Treble clef", bass: content.bassLabel || "Bass clef" };
  return <div>
    {finder && <div className="mb-3 flex justify-center gap-2">
      {(["treble", "bass"] as const).map(option => <button key={option} type="button" aria-pressed={clef === option} data-cms-field={`${option}Label`}
        onClick={() => chooseClef(option)}
        className={`rounded-full border border-[#79ab9d] px-4 py-2 text-sm font-bold focus-visible:outline-2 ${clef === option ? "bg-[#d5efe5] text-[#195d4c]" : "bg-white"}`}>{targets[option]}</button>)}
    </div>}
    {finder ? <KeyboardStaff ranges={[finderRanges[clef]]} glyphs={glyphs} choice={choice} onPick={pick} finder />
      : <>
        <div className="hidden min-[760px]:block"><KeyboardStaff ranges={chartRanges} glyphs={glyphs} choice={choice} onPick={pick} /></div>
        <div className="space-y-5 min-[760px]:hidden">{mobileChart.map(range => <KeyboardStaff key={range.clef} ranges={[range]} glyphs={glyphs} choice={choice} onPick={pick} />)}</div>
      </>}
    <p data-note-selection data-cms-field={!hasPicked ? "help" : undefined} aria-live="polite" className="mt-2 min-h-14 rounded-lg bg-[#e3f1ed] p-3 text-center text-sm leading-5">
      {hasPicked ? <><strong>{current}</strong>. {choice.accidental
        ? `This is the black key between ${letter(choice.note)} and ${letter(choice.note + 1)}.`
        : `On the ${staff} clef it sits ${describe(choice.note, staff)}.`}{choice.note === middleC && !choice.accidental && " This is middle C."}</>
        : content.help || "Select a note on the staff or a key on the keyboard."}
    </p>
  </div>;
}

const shuffled = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

function NoteQuiz({ content }: { content: NoteToolContent }) {
  const notes = (content.notes ?? []).filter(item => /^[A-G][0-8]$/.test(item.note) && (item.clef === "treble" || item.clef === "bass"));
  const [ordered, setOrdered] = useState(() => notes);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState("");
  const [optionOrder, setOptionOrder] = useState<string[]>([]);
  const correct = ordered[round]?.note[0] ?? "";
  const item = ordered[round];
  const choices = optionOrder.length ? optionOrder : [correct, ...letters.filter(item => item !== correct).slice(0, 3)];
  useEffect(() => {
    if (!picked) return;
    const timer = window.setTimeout(() => {
      const next = ordered[round + 1]?.note[0];
      setOptionOrder(next ? shuffled([next, ...shuffled(letters.filter(item => item !== next)).slice(0, 3)]) : []);
      setRound(round + 1);
      setPicked("");
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [picked, ordered, round]);
  const reset = () => {
    const order = shuffled(notes);
    const first = order[0]?.note[0];
    setOrdered(order); setScore(0); setRound(0); setPicked("");
    setOptionOrder(first ? shuffled([first, ...shuffled(letters.filter(item => item !== first)).slice(0, 3)]) : []);
  };
  if (!ordered.length) return null;
  const note = item ? Number(item.note[1]) * 7 + letters.indexOf(item.note[0]) : 0;
  const currentClef = item?.clef === "bass" ? "bass" : "treble";
  return <div className="text-center">
    {item ? <>
      <svg viewBox="0 0 400 165" className="mx-auto max-h-[175px] w-full" aria-label={`${currentClef} clef. Identify the displayed note.`}>
        <Staff top={42} gap={15} width={365} clef={currentClef} glyphs={content.glyphs ?? []} offset={32} />
        <Head note={note} clef={currentClef} top={42} gap={15} center={219} selected={Boolean(picked) && picked === correct} />
      </svg>
      <div className="flex flex-wrap justify-center gap-2">
        {choices.map(label => <button key={label} type="button" disabled={Boolean(picked)} onClick={() => {
          if (picked) return;
          setPicked(label);
          if (label === correct) setScore(score + 1);
        }} className={`size-11 rounded-lg border border-[#a9cac0] text-base font-bold focus-visible:outline-2 ${picked && label === correct ? "bg-[#d5efe5]" : picked === label ? "bg-rose-100" : "bg-white hover:bg-[#eff8f4]"}`}>{label}</button>)}
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 font-bold">{picked && (picked === correct ? "Correct!" : `The correct answer is ${correct}.`)}</p>
      <p className="text-sm">Round {round + 1} of {ordered.length}</p>
    </> : <p aria-live="polite" className="my-4 text-lg font-bold">You got {score} of {ordered.length} notes correct.</p>}
    <p className="mt-2 text-sm" data-note-score>Score: {score}</p>
    {!item && <button data-cms-field="replayLabel" type="button" className="mt-3 rounded-lg px-3 py-2 font-bold text-[#195d4c] underline focus-visible:outline-2" onClick={reset}>{content.replayLabel || "Play again"}</button>}
  </div>;
}

export default function NoteTool({ content }: { content: NoteToolContent }) {
  const mode = content.mode ?? "finder";
  return <section data-skoove-note-tool={mode} className={`not-prose mx-6 my-6 rounded-2xl border border-[#cce4dc] bg-white px-4 py-5 text-[#1e2b37] shadow-sm sm:mx-auto sm:p-6 ${mode === "quiz" ? "min-h-[28rem] max-w-[520px] text-center" : mode === "finder" ? "max-w-[760px]" : "max-w-[790px]"}`}>
    <h3 data-cms-field="title" className="text-[1.65rem] leading-tight font-bold">{content.title}</h3>
    <p data-cms-field="description" className="mt-2 mb-4 text-base leading-normal">{content.description}</p>
    {mode === "quiz" ? <NoteQuiz content={content} /> : <NoteExplorer content={content} />}
  </section>;
}
