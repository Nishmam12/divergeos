"use client";

// Pointer handling for carrying a card. It reports where the card was let go; drag.ts decides what that does.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { DropTarget } from "./drag";

export interface Held {
  id: string;
  /** How far the card has been carried, page scroll included. */
  dx: number;
  dy: number;
  target: DropTarget | null;
}

const START = 6; // px before a press becomes a drag
const EDGE = 80; // px from an edge where the page scrolls
const STEP = 12; // px scrolled per frame

/** What is under the pointer, ignoring the held card itself. */
function targetAt(x: number, y: number, heldId: string): DropTarget | null {
  const own = `[data-card="${CSS.escape(heldId)}"]`;
  const top = document.elementsFromPoint(x, y).find((el) => !el.closest(own));
  if (!top) return null;
  const card = top.closest<HTMLElement>("[data-card]");
  if (card) return { kind: "card", ideaId: card.dataset.card! };
  if (top.closest('[data-drop="tray"]')) return { kind: "tray" };
  const column = top.closest<HTMLElement>("[data-column]");
  return column ? { kind: "column", clusterId: column.dataset.column || undefined } : null;
}

export function useCardDrag(onDrop: (ideaId: string, target: DropTarget) => void) {
  const [held, setHeld] = useState<Held | null>(null);
  // The listeners outlive renders, so they call whatever the latest render passed.
  const drop = useRef(onDrop);
  const end = useRef<(() => void) | null>(null);
  useEffect(() => { drop.current = onDrop; });
  useEffect(() => () => end.current?.(), []);

  function start(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (end.current || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault(); // no text selection
    const pointerId = event.pointerId;
    const from = { x: event.clientX, y: event.clientY, scrollX: window.scrollX, scrollY: window.scrollY };
    const at = { x: from.x, y: from.y };
    let moved = false;
    let frame = 0;

    const follow = () =>
      setHeld({
        id,
        dx: at.x - from.x + window.scrollX - from.scrollX,
        dy: at.y - from.y + window.scrollY - from.scrollY,
        target: targetAt(at.x, at.y, id),
      });

    const edgeScroll = () => {
      // The set-aside bar is docked at the bottom: the lower scroll zone sits above it, and resting on it does not scroll.
      const barTop = document.querySelector("[data-drop-bar]")?.getBoundingClientRect().top ?? window.innerHeight;
      const step = at.y < EDGE ? -STEP : at.y > barTop - EDGE && at.y < barTop ? STEP : 0;
      if (step) {
        const before = window.scrollY;
        window.scrollBy({ top: step, behavior: "instant" });
        if (window.scrollY !== before) follow();
      }
      frame = requestAnimationFrame(edgeScroll);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      at.x = e.clientX;
      at.y = e.clientY;
      if (!moved) {
        if (Math.hypot(at.x - from.x, at.y - from.y) < START) return;
        moved = true;
        document.body.style.userSelect = "none";
        frame = requestAnimationFrame(edgeScroll);
      }
      follow();
    };
    const finish = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", finish);
      cancelAnimationFrame(frame);
      document.body.style.userSelect = "";
      end.current = null;
      setHeld(null);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const target = moved ? targetAt(e.clientX, e.clientY, id) : null;
      finish();
      if (target) drop.current(id, target);
    };
    const cancel = (e: PointerEvent) => {
      if (e.pointerId === pointerId) finish();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    // Switching windows mid-drag can swallow the pointerup; drop the card rather than leave it held.
    window.addEventListener("blur", finish);
    end.current = finish;
  }

  return { held, start };
}
