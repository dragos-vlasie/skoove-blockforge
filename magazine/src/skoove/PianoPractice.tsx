"use client";

import { useEffect, useRef, useState } from "react";

type Note = { midi: number; beat: number; duration: number };
type Phrase = { label: string; notes: Note[] };
type Content = { title?: string; instructions?: string; help?: string; noScript?: string; phrases?: Phrase[] };
type Mode = "wait" | "timed" | "listen";
type Session = { mode: Mode; notes: Note[]; time: number; last: number; index: number; hits: number };
type Progress = { phase: "ready" | "playing" | "finished"; time: number; index: number; hits: number; message: string };
const beatSeconds = 0.7;
const waitTolerance = 0.2;
const keyNames = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
const keyLabel = (midi: number) => keyNames[midi % 12];
const ready: Progress = { phase: "ready", time: -4, index: 0, hits: 0, message: "Choose a phrase and a mode, then press Start." };
const button = "rounded-full border border-emerald-700 px-3 py-1.5 text-sm font-semibold text-emerald-800 aria-pressed:bg-emerald-800 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-2";

function playableNotes(phrase?: Phrase) {
  return (phrase?.notes ?? []).slice(0, 128).filter(note => Number.isInteger(note.midi) && note.midi >= 0 && note.midi <= 127
    && Number.isFinite(note.beat) && note.beat >= 0 && note.beat <= 128 && Number.isFinite(note.duration) && note.duration > 0 && note.duration <= 16)
    .sort((left, right) => left.beat - right.beat);
}

export default function PianoPractice({ content }: { content: Content }) {
  const [phrase, setPhrase] = useState(0);
  const [mode, setMode] = useState<Exclude<Mode, "listen">>("wait");
  const [progress, setProgress] = useState<Progress>(ready);
  const frame = useRef(0);
  const current = useRef<Session | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const phrases = content.phrases ?? [];
  const phraseNotes = phrases.map(playableNotes);
  const allNotes: Note[] = [];
  let nextBeat = 0;
  for (const segment of phraseNotes) {
    allNotes.push(...segment.map(note => ({ ...note, beat: note.beat + nextBeat })));
    nextBeat += Math.max(0, ...segment.map(note => note.beat + note.duration));
  }
  const notes = phrase >= phrases.length ? allNotes : phraseNotes[phrase];
  const keys = [...new Set(allNotes.map(note => note.midi))].sort((a, b) => a - b);

  function sound(midi: number, duration = 0.5) {
    if (!window.AudioContext) return;
    audio.current ??= new AudioContext();
    const context = audio.current;
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    const tone = context.createOscillator();
    const volume = context.createGain();
    const now = context.currentTime;
    tone.type = "triangle";
    tone.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    volume.gain.setValueAtTime(0.13, now);
    volume.gain.exponentialRampToValueAtTime(0.001, now + duration);
    tone.connect(volume).connect(context.destination);
    tone.start(now);
    tone.stop(now + duration);
  }

  function stop() {
    cancelAnimationFrame(frame.current);
    current.current = null;
    setProgress(ready);
  }

  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    if (audio.current?.state !== "closed") void audio.current?.close();
  }, []);

  function tick(now: number) {
    const session = current.current;
    if (!session) return;
    const next = session.notes[session.index];
    const elapsed = Math.min(0.12, (now - session.last) / 1000) / beatSeconds;
    session.last = now;
    session.time = session.mode === "wait" && next ? Math.min(next.beat, session.time + elapsed) : session.time + elapsed;
    while (session.index < session.notes.length) {
      const note = session.notes[session.index];
      if (session.mode === "listen" && session.time >= note.beat) {
        sound(note.midi, note.duration * beatSeconds);
        session.index++;
      } else if (session.mode === "timed" && session.time > note.beat + 0.4) {
        session.index++;
      } else break;
    }
    if (session.index >= session.notes.length) {
      current.current = null;
      setProgress({ phase: "finished", time: session.time, index: session.index, hits: session.hits,
        message: session.mode === "listen" ? "Now try the phrase yourself." : `You played ${session.hits} of ${session.notes.length} notes.` });
      return;
    }
    setProgress(previous => ({ ...previous, time: session.time, index: session.index, hits: session.hits }));
    frame.current = requestAnimationFrame(tick);
  }

  function start(nextMode: Mode) {
    if (current.current) { stop(); return; }
    if (!notes.length) return;
    if (window.AudioContext) {
      audio.current ??= new AudioContext();
      void audio.current.resume().catch(() => undefined);
    }
    current.current = { mode: nextMode, notes, time: -4, last: performance.now(), index: 0, hits: 0 };
    setProgress({ ...ready, phase: "playing", message: nextMode === "listen" ? "Listen to the phrase." : "Play the note when it reaches the green line." });
    frame.current = requestAnimationFrame(tick);
  }

  function play(midi: number) {
    sound(midi);
    const session = current.current;
    const note = session?.notes[session.index];
    if (!session || !note || session.mode === "listen") return;
    const tolerance = session.mode === "wait" ? waitTolerance : 0.4;
    if (note.midi === midi && Math.abs(session.time - note.beat) <= tolerance) {
      session.index++;
      session.hits++;
      setProgress(previous => ({ ...previous, index: session.index, hits: session.hits, message: "Correct note." }));
    } else setProgress(previous => ({ ...previous, message: "Watch for the next note at the green line." }));
  }

  return <section data-skoove-piano-practice className="not-prose my-6 w-full rounded border-l-4 border-emerald-600 bg-emerald-50 p-4 text-slate-900 sm:p-6">
    <h2 className="mb-1 text-lg font-bold" data-cms-field="title">{content.title || "Piano practice"}</h2>
    <p data-cms-field="instructions">{content.instructions}</p>
    <div className="my-3 flex flex-wrap gap-2">
      {[...phrases.map((item, index) => item.label || `Phrase ${index + 1}`), ...(phrases.length > 1 ? [phrases.length === 2 ? "Both phrases" : "All phrases"] : [])].map((label, index) => <button key={index} type="button" className={button} aria-pressed={phrase === index} onClick={() => { stop(); setPhrase(index); }}>{label}</button>)}
    </div>
    <div className="my-3 flex flex-wrap gap-2">
      <button type="button" className={button} disabled={!notes.length} onClick={() => start(mode)}>{progress.phase === "playing" ? "Stop" : "Start"}</button>
      <button type="button" className={button} disabled={!notes.length || progress.phase === "playing"} onClick={() => start("listen")}>Listen first</button>
      <button type="button" className={button} aria-pressed={mode === "wait"} onClick={() => { stop(); setMode("wait"); }}>Wait for me</button>
      <button type="button" className={button} aria-pressed={mode === "timed"} onClick={() => { stop(); setMode("timed"); }}>Play in time</button>
    </div>
    <p className="my-2 text-sm font-semibold">Notes hit: {progress.hits} / {notes.length}</p>
    <p className="min-h-6 text-sm" role="status">{progress.message}</p>
    <div className="relative mt-2 h-48 overflow-hidden rounded-t border border-slate-900 bg-white sm:h-60" aria-hidden="true">
      <div className="absolute inset-x-0 bottom-[10%] h-0.5 bg-emerald-600" />
      {progress.phase === "playing" && progress.time < 0 && <span className="absolute inset-0 grid place-items-center text-4xl font-bold">{Math.ceil(-progress.time)}</span>}
      {progress.phase === "playing" && notes.slice(progress.index, progress.index + 12).map((note, index) => {
        const distance = note.beat - progress.time;
        if (distance < -0.5 || distance > 4) return null;
        return <span key={index} className="absolute rounded bg-emerald-700 px-1 text-center text-sm font-semibold text-white" style={{ bottom: `${10 + distance * 23}%`, left: `${keys.indexOf(note.midi) / keys.length * 100}%`, width: `${100 / keys.length}%` }}>{keyLabel(note.midi)}</span>;
      })}
    </div>
    <div role="group" aria-label="Piano keys" className="flex min-h-20">
      {keys.map(midi => <button type="button" key={midi} aria-label={midi === 60 ? "Middle C" : `${keyLabel(midi)} ${Math.floor(midi / 12) - 1}`} className="min-w-0 flex-1 rounded-b border border-slate-900 bg-white pb-2 pt-10 font-semibold text-slate-800 aria-[current=true]:bg-emerald-300 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 active:bg-emerald-200" aria-current={mode === "wait" && progress.phase === "playing" && notes[progress.index]?.midi === midi && Math.abs(notes[progress.index].beat - progress.time) <= waitTolerance} onClick={() => play(midi)}>{keyLabel(midi)}</button>)}
    </div>
    <p className="mt-3 text-sm" data-cms-field="help">{content.help}</p>
    {content.noScript && <noscript><p className="mt-3 text-sm">{content.noScript}</p></noscript>}
  </section>;
}
