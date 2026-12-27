<script lang="ts">
  /** A modal dialog. Esc or a click beside it closes it. */
  import { onMount, type Snippet } from "svelte";
  import type { ClassValue } from "svelte/elements";
  import TipCard from "./TipCard.svelte";
  import { tips } from "./tips.svelte.ts";

  let {
    label,
    onclose,
    children,
    class: className,
    dialog = $bindable(),
  }: { label: string; onclose: () => void; children: Snippet; class?: ClassValue; dialog?: HTMLDialogElement } = $props();

  let element: HTMLDialogElement;
  let pressedBeside = false;

  /** The backdrop belongs to the dialog, so only the position tells the two apart. */
  function beside(e: MouseEvent) {
    const box = element.getBoundingClientRect();
    return e.target === element && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom);
  }

  onMount(() => {
    dialog = element;
    element.showModal();
    // Otherwise the first button has the focus. A field asks for it with the attribute "autofocus".
    if (!element.querySelector("[autofocus]")) element.focus();
    // Closing on press would send the click of a touch screen to the view below. Added here because
    // Safari on iOS needs the listener on the element itself, where Svelte does not put it.
    element.addEventListener("pointerdown", (e) => (pressedBeside = beside(e)));
    element.addEventListener("click", (e) => {
      if (pressedBeside && beside(e)) element.close();
    });
  });
</script>

<dialog bind:this={element} tabindex="-1" class={className} aria-label={label} {onclose}>
  {@render children()}
  <!-- Outside of the open dialog, the checkbox of a tooltip could not be clicked. -->
  {#key tips.current}
    {#if tips.current && tips.current.anchor.closest("dialog") === dialog}<TipCard {...tips.current} />{/if}
  {/key}
</dialog>

<style>
  dialog {
    box-sizing: border-box;
    width: min(440px, calc(100vw - 32px));
    max-width: none;
    max-height: calc(100dvh - 48px);
    padding: 20px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--panel);
    color: var(--text);
    overflow: hidden auto;
    outline: none;
  }
  dialog::backdrop {
    background: rgba(0, 0, 0, 0.5);
  }
  dialog :global(h2) {
    margin: 0 0 16px;
    font-size: 19px;
    font-weight: 650;
    line-height: 1.3;
  }
  dialog :global(h3) {
    margin: 20px 0 8px;
    font-size: inherit;
    font-weight: 600;
  }
  /* The row of buttons at the end. */
  dialog :global(footer) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 20px;
  }
  dialog :global(footer button) {
    min-height: 44px;
  }
</style>
