"use client";

import { useEffect, useRef, useState } from "react";
import { ResponsiveImage } from "@blox-cms/sdk/image";

type PopupKind = "mobile" | "desktop";
type PopupFlow = "sheet_bar" | "sheet_dismiss" | "bar" | "pill_popup_icon";
type PopupView = "dialog" | "bar" | "pill" | "icon" | "dismissed";
type Frequency = "session" | "day" | "week" | "browser";

export type PopupContent = {
  enabled?: boolean;
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  buttonLabel?: string;
  buttonHref?: string;
  dismissLabel?: string;
  style?: "light" | "dark";
  barTitle?: string;
  barLabel?: string;
  barDismissLabel?: string;
  barHref?: string;
  devices?: "phones" | "phones_tablets";
  progress?: string;
  flow?: PopupFlow;
  trigger?: "exit" | "idle" | "either";
  idleSeconds?: number;
  frequency?: Frequency;
};

const day = 86400_000;
const views = new Set(["dialog", "bar", "pill", "icon", "dismissed"]);
const activityEvents = ["pointermove", "pointerdown", "keydown", "scroll"] as const;

function afterDialog(mobile: boolean, flow: PopupFlow): PopupView {
  if (!mobile || flow === "sheet_dismiss") return "dismissed";
  return flow === "pill_popup_icon" ? "icon" : "bar";
}

function safeDestination(value: string | undefined) {
  if (!value) return "";
  const destination = value.trim();
  if (/^\/(?![\/\\])/.test(destination) && !destination.includes("\\")) return destination;
  try {
    const url = new URL(destination);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

function popupMemory(key: string, frequency: Frequency) {
  type Stored = { view: PopupView; until: number | null };
  let memory: Stored | undefined;
  return {
    read(): PopupView | null {
      try {
        const storage = frequency === "session" ? window.sessionStorage : window.localStorage;
        const saved = JSON.parse(storage.getItem(key) || "null") as Stored | null;
        if (saved && views.has(saved.view)) memory = saved;
      } catch {
        // The current page still tracks dismissal when browser storage is blocked.
      }
      return memory && (memory.until === null || memory.until > Date.now()) ? memory.view : null;
    },
    write(view: PopupView) {
      const duration = frequency === "week" ? 7 * day : frequency === "day" ? day : 0;
      const currentExpiry = memory?.until ?? 0;
      const now = Date.now();
      const until = duration ? (currentExpiry > now ? currentExpiry : now + duration) : null;
      memory = { view, until };
      try {
        const storage = frequency === "session" ? window.sessionStorage : window.localStorage;
        storage.setItem(key, JSON.stringify(memory));
      } catch {
        // A blocked write does not affect the current page.
      }
    },
  };
}

const buttonClass = "inline-flex min-h-11 items-center justify-center rounded-full bg-[#e27b4b] px-4 py-2 text-center text-sm font-bold text-[#103133] no-underline hover:bg-[#ef986b] focus-visible:outline-2 focus-visible:outline-offset-2";

function PopupCard({ content, destination, dismiss, activate, preview }: {
  content: PopupContent; destination: string; dismiss?: () => void; activate?: () => void; preview?: boolean;
}) {
  return <div className={`relative overflow-hidden rounded-[inherit] ${content.style === "dark" ? "bg-[#0b1e1f] text-white" : "bg-white text-[#103133]"}`}>
    {content.image && <ResponsiveImage data-cms-field="image" src={content.image} alt={content.imageAlt ?? ""} width={640} height={360} sizes="(max-width: 640px) 100vw, 576px" className="block aspect-video max-h-56 w-full object-cover" loading={preview ? "lazy" : "eager"} />}
    <div className="grid gap-3 p-6 text-left sm:p-8">
      {content.title && <h2 data-cms-field="title" className="!m-0 text-[1.65rem] font-black leading-tight !text-inherit">{content.title}</h2>}
      {content.description && <p data-cms-field="description" className="!m-0 whitespace-pre-line text-sm leading-relaxed !text-inherit">{content.description}</p>}
      <div className="flex flex-wrap items-center gap-3">
        {destination && content.buttonLabel && <a data-cms-field="buttonLabel" className={buttonClass} href={destination} onClick={activate}>{content.buttonLabel}</a>}
        <button data-cms-field="dismissLabel" type="button" className="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-semibold text-inherit underline decoration-from-font underline-offset-2" onClick={dismiss}>{content.dismissLabel || "Close offer"}</button>
      </div>
    </div>
  </div>;
}

function CompactOffer({ content, destination, opensPopup, open, dismiss, activate }: {
  content: PopupContent; destination: string; opensPopup?: boolean; open?: () => void; dismiss?: () => void; activate?: () => void;
}) {
  return <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#00524f] p-3 text-white shadow-xl">
    <p data-cms-field="barTitle" className="!m-0 min-w-0 flex-1 text-sm font-bold !text-white">{content.barTitle || content.title}</p>
    {opensPopup
      ? <button data-cms-field="barLabel" type="button" className={`cursor-pointer ${buttonClass}`} onClick={open}>{content.barLabel || "View offer"}</button>
      : destination && <a data-cms-field="barLabel" className={buttonClass} href={destination} onClick={activate}>{content.barLabel || content.buttonLabel}</a>}
    <button type="button" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-xl text-white hover:bg-white/15 focus-visible:outline-2" aria-label={content.barDismissLabel || "Dismiss offer"} onClick={dismiss}>×</button>
  </div>;
}

export default function CampaignPopup({ content, kind, preview = false }: { content: PopupContent; kind: PopupKind; preview?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const transition = useRef<(view: PopupView) => void>(() => {});
  const [view, setView] = useState<PopupView>("dismissed");
  const mobile = kind === "mobile";
  const flow = content.flow ?? "sheet_bar";
  const buttonHref = safeDestination(content.buttonHref);
  const barHref = safeDestination(content.barHref) || buttonHref;
  const enabled = content.enabled !== false && Boolean(content.title?.trim() && content.buttonLabel?.trim() && buttonHref);
  const mediaQuery = mobile
    ? content.devices === "phones_tablets" ? "(max-width: 1023px)" : "(max-width: 767px)"
    : "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

  useEffect(() => {
    const element = root.current;
    if (preview || !element || !enabled) return;
    const media = window.matchMedia(mediaQuery);
    const scrollRegion = document.querySelector<HTMLElement>("[data-article-body], .template-page");
    const section = element.closest<HTMLElement>("[data-blockforge-block-id]");
    const frequency = content.frequency ?? (mobile ? "session" : "browser");
    const key = `skoove:popup:${kind}:${section?.dataset.blockforgeBlockId || window.location.pathname}:${frequency}`;
    const memory = popupMemory(key, frequency);
    const threshold = Math.min(100, Math.max(1, Number(content.progress) || 30)) / 100;
    const idleDelay = Math.min(120, Math.max(5, Number(content.idleSeconds) || 20)) * 1000;
    const trigger = content.trigger ?? "either";
    const restoredView = () => {
      const saved = memory.read();
      return saved === "dialog" ? afterDialog(mobile, flow) : saved;
    };
    let active = restoredView();
    let timer: number | undefined;
    let frame: number | undefined;
    const firstEligible = () => document.querySelector(`[data-skoove-popup="${kind}"][data-popup-enabled="true"]`) === element;
    const render = () => setView(media.matches && firstEligible() ? active ?? "dismissed" : "dismissed");
    const dialogAvailable = () => !document.hidden
      && !Array.from(document.querySelectorAll("dialog[open], [role='dialog'][aria-modal='true']")).some((node) => node.getClientRects().length > 0);
    const move = (next: PopupView) => {
      if (next === "dialog" && !dialogAvailable()) return;
      active = next;
      memory.write(next === "dialog" && !mobile ? "dismissed" : next);
      if (next === "dismissed" || !mobile) window.clearTimeout(timer);
      render();
    };
    transition.current = move;

    const checkMobile = () => {
      frame = undefined;
      active ??= restoredView();
      if (media.matches && !active && firstEligible() && dialogAvailable()) {
        const top = scrollRegion ? scrollRegion.getBoundingClientRect().top + window.scrollY : 0;
        const height = scrollRegion?.scrollHeight ?? document.documentElement.scrollHeight;
        const distance = Math.max(1, height - window.innerHeight);
        if (window.scrollY > top && (window.scrollY - top) / distance >= threshold) {
          move(flow === "bar" ? "bar" : flow === "pill_popup_icon" ? "pill" : "dialog");
        }
      }
      render();
    };
    const scheduleMobile = () => {
      if (frame === undefined) frame = requestAnimationFrame(checkMobile);
    };
    const showDesktop = () => {
      active ??= restoredView();
      if (media.matches && !active && firstEligible()) move("dialog");
    };
    const resetIdle = () => {
      window.clearTimeout(timer);
      if (media.matches && !active && trigger !== "exit") timer = window.setTimeout(showDesktop, idleDelay);
    };
    const onExit = (event: MouseEvent) => {
      if (!event.relatedTarget && event.clientY <= 0) showDesktop();
    };
    const viewportChanged = () => {
      if (!media.matches && active === "dialog") move(afterDialog(mobile, flow));
      if (mobile) scheduleMobile();
      else { render(); resetIdle(); }
    };
    const syncMemory = (event: StorageEvent) => {
      if (event.key !== key) return;
      active = restoredView();
      render();
    };
    media.addEventListener("change", viewportChanged);
    window.addEventListener("storage", syncMemory);
    if (mobile) {
      window.addEventListener("scroll", scheduleMobile, { passive: true });
      window.addEventListener("pageshow", scheduleMobile);
      document.addEventListener("close", scheduleMobile, true);
      scheduleMobile();
    } else {
      if (trigger !== "idle") window.addEventListener("mouseout", onExit);
      if (trigger !== "exit") activityEvents.forEach((event) => window.addEventListener(event, resetIdle, { passive: true }));
      resetIdle();
    }
    return () => {
      transition.current = () => {};
      window.clearTimeout(timer);
      if (frame !== undefined) cancelAnimationFrame(frame);
      media.removeEventListener("change", viewportChanged);
      window.removeEventListener("storage", syncMemory);
      if (mobile) {
        window.removeEventListener("scroll", scheduleMobile);
        window.removeEventListener("pageshow", scheduleMobile);
        document.removeEventListener("close", scheduleMobile, true);
      } else {
        if (trigger !== "idle") window.removeEventListener("mouseout", onExit);
        if (trigger !== "exit") activityEvents.forEach((event) => window.removeEventListener(event, resetIdle));
      }
    };
  }, [content.frequency, content.idleSeconds, content.progress, content.trigger, enabled, flow, kind, mediaQuery, mobile, preview]);

  useEffect(() => {
    const modal = dialog.current;
    if (view === "dialog" && modal?.isConnected && !modal.open) modal.showModal();
    return () => { if (modal?.open) modal.close(); };
  }, [view]);

  const move = (next: PopupView) => {
    if (next !== "dialog" && dialog.current?.open) dialog.current.close();
    transition.current(next);
  };
  const dismiss = () => move(afterDialog(mobile, flow));
  const activate = () => move("dismissed");
  const offerName = content.title || (mobile ? "Mobile trial popup" : "Desktop exit popup");

  if (preview) return <section data-skoove-popup-preview={kind} aria-label={offerName} className="mx-auto my-6 grid max-w-xl gap-3 px-4 print:hidden">
    {!enabled && <p className="!m-0 rounded-lg bg-[#f7ecdb] p-3 text-sm text-[#103133]">{content.enabled === false ? "Disabled for visitors." : "Add a headline, button label, and button link to show this popup."}</p>}
    {(!mobile || flow !== "bar") && <div className="overflow-hidden rounded-2xl border border-[#b8d5ca]"><PopupCard content={content} destination={buttonHref} preview /></div>}
    {mobile && flow !== "sheet_dismiss" && <CompactOffer content={content} destination={barHref} opensPopup={flow === "pill_popup_icon"} />}
  </section>;

  return <div ref={root} data-skoove-popup={kind} data-popup-enabled={enabled ? "true" : "false"} className="print:hidden">
    {view === "dialog" && <dialog ref={dialog} aria-label={offerName}
      className={`fixed m-auto max-h-[85dvh] w-full max-w-xl overflow-auto border-0 bg-transparent p-0 text-[#103133] shadow-2xl backdrop:bg-[#0b1e1f]/60 ${mobile ? "inset-x-0 bottom-0 top-auto rounded-t-2xl" : "inset-0 rounded-2xl max-sm:w-[calc(100%-2rem)]"}`}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}>
      <PopupCard content={content} destination={buttonHref} dismiss={dismiss} activate={activate} />
    </dialog>}
    {(view === "bar" || view === "pill") && <div className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-xl">
      <CompactOffer content={content} destination={barHref} opensPopup={view === "pill"} open={() => move("dialog")} dismiss={() => move("dismissed")} activate={activate} />
    </div>}
    {view === "icon" && <button type="button" aria-label={content.barLabel || "Open offer"} className={`fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-40 cursor-pointer shadow-xl ${buttonClass}`} onClick={() => move("dialog")}>{content.barLabel || "View offer"}</button>}
  </div>;
}
