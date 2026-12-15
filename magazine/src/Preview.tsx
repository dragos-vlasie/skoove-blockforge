"use client";
import { useEffect } from "react";
import { type ParentToPreviewMessage, isPreviewMessage, previewMessageType } from "@blox-cms/preview/protocol";
import { restoreImportedFaqs } from "@blox-cms/sdk/react";
import { LivePreviewClient } from "@blox-cms/sdk/preview";
import { prepareComparisonMarkers } from "./skoove/comparisonMarkers";
import * as extensions from "./blox-extensions";

export function Preview({ parentOrigin, examples }: {
  parentOrigin: string;
  examples?: Record<string, Record<string, unknown>>;
}) {
  useEffect(() => {
    // The preview receives a structured clone. Never put demo copy into the editor draft.
    function preparePreview(event: MessageEvent<ParentToPreviewMessage>) {
      if (event.source !== window.parent || event.origin !== parentOrigin || !isPreviewMessage(event.data)) return;
      const message = event.data;
      const subject = message.type === previewMessageType.render ? message.route?.subject
        : message.type === previewMessageType.updateSubject ? message.subject : null;
      if (!Array.isArray(subject?.blocks)) return;
      restoreImportedFaqs(subject.blocks);
      prepareComparisonMarkers(subject.blocks);
      const block = subject.blocks[0];
      const example = block && examples?.[block.type];
      if (example && !block.content.title) {
        const supplied = Object.entries(block.content).filter(([, value]) => value != null && value !== "");
        block.content = { ...example, ...Object.fromEntries(supplied), mobileHidden: false, desktopOnly: false };
      }
    }
    window.addEventListener("message", preparePreview, true);
    return () => window.removeEventListener("message", preparePreview, true);
  }, [parentOrigin, examples]);
  const documentTypes = Reflect.get(extensions, "documentTypes");
  return <LivePreviewClient parentOrigin={parentOrigin} sectionOnly={Boolean(examples)} extensionViews={extensions.extensionViews}
    {...(Array.isArray(documentTypes) ? { documentTypes } : {})} />;
}
