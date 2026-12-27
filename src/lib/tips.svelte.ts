/** Tooltips: which one is open, and whether the user still wants the hint at the bars. */
import type { Attachment } from "svelte/attachments";
import { load, save } from "./storage.ts";

export type Tip = {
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

class Tips {
  current = $state.raw<{ anchor: Element; tip: Tip; x?: number } | null>(null);
  #understood = $state(load("barHint") === "understood");
  #timer: ReturnType<typeof setTimeout> | undefined;
  #closedAt = -Infinity;
  /** Focus only opens a tooltip after the Tab key. A closed dialog gives the focus back as well. */
  tabbing = false;

  /** The hint at the bars does not come back on this device. */
  get understood() {
    return this.#understood;
  }
  set understood(value: boolean) {
    this.#understood = value;
    save("barHint", value ? "understood" : "");
  }

  open(anchor: Element, tip: Tip, x?: number) {
    clearTimeout(this.#timer);
    const warm = this.current !== null || performance.now() - this.#closedAt < WARM_MS;
    this.#timer = setTimeout(() => (this.current = { anchor, tip, x }), warm ? 0 : DELAY_MS);
  }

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
    element.addEventListener("focus", focus);
    const closing = ["pointerleave", "pointerdown", "blur", "click"];
    for (const type of closing) element.addEventListener(type, tips.close);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("focus", focus);
      for (const type of closing) element.removeEventListener(type, tips.close);
      if (tips.current?.anchor === element) tips.close();
    };
  };
}
