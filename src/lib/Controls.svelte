<script lang="ts">
  /**
   * Buttons for days and months, and the length of the appointment. On small screens the slider
   * opens above the buttons, on large ones it is always there.
   */
  import { onDestroy } from "svelte";
  import DurationSlider, { durationTip } from "./DurationSlider.svelte";
  import { formatHours } from "./format.ts";
  import { ICONS } from "./icons.ts";
  import { t, type MessageKey } from "./i18n/index.ts";
  import type { Planner } from "./planner.svelte.ts";
  import { ALT, tip } from "./tips.svelte.ts";

  let { planner, onshare }: { planner: Planner; onshare: () => void } = $props();

  let timer: ReturnType<typeof setTimeout> | undefined;
  let held = false;

  /** Repeats a step while the button is held. */
  function press(step: () => void, interval: number) {
    release();
    held = false;
    const repeat = () => {
      held = true;
      step();
      timer = setTimeout(repeat, interval);
    };
    timer = setTimeout(repeat, 500);
  }
  function release() {
    clearTimeout(timer);
  }
  onDestroy(release);
</script>

{#snippet button(id: string, label: MessageKey, text: MessageKey, keys: string[], path: string, step: () => void, interval?: number)}
  <button
    aria-label={t(label)}
    {@attach tip({ id, title: t(label), text: t(text), keys })}
    onpointerdown={(e) => interval && e.button === 0 && press(step, interval)}
    onpointerup={release}
    onpointerleave={release}
    onpointercancel={release}
    oncontextmenu={(e) => e.preventDefault()}
    onclick={() => {
      // The click at the end of a long press is not another step.
      if (!held) step();
      held = false;
    }}
  >
    <svg viewBox="0 0 20 20" aria-hidden="true"><path d={path} /></svg>
  </button>
{/snippet}

{#if planner.end !== null}
  <button class="share" {@attach tip({ id: "share", title: t("share.title"), text: t("tip.share") })} onclick={onshare}>
    <svg viewBox="0 0 20 20" aria-hidden="true"><path d={ICONS.share} /></svg>
    {t("share.title")}
  </button>
{/if}
<div class="controls">
  <div class="buttons">
    {@render button("month", "nav.previousMonth", "tip.hold", [`Shift ${ALT} ←`, "Page ↑"], ICONS.previousMonth, () => planner.moveMonths(-1), 300)}
    {@render button("day", "nav.previousDay", "tip.hold", ["Shift ←"], ICONS.previousDay, () => planner.moveDays(-1), 120)}
    {@render button("now", "nav.now", "tip.now", ["Esc"], ICONS.now, () => planner.reset())}
    {@render button("day", "nav.nextDay", "tip.hold", ["Shift →"], ICONS.nextDay, () => planner.moveDays(1), 120)}
    {@render button("month", "nav.nextMonth", "tip.hold", [`Shift ${ALT} →`, "Page ↓"], ICONS.nextMonth, () => planner.moveMonths(1), 300)}
    <button class="open" popovertarget="duration" {@attach tip(durationTip())}>
      <span>{t("plan.duration")}</span>
      <strong>{formatHours(planner.hours)}</strong>
    </button>
  </div>
  <!-- A popover closes by itself with Esc or a tap beside it. -->
  <div class="duration" id="duration" popover="auto">
    <label for="hours">{t("plan.duration")}</label>
    <div class="slider"><DurationSlider id="hours" {planner} /></div>
    <strong>{formatHours(planner.hours)}</strong>
  </div>
</div>

<style>
  .controls,
  .buttons {
    display: flex;
    justify-content: center;
    gap: 6px;
  }
  button {
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border-color: var(--bg);
    border-radius: 12px;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .share {
    flex-direction: row;
    gap: 8px;
    width: auto;
    margin: 0 auto 12px;
    padding: 0 16px;
    border-color: var(--accent);
    background: var(--bg);
  }
  svg {
    width: 20px;
    fill: currentColor;
  }
  .share svg {
    width: 18px;
    fill: var(--accent);
  }
  .open {
    width: auto;
    min-width: 60px;
    padding: 0 6px;
    line-height: 17px;
  }
  .open span {
    font-size: 12px;
  }
  .duration strong {
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 899px) {
    .duration {
      position: fixed;
      inset: auto 16px calc(80px + env(safe-area-inset-bottom));
      grid-template-columns: 1fr auto;
      gap: 4px;
      box-sizing: border-box;
      width: auto;
      max-width: 420px;
      margin: 0 auto;
      padding: 12px 16px;
      border: 1px solid var(--border);
      border-radius: 12px;
      color: var(--text);
      background: var(--panel);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    }
    .duration:popover-open {
      display: grid;
    }
    .slider {
      grid-row: 2;
      grid-column: 1 / 3;
    }
  }
  @media (min-width: 900px) {
    .controls {
      gap: 40px;
    }
    .open {
      display: none;
    }
    .duration {
      position: static;
      display: flex;
      align-items: center;
      gap: 16px;
      width: 420px;
      margin: 0;
      padding: 0;
      overflow: visible;
      border: 0;
      color: inherit;
      background: none;
    }
    .slider {
      flex: 1;
    }
    .duration strong {
      min-width: 48px;
    }
  }
</style>
