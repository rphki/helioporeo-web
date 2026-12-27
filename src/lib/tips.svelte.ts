/** Tooltips: which one is open, and which ones the user still wants. */
import type { Attachment } from "svelte/attachments";
import { load, save } from "./storage.ts";

export type Tip = {
  /** Buttons with the same explanation share it, so one "Got it" is enough for all of them. */
  id: string;
  title: string;
  text?: string;
  /** Alternatives. Keys that are pressed together are separated by a space, as in "Shift ←". */
  keys?: string[];
};

/** What the Alt key is called on this device. */
export const ALT = /Mac|iP/.test(navigator.platform) ? "Option" : "Alt";

const DELAY_MS = 500;
/** Wider elements have the tooltip at the mouse instead of the middle. */
const WIDE_PX = 300;
/** So soon after another tooltip, the next one opens at once. */
const WARM_MS = 400;
/** Time to reach the checkbox in the tooltip after leaving its element. */
const LEAVE_MS = 300;

class Tips {
  current = $state.raw<{ anchor: Element; tip: Tip; x?: number } | null>(null);
  #off = $state(load("tips") === "off");
  #understood = $state.raw(load("tips.understood")?.split(",").filter(Boolean) ?? []);
  #timer: ReturnType<typeof setTimeout> | undefined;
  #closedAt = -Infinity;
  /** Focus only opens a tooltip after the Tab key. A closed dialog gives the focus back as well. */
  tabbing = false;

  get off() {
    return this.#off;
  }
  set off(value: boolean) {
    this.#off = value;
    save("tips", value ? "off" : "");
    if (value) this.close();
    else this.showAll();
  }

  /** Some tooltips do not come back on this device. */
  get someUnderstood() {
    return this.#understood.length > 0;
  }

  understand(id: string) {
    this.#remember([...this.#understood, id]);
    this.close();
  }

  showAll() {
    this.#remember([]);
  }

  #remember(ids: string[]) {
    this.#understood = ids;
    save("tips.understood", ids.join(","));
  }

  open(anchor: Element, tip: Tip, x?: number, delay = DELAY_MS) {
    if (this.#off || this.#understood.includes(tip.id)) return;
    clearTimeout(this.#timer);
    if (this.current?.anchor === anchor) return;
    const warm = this.current !== null || performance.now() - this.#closedAt < WARM_MS;
    this.#timer = setTimeout(() => (this.current = { anchor, tip, x }), warm ? 0 : delay);
  }

  /** The mouse is in the tooltip. */
  keep = () => clearTimeout(this.#timer);

  leave = () => {
    clearTimeout(this.#timer);
    if (this.current) this.#timer = setTimeout(this.close, LEAVE_MS);
  };

  close = () => {
    clearTimeout(this.#timer);
    if (this.current) this.#closedAt = performance.now();
    this.current = null;
  };
}

export const tips = new Tips();

/** Gives an element a tooltip, for the mouse and the keyboard. Touch screens have none. */
export function tip(content: Tip): Attachment<HTMLElement> {
  return (element) => {
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && !e.buttons) tips.open(element, content, element.offsetWidth > WIDE_PX ? e.clientX : undefined);
    };
    const focus = () => {
      if (tips.tabbing) tips.open(element, content);
    };
    const description = [content.text, content.keys?.join(", ")].filter(Boolean).join(" ");
    if (description) element.setAttribute("aria-description", description);
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", tips.leave);
    element.addEventListener("focus", focus);
    const closing = ["pointerdown", "blur", "click"];
    for (const type of closing) element.addEventListener(type, tips.close);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", tips.leave);
      element.removeEventListener("focus", focus);
      for (const type of closing) element.removeEventListener(type, tips.close);
      if (tips.current?.anchor === element) tips.close();
    };
  };
}
