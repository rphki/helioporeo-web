<script lang="ts">
  /** The box of a tooltip, above or below its element. It lies on top of everything, also of dialogs. */
  import { onMount } from "svelte";
  import { t } from "./i18n/index.ts";
  import { tips, type Tip } from "./tips.svelte.ts";

  let { anchor, tip, x }: {
    anchor: Element;
    tip: Tip;
    /** Where to center the box, otherwise at the middle of the element */
    x?: number;
  } = $props();

  const GAP = 8;
  let card: HTMLElement;

  onMount(() => {
    card.showPopover();
    const box = anchor.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = card;
    const left = (x ?? (box.left + box.right) / 2) - width / 2;
    card.style.left = `${Math.max(GAP, Math.min(left, document.documentElement.clientWidth - width - GAP))}px`;
    const below = box.top + box.bottom < innerHeight;
    card.style.top = `${below ? box.bottom + GAP : box.top - height - GAP}px`;
  });
</script>

<!-- Manual: the popover "auto" would close the slider for the duration. -->
<div class="tip" popover="manual" bind:this={card} role="note" onpointerenter={tips.keep} onpointerleave={tips.leave}>
  <p class="title">
    <strong>{tip.title}</strong>
    {#if tip.keys}
      <span class="keys">
        {#each tip.keys as keys, i (keys)}
          {#if i > 0}<span class="or">/</span>{/if}
          {#each keys.split(" ") as key (key)}<kbd>{key}</kbd>{/each}
        {/each}
      </span>
    {/if}
  </p>
  {#if tip.text}<p>{tip.text}</p>{/if}
  <!-- Pressing the checkbox leaves the focus where it is. -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <label onmousedown={(e) => e.preventDefault()}>
    <input type="checkbox" onchange={() => tips.understand(tip.id)} />{t("tip.understood")}
  </label>
</div>

<style>
  .tip {
    position: fixed;
    inset: 0 auto auto 0;
    box-sizing: border-box;
    width: max-content;
    max-width: min(300px, calc(100vw - 16px));
    margin: 0;
    padding: 9px 12px 10px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--tip);
    color: var(--text);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
    font-size: 13px;
    line-height: 1.4;
    animation: appear 0.12s ease-out;
  }
  label {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 4px -12px -10px;
    padding: 6px 12px 10px;
    cursor: pointer;
  }
  input {
    width: 15px;
    height: 15px;
    margin: 0;
    accent-color: var(--accent);
  }
  @keyframes appear {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tip {
      animation: none;
    }
  }
  p {
    margin: 2px 0 0;
    color: var(--muted);
  }
  .title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 14px;
    margin: 0;
    color: var(--text);
  }
  strong {
    font-weight: 600;
  }
  .keys {
    display: flex;
    flex: none;
    align-items: center;
    gap: 3px;
  }
  .or {
    margin: 0 2px;
    color: var(--muted);
  }
  kbd {
    box-sizing: border-box;
    min-width: 20px;
    padding: 0 5px;
    border: 1px solid var(--border);
    border-radius: 5px;
    background: var(--bg);
    font: inherit;
    font-size: 12px;
    line-height: 18px;
    text-align: center;
    white-space: nowrap;
  }
</style>
