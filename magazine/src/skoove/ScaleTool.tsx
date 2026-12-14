"use client";

import { useState } from "react";
import { isScale, majorFingers, roots, scaleLabel, scaleNotes, scales, type ScaleType } from "./scaleNotes";
import { usePianoTone } from "./usePianoTone";

type Content = { root?: string; tonic?: string; scaleType?: string; title?: string; help?: string; height?: number };
const options: ScaleType[] = ["major", "minor", "harmonic minor", "melodic minor"];
const groups: { label: string; types: ScaleType[] }[] = [
  { label: "Modes", types: ["dorian", "phrygian", "lydian", "mixolydian", "locrian"] },
  { label: "Pentatonic & blues", types: ["major pentatonic", "minor pentatonic", "blues"] },
];
const toneLabel = "text-xs font-bold tracking-[0.16em] text-[#21836e] uppercase";
const pill = (pressed: boolean) => `min-h-11 rounded-md border px-1 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 ${pressed ? "border-[#07836d] bg-[#2bb99d] text-[#083c32]" : "border-neutral-200 bg-white text-[#103133] hover:border-[#279a7c]"}`;
const flatNames: Record<string, string> = { "C#": "Db", "D#": "Eb", "F#": "Gb", "G#": "Ab", "A#": "Bb" };
const displayNote = (note: string) => note.replaceAll("#", "♯").replaceAll("b", "♭");

export default function ScaleTool({ content }: { content: Content }) {
  const initialRoot = roots.includes(content.root ?? "") ? content.root! : "C";
  const [root, setRoot] = useState(initialRoot);
  const [type, setType] = useState<ScaleType>(() => content.scaleType && isScale(content.scaleType) ? content.scaleType : "major");
  const [preset, setPreset] = useState(content.tonic);
  const [fingers, setFingers] = useState(false);
  const [hand, setHand] = useState<"left" | "right">("right");
  const [pressed, setPressed] = useState<number | null>(null);
  const tone = usePianoTone();
  const notes = scaleNotes(root, type, preset);
  const fingering = type === "major" ? majorFingers[notes[0].label] : undefined;
  const black = (midi: number) => roots[midi % 12].includes("#");
  const from = notes[0].midi - Number(black(notes[0].midi));
  const to = notes.at(-1)!.midi + Number(black(notes[0].midi));
  const keys = Array.from({ length: to - from + 1 }, (_, index) => index + from);
  const whites = keys.filter(midi => !black(midi));
  const height = Number.isFinite(content.height) ? Math.max(400, Math.min(1400, content.height!)) : 800;
  const play = (midi: number) => { setPressed(midi); tone(midi); };
  const key = (midi: number, accidental: boolean) => {
    const degree = notes.findIndex(note => note.midi === midi);
    const sharp = roots[midi % 12];
    const label = notes[degree]?.label ?? sharp;
    const otherLabel = accidental ? label === sharp ? flatNames[sharp] : sharp : undefined;
    const current = degree >= 0;
    const tonicKey = degree === 0;
    const mark = fingers && current && fingering ? fingering[hand][degree] : undefined;
    const style = accidental ? { left: `${whites.filter(value => value < midi).length / whites.length * 100}%`, width: `${70 / whites.length}%` } : undefined;
    const keyColor = tonicKey ? `border-[#00524f] bg-[#2ec39f] ${accidental ? "text-[#103133]" : "text-white"}`
      : current ? accidental ? "border-2 border-[#2ec39f] bg-[#649492] text-white" : "border-2 border-[#2ec39f] bg-[#94b5b4] text-[#103133]"
      : accidental ? "border-transparent bg-[#103133] text-white/70 hover:bg-[#00524f]" : "border-neutral-300 bg-white text-[#103133]";
    return <button key={midi} type="button" data-scale-note={label} data-scale-highlight={tonicKey ? "root" : current ? "highlighted" : "none"} aria-label={`Play ${label}`} aria-pressed={pressed === midi}
      onClick={() => play(midi)} style={style}
      className={`flex min-w-0 flex-col items-center justify-end border px-0.5 leading-tight font-bold focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 ${accidental ? "absolute top-0 z-[1] h-20 -translate-x-1/2 rounded-b-md pb-1.5 text-[10px] sm:h-24 sm:text-xs" : "relative h-full flex-1 pb-2 text-xs first:rounded-l-md sm:text-sm"} ${keyColor} ${pressed === midi ? "brightness-90 shadow-inner" : ""}`}>
      {current && <>
        <span aria-hidden="true" className={`absolute rounded-full ${accidental ? "top-1.5 size-2" : "top-2 size-3"} ${tonicKey ? "bg-white" : accidental ? "bg-[#2ec39f]" : "bg-[#00524f]"}`} />
        <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 ${accidental ? "h-1.5 rounded-b-md" : "h-2"} ${tonicKey ? accidental ? "bg-white" : "bg-[#00524f]" : "bg-[#2ec39f]"}`} />
      </>}
      {mark && <span aria-label={`Finger ${mark}`} className={`absolute grid size-4 place-items-center rounded-full border border-[#00524f] bg-white text-[9px] font-black text-[#103133] ${accidental ? "top-5" : "top-7"}`}>{mark}</span>}
      <span aria-hidden="true" className={`z-[1] grid justify-items-center whitespace-nowrap ${current ? "" : "opacity-55"}`}>
        <span>{displayNote(label)}</span>
        {otherLabel && <span className="text-[8px] opacity-70">{displayNote(otherLabel)}</span>}
      </span>
    </button>;
  };
  return <section aria-label={content.title || "Interactive piano scales"} data-skoove-scale-tool
    className="not-prose mx-auto my-4 grid w-full content-start gap-5 px-[clamp(15px,4vw,20px)] py-3 text-[#103133]" style={{ minHeight: height }}>
    <fieldset>
      <legend className={toneLabel}>Root note</legend>
      <div className="mt-2 grid grid-cols-6 gap-2 md:grid-cols-12">
        {roots.map(option => {
          const name = scaleLabel(option, type, option === root ? preset : undefined);
          return <button key={option} type="button" aria-label={`Root note: ${name}`} aria-pressed={option === root} className={pill(option === root)} onClick={() => { setRoot(option); if (option !== root) setPreset(undefined); setPressed(null); }}>{name}</button>;
        })}
      </div>
    </fieldset>
    <fieldset>
      <legend className={toneLabel}>Scale type</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {options.map(option => <button key={option} type="button" aria-label={`Scale type: ${scales[option][0]}`} aria-pressed={type === option}
          className={pill(type === option)} onClick={() => { setType(option); setPressed(null); }}>{scales[option][0]}</button>)}
        {groups.map(group => <select key={group.label} aria-label={`Scale type: ${group.label}`} className={`${pill(group.types.includes(type))} px-2 sm:col-span-2`}
          value={group.types.includes(type) ? type : ""} onChange={event => { if (isScale(event.target.value)) { setType(event.target.value); setPressed(null); } }}>
          <option disabled value="">{group.label}</option>
          {group.types.map(option => <option key={option} value={option}>{scales[option][0]}</option>)}
        </select>)}
      </div>
    </fieldset>
    <div className="space-y-5 rounded-[20px] border border-neutral-200 bg-white p-4 sm:p-6">
      <div role="group" aria-label={`Piano showing ${notes[0].label} ${scales[type][0]}: ${notes.map(note => note.label).join(", ")}`}
        className="relative mx-auto flex h-32 w-full sm:h-40" style={{ maxWidth: `calc(${whites.length} * clamp(28px, 5vw, 60px))` }} data-scale-keyboard>
        {whites.map(midi => key(midi, false))}
        {keys.filter(black).map(midi => key(midi, true))}
      </div>
      <p data-cms-field="help" className="text-xs text-[#416a65]">{content.help || "Tap the keys to hear them"}</p>
      {fingering && <div className="flex flex-wrap items-center gap-3">
        <button type="button" role="switch" aria-checked={fingers} className={`${toneLabel} flex items-center gap-2 focus-visible:outline-2`} onClick={() => setFingers(!fingers)}>
          Fingers <span aria-hidden className={`flex h-6 w-11 items-center rounded-full p-1 ${fingers ? "justify-end bg-[#29b99d]" : "bg-slate-300"}`}><span className="size-4 rounded-full bg-white" /></span>
        </button>
        {fingers && (["right", "left"] as const).map(option => <button key={option} type="button" aria-pressed={option === hand} className={`${pill(hand === option)} px-3`} onClick={() => setHand(option)}>{option === "right" ? "Right hand" : "Left hand"}</button>)}
      </div>}
      {fingering && fingers && <p className="text-xs text-[#416a65]">1 = thumb, 5 = little finger. Hand size and the next notes can change the fingering.</p>}
    </div>
  </section>;
}
