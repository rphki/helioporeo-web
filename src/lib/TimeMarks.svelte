<script lang="ts">
  /** The time shown, across all bars: a needle, and for a planned appointment its length in soft red. */
  import type { Planner } from "./planner.svelte.ts";

  let { planner }: { planner: Planner } = $props();

  const day = $derived(planner.day);
  const percent = (utcMs: number) => ((utcMs - day.start) / (day.end - day.start)) * 100;
  /** The planned time on the bars. Past midnight it goes on at the left. */
  const ranges = $derived.by(() => {
    if (planner.end === null) return [];
    const rest = planner.end - day.end;
    if (rest <= 0) return [{ start: planner.at, end: planner.end }];
    return [
      { start: planner.at, end: day.end },
      { start: day.start, end: day.start + rest },
    ];
  });
</script>

{#if ranges.length}
  {#each ranges as { start, end } (start)}
    <div class="range" style="left: {percent(start)}%; right: {100 - percent(end)}%"></div>
  {/each}
  <div class="end" style:left="{percent(ranges[ranges.length - 1].end)}%"></div>
{/if}
<div class="needle" style:left="{percent(planner.at)}%"></div>

<style>
  div {
    position: absolute;
    inset-block: 0;
  }
  .range {
    background: var(--range);
  }
  .needle,
  .end {
    width: 2px;
    margin-left: -1px;
    background: #ff0000;
  }
  .end {
    width: 1px;
    margin-left: 0;
  }
</style>
