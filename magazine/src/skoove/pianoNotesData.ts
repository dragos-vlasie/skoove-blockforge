export type Shape = { tag: string; attrs: Record<string, string | number>; text?: string };
export type Diagram = { viewBox: string; shapes: Shape[] };
export type GuideCard = {
  title: string;
  description: string;
  wide?: boolean;
  diagrams?: Diagram[];
  notes?: { label: string; detail?: string; highlighted?: boolean }[];
  callouts?: { title: string; text: string }[];
  repeatLabel?: string;
  link?: string;
  linkLabel?: string;
};
export type NoteToolContent = {
  mode?: "finder" | "chart" | "quiz";
  title?: string;
  description?: string;
  trebleLabel?: string;
  bassLabel?: string;
  help?: string;
  replayLabel?: string;
  notes?: { note: string; clef: string }[];
  glyphs?: { name: string; path: string; width: number }[];
};

const geometry = new Set(["x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "strokeWidth", "fontSize", "fontWeight"]);
export function diagramAttributes(tag: string, attrs: Record<string, unknown>) {
  if (!["path", "rect", "circle", "ellipse", "line", "text"].includes(tag)) return null;
  return Object.fromEntries(Object.entries(attrs).filter(([key, value]) => {
    const str = String(value);
    if (geometry.has(key)) return /^[\d.+-]{1,12}$/.test(str) && Number.isFinite(Number(str));
    if (key === "d") return validMusicPath(str);
    if (key === "fill" || key === "stroke") return /^(?:none|currentColor|white|black|#[0-9a-f]{3,8})$/i.test(str);
    if (key === "textAnchor") return /^(start|middle|end)$/.test(str);
    if (key === "transform") return /^(?:(?:translate|rotate|scale)\([\d. ,+-]{1,80}\)\s*){1,5}$/.test(str);
    return false;
  })) as Record<string, string | number>;
}

export const validMusicPath = (value: string) => value.length <= 8000 && /^[\d.,+\-\sMmLlHhVvCcSsQqTtAaZzEe]+$/.test(value);
