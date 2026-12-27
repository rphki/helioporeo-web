<script lang="ts" module>
  import { t } from "./i18n/index.ts";
  import { tip, type Tip } from "./tips.svelte.ts";

  export const durationTip = (): Tip => ({ id: "duration", title: t("plan.duration"), text: t("tip.duration"), keys: ["+", "−"] });
</script>

<script lang="ts">
  /** Slider for the length of the appointment. */
  import { formatHours } from "./format.ts";
  import { HOURS_STEP, MAX_HOURS, MIN_HOURS, type Planner } from "./planner.svelte.ts";

  let { id, planner }: { id: string; planner: Planner } = $props();

  const ticks = Array.from({ length: MAX_HOURS - MIN_HOURS + 1 }, (_, i) => MIN_HOURS + i);
</script>

<input
  {id}
  type="range"
  min={MIN_HOURS}
  max={MAX_HOURS}
  step={HOURS_STEP}
  value={planner.hours}
  aria-valuetext={formatHours(planner.hours)}
  {@attach tip(durationTip())}
  oninput={(e) => (planner.hours = e.currentTarget.valueAsNumber)}
/>
<div aria-hidden="true">
  {#each ticks as tick (tick)}<span>{tick}</span>{/each}
</div>

<style>
  input {
    display: block;
    width: 100%;
    height: 32px;
    margin: 0;
    accent-color: #ff0000;
    outline-offset: -4px;
  }
  /* The middle of each number is below the position of the thumb, which is 16 px wide. */
  div {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--muted);
  }
  span {
    width: 16px;
    text-align: center;
  }
</style>
