"use client";
import { LivePreviewClient } from "@blox-cms/sdk/preview";
import * as extensions from "./blox-extensions";
export function Preview({ parentOrigin }: { parentOrigin: string }) {
  // Released SDK 0.2.2 has neither the generated export nor the new preview prop.
  const documentTypes = Reflect.get(extensions, "documentTypes");
  const props = { parentOrigin, extensionViews: extensions.extensionViews,
    ...(Array.isArray(documentTypes) ? { documentTypes } : {}) };
  return <LivePreviewClient {...props} />;
}
