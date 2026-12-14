// The labels, order and one-octave fingerings follow Skoove's scale tool.
export const roots = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const scales = {
  major: ["Major", [0, 2, 4, 5, 7, 9, 11]],
  minor: ["Natural minor", [0, 2, 3, 5, 7, 8, 10]],
  "harmonic minor": ["Harmonic minor", [0, 2, 3, 5, 7, 8, 11]],
  "melodic minor": ["Melodic minor", [0, 2, 3, 5, 7, 9, 11]],
  dorian: ["Dorian", [0, 2, 3, 5, 7, 9, 10]],
  phrygian: ["Phrygian", [0, 1, 3, 5, 7, 8, 10]],
  lydian: ["Lydian", [0, 2, 4, 6, 7, 9, 11]],
  mixolydian: ["Mixolydian", [0, 2, 4, 5, 7, 9, 10]],
  locrian: ["Locrian", [0, 1, 3, 5, 6, 8, 10]],
  "major pentatonic": ["Major pentatonic", [0, 2, 4, 7, 9], [0, 1, 2, 4, 5]],
  "minor pentatonic": ["Minor pentatonic", [0, 3, 5, 7, 10], [0, 2, 3, 4, 6]],
  blues: ["Blues", [0, 3, 5, 6, 7, 10], [0, 2, 3, 4, 4, 6]],
} satisfies Record<string, [string, number[], number[]?]>;
export type ScaleType = keyof typeof scales;
export const isScale = (value: string): value is ScaleType => Object.hasOwn(scales, value);
const minor = new Set(["minor", "harmonic minor", "melodic minor", "dorian", "phrygian", "locrian", "minor pentatonic", "blues"]);
const flats: Record<string, string> = { "C#": "Db", "D#": "Eb", "F#": "Gb", "G#": "Ab", "A#": "Bb" };
const names = "CDEFGAB";
const base = [0, 2, 4, 5, 7, 9, 11];

const chroma = (name: string) => {
  if (!/^[A-G][#b]{0,2}$/.test(name)) return -1;
  return (base[names.indexOf(name[0])] + (name[1] === "#" ? 1 : -1) * (name.length - 1) + 12) % 12;
};
export function scaleLabel(root: string, type: ScaleType, requested?: string) {
  if (requested && chroma(requested) === roots.indexOf(root)) return requested;
  return (minor.has(type) ? root === "A#" : root !== "C#" && root !== "F#") ? (flats[root] ?? root) : root;
}

export function scaleNotes(root: string, type: ScaleType, tonic?: string) {
  const rootPitch = Math.max(0, roots.indexOf(root));
  const display = scaleLabel(roots[rootPitch], type, tonic);
  const letter = names.indexOf(display[0]);
  const [, intervals, steps] = scales[type] as [string, number[], number[]?];
  return [...intervals, 12].map((interval, index) => {
    const step = interval === 12 ? 0 : (steps?.[index] ?? index);
    const degree = (letter + step) % 7;
    const change = (rootPitch + interval - base[degree] + 18) % 12 - 6;
    const accidental = change > 0 ? "#".repeat(change) : "b".repeat(-change);
    return { midi: 60 + rootPitch + interval, label: names[degree] + accidental };
  });
}
const white = { right: [1, 2, 3, 1, 2, 3, 4, 5], left: [5, 4, 3, 2, 1, 3, 2, 1] };
const fSharp = { right: [2, 3, 4, 1, 2, 3, 1, 2], left: [4, 3, 2, 1, 3, 2, 1, 4] };
const dFlat = { right: [2, 3, 1, 2, 3, 4, 1, 2], left: [3, 2, 1, 4, 3, 2, 1, 3] };
export const majorFingers: Record<string, typeof white> = {
  C: white, G: white, D: white, A: white, E: white,
  B: { right: white.right, left: [4, 3, 2, 1, 4, 3, 2, 1] },
  "F#": fSharp, Gb: fSharp, Db: dFlat, "C#": dFlat,
  Ab: { right: [3, 4, 1, 2, 3, 1, 2, 3], left: dFlat.left },
  Eb: { right: [3, 1, 2, 3, 4, 1, 2, 3], left: dFlat.left },
  Bb: { right: [4, 1, 2, 3, 1, 2, 3, 4], left: dFlat.left },
  F: { right: [1, 2, 3, 4, 1, 2, 3, 4], left: white.left },
};
