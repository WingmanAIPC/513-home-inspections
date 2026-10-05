"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";

// Drag and drop for the Leads board and the Schedule. It is built on pointer
// events so one implementation covers a mouse, a pen and a finger:
//   mouse or pen – the drag starts once the pointer has moved a few pixels
//   finger       – press and hold, so an ordinary swipe still scrolls the page
// A drop target is any element carrying a `data-drop="<zone>"` attribute.

export type Drop<T> = { id: string; data: T; from: string; to: string };

type Active<T> = { id: string; data: T; from: string; width: number };

const MOVE = 6; // pixels a mouse must travel before a press becomes a drag
const HOLD = 280; // milliseconds a finger must rest before it picks the card up
const SLOP = 10; // pixels a finger may wander during that hold
const EDGE = 72; // distance from the top or bottom of the screen where the page starts to scroll

const zoneAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]")?.dataset.drop ?? null;

export function useDragDrop<T>(onDrop: (drop: Drop<T>) => void) {
  const [active, setActive] = useState<Active<T> | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  /** Where the pointer is, and where on the card it took hold. */
  const pointer = useRef({ x: 0, y: 0, dx: 0, dy: 0 });
  const swallowClick = useRef(false);
  const handler = useRef(onDrop);
  useEffect(() => {
    handler.current = onDrop;
  });

  const moveGhost = useCallback(() => {
    const { x, y, dx, dy } = pointer.current;
    if (ghost.current) ghost.current.style.transform = `translate3d(${x - dx}px, ${y - dy}px, 0) rotate(2deg)`;
  }, []);

  // The ghost mounts just after the drag starts; put it under the pointer before the first paint.
  useLayoutEffect(() => {
    if (active) moveGhost();
  }, [active, moveGhost]);

  const press = useCallback(
    (event: ReactPointerEvent<HTMLElement>, id: string, data: T, from: string) => {
      if (event.button !== 0 || !event.isPrimary) return;
      const el = event.currentTarget;
      const pointerId = event.pointerId;
      const touch = event.pointerType === "touch";
      const start = { x: event.clientX, y: event.clientY };
      let last = start;
      let dragging = false;

      const lift = () => {
        const rect = el.getBoundingClientRect();
        dragging = true;
        pointer.current = { x: last.x, y: last.y, dx: start.x - rect.left, dy: start.y - rect.top };
        document.body.style.userSelect = "none";
        document.body.style.cursor = "grabbing";
        setActive({ id, data, from, width: rect.width });
        setOver(zoneAt(last.x, last.y));
        if (touch) navigator.vibrate?.(8);
      };

      const end = () => {
        window.clearTimeout(hold);
        window.clearInterval(scroller);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", end);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("contextmenu", onMenu);
        document.removeEventListener("touchmove", onTouchMove);
        if (!dragging) return;
        dragging = false;
        document.body.style.userSelect = "";
        document.body.style.cursor = "";
        // Letting go fires a click on the card; that click must not also open it.
        swallowClick.current = true;
        window.setTimeout(() => {
          swallowClick.current = false;
        }, 0);
        setActive(null);
        setOver(null);
      };

      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== pointerId) return;
        last = { x: move.clientX, y: move.clientY };
        if (!dragging) {
          const travelled = Math.hypot(last.x - start.x, last.y - start.y);
          if (touch) {
            // A finger that moves before the hold is up is scrolling, not dragging.
            if (travelled > SLOP) end();
            return;
          }
          if (travelled < MOVE) return;
          lift();
        }
        pointer.current.x = last.x;
        pointer.current.y = last.y;
        moveGhost();
        setOver(zoneAt(last.x, last.y));
      };

      const onUp = (up: PointerEvent) => {
        if (up.pointerId !== pointerId) return;
        const to = dragging ? zoneAt(up.clientX, up.clientY) : null;
        end();
        if (to) handler.current({ id, data, from, to });
      };

      const onKey = (key: KeyboardEvent) => {
        if (key.key === "Escape") end();
      };
      // A long press would otherwise open the browser's own menu on a phone.
      const onMenu = (menu: Event) => {
        if (touch) menu.preventDefault();
      };
      // Once a finger is carrying a card, the page must not scroll under it.
      const onTouchMove = (move: TouchEvent) => {
        if (dragging) move.preventDefault();
      };

      const hold = touch ? window.setTimeout(lift, HOLD) : 0;
      // Near the top or bottom edge, scroll the page so a long list can still be reached.
      const scroller = window.setInterval(() => {
        if (!dragging) return;
        const step = last.y < EDGE ? -14 : last.y > window.innerHeight - EDGE ? 14 : 0;
        if (!step) return;
        window.scrollBy({ top: step, behavior: "instant" });
        setOver(zoneAt(last.x, last.y));
      }, 16);

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", end);
      window.addEventListener("keydown", onKey);
      window.addEventListener("contextmenu", onMenu);
      document.addEventListener("touchmove", onTouchMove, { passive: false });
    },
    [moveGhost],
  );

  /** Spread onto anything that can be picked up. `from` is the zone it currently sits in. */
  const draggable = (id: string, data: T, from: string) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => press(event, id, data, from),
    onClickCapture: (event: MouseEvent) => {
      if (!swallowClick.current) return;
      event.preventDefault();
      event.stopPropagation();
    },
    draggable: false,
  });

  return { active, over, draggable, ghost };
}

/** The copy of the card that follows the pointer. */
export function DragGhost<T>({
  active,
  ghost,
  children,
}: {
  active: Active<T> | null;
  ghost: RefObject<HTMLDivElement | null>;
  children: (data: T) => ReactNode;
}) {
  if (!active) return null;
  return (
    <div
      ref={ghost}
      aria-hidden
      style={{ width: active.width }}
      className="pointer-events-none fixed left-0 top-0 z-[60] drop-shadow-[0_18px_28px_rgb(14_26_43/0.3)]"
    >
      {children(active.data)}
    </div>
  );
}
