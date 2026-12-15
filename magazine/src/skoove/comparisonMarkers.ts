import type { BlockData } from "@blox-cms/sdk";

type Node = { type: string; text?: string; content?: Node[]; marks?: { type: string }[] };

// Keep the imported glyph in the document. Mark only leading comparison symbols.
export function prepareComparisonMarkers(blocks: BlockData[]) {
  function visit(node: Node) {
    if (node.type === "listItem") {
      const first = node.content?.[0]?.content?.[0];
      if (first?.type === "text" && /^[✓✔–−]$/u.test(first.text ?? "") && !first.marks?.length) {
        first.marks = [{ type: "bold" }];
      }
    }
    node.content?.forEach(visit);
  }
  for (const block of blocks) {
    if (block.type !== "TWO_COLUMN" || !block.content.editorialColumns) continue;
    for (const column of block.content.columns ?? []) {
      for (const child of column.blocks ?? []) {
        if (child.type === "TEXT" && child.content.nodes) visit(child.content.nodes);
      }
    }
  }
}
