<script lang="ts">
  /**
   * The home place and the groups below it. Exactly one group is open. The phone hours that home
   * and the open group have in common are marked across all bars.
   */
  import { commonIntervals, dayWindow, localDate } from "@rphki/datetime-utils";
  import { phoneHours } from "./hours.ts";
  import PlaceRow from "./PlaceRow.svelte";
  import type { Group, Place } from "./places.ts";
  import { load, save } from "./storage.ts";

  let { home, groups, now }: { home: Place; groups: Group[]; now: number } = $props();

  let openId = $state(load("open-group"));
  const open = $derived(Math.max(0, groups.findIndex((g) => g.id === openId)));

  // A string only changes at midnight, so the bars are not calculated anew every minute.
  const today = $derived(localDate(now, home.timeZone));
  const day = $derived(dayWindow(today, home.timeZone));
  const common = $derived(
    commonIntervals([home, ...(groups[open]?.places ?? [])].map((place) => phoneHours(day, place.timeZone))),
  );
  const percent = (at: number) => ((at - day.start) / (day.end - day.start)) * 100;

  function show(id: string) {
    openId = id;
    save("open-group", id);
  }
</script>

<div class="board">
  <div class="home"><PlaceRow place={home} {day} {now} /></div>
  {#each groups as group, i (group.id)}
    <section style:grid-row={i + 2}>
      <h2>
        <button aria-expanded={i === open} onclick={() => show(group.id)}>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" /></svg>
          {group.name}
        </button>
      </h2>
      {#if i === open}
        {#each group.places as place (place)}<PlaceRow {place} {day} {now} />{/each}
      {/if}
    </section>
  {/each}
  <!-- From the home place to the end of the open group. -->
  <div class="marks" style:grid-row="1 / {open + 3}">
    {#each common as { start, end } (start)}
      <div class="common" style="left: {percent(start)}%; right: {100 - percent(end)}%"></div>
    {/each}
  </div>
</div>

<style>
  .board {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    row-gap: 10px;
  }
  .board > * {
    grid-column: 1;
  }
  .home {
    grid-row: 1;
  }
  section {
    border-radius: 10px;
    background: var(--panel);
  }
  h2 {
    margin: 0;
    font-size: inherit;
    font-weight: normal;
  }
  h2 button {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 44px;
    padding: 4px 12px;
    background: none;
    text-align: left;
  }
  h2 svg {
    flex: none;
    width: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    transform: rotate(-90deg);
  }
  [aria-expanded="true"] svg {
    transform: none;
  }
  /* As wide as the bars, which have the same padding. The first bar begins below its text. */
  .marks {
    position: relative;
    z-index: 1;
    margin: 28px 12px 0;
    pointer-events: none;
  }
  .common {
    position: absolute;
    inset-block: 0;
    background: var(--common);
  }
</style>
