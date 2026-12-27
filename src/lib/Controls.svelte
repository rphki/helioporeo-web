<script lang="ts">
  /**
   * Buttons for days and months, and the length of the appointment. On small screens the slider
   * opens above the buttons, on large ones it is always there.
   */
  import { onDestroy } from "svelte";
  import { formatHours } from "./format.ts";
  import { t, type MessageKey } from "./i18n/index.ts";
  import { HOURS_STEP, MAX_HOURS, MIN_HOURS, type Planner } from "./planner.svelte.ts";

  let { planner }: { planner: Planner } = $props();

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

  const ticks = Array.from({ length: MAX_HOURS - MIN_HOURS + 1 }, (_, i) => MIN_HOURS + i);
</script>

{#snippet button(label: MessageKey, keys: string, path: string, step: () => void, interval?: number)}
  <button
    aria-label={t(label)}
    title="{t(label)} ({keys})"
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

<div class="controls">
  <div class="buttons">
    {@render button("nav.previousMonth", "Page ↑", "M10 4v12L2 10zM18 4v12l-8-6z", () => planner.moveMonths(-1), 300)}
    {@render button("nav.previousDay", "Shift ←", "M15 3v14L4 10z", () => planner.moveDays(-1), 120)}
    {@render button(
      "nav.now",
      "Esc",
      "M10 1.9a8.1 8.1 0 1 0 0 16.2 8.1 8.1 0 0 0 0-16.2zm0 1.7a6.4 6.4 0 1 1 0 12.8 6.4 6.4 0 0 1 0-12.8zM10 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
      () => planner.reset(),
    )}
    {@render button("nav.nextDay", "Shift →", "M5 3v14l11-7z", () => planner.moveDays(1), 120)}
    {@render button("nav.nextMonth", "Page ↓", "M10 4v12l8-6zM2 4v12l8-6z", () => planner.moveMonths(1), 300)}
    <button class="open" popovertarget="duration">
      <span>{t("plan.duration")}</span>
      <strong>{formatHours(planner.hours)}</strong>
    </button>
  </div>
  <!-- A popover closes by itself with Esc or a tap beside it. -->
  <div class="duration" id="duration" popover="auto">
    <label for="hours">{t("plan.duration")}</label>
    <div class="slider">
      <input
        id="hours"
        type="range"
        min={MIN_HOURS}
        max={MAX_HOURS}
        step={HOURS_STEP}
        value={planner.hours}
        aria-valuetext={formatHours(planner.hours)}
        title="{t('plan.duration')} (+ −)"
        oninput={(e) => (planner.hours = e.currentTarget.valueAsNumber)}
      />
      <div class="ticks" aria-hidden="true">
        {#each ticks as tick (tick)}<span>{tick}</span>{/each}
      </div>
    </div>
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
  svg {
    width: 20px;
    fill: currentColor;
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
  input {
    display: block;
    width: 100%;
    height: 32px;
    margin: 0;
    accent-color: #ff0000;
    outline-offset: -4px;
  }
  /* The middle of each number is below the position of the thumb, which is 16 px wide. */
  .ticks {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--muted);
  }
  .ticks span {
    width: 16px;
    text-align: center;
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
