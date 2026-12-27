<script lang="ts">
  /** A place with its flag, date, time and day. */
  import { localDate } from "@rphki/datetime-utils";
  import { asset } from "$app/paths";
  import { formatDate, formatOffset, formatTime } from "./format.ts";
  import type { Place } from "./places.ts";
  import type { Planner } from "./planner.svelte.ts";
  import SunBar from "./SunBar.svelte";

  let { place, planner }: { place: Place; planner: Planner } = $props();

  const at = $derived(planner.at);
  const end = $derived(planner.end);
  /** Appointments last less than a day, so they end on the same day or the next one. */
  const nextDay = $derived(end !== null && localDate(end, place.timeZone) !== localDate(at, place.timeZone));
</script>

<div class="row">
  <p>
    <svg aria-hidden="true"><use href="{asset('flags.svg')}#{place.country}" /></svg>
    <strong>{place.name}</strong>
    <span class="date">{formatDate(at, place.timeZone)}</span>
    <time datetime={new Date(at).toISOString()}
      >{formatTime(at, place.timeZone)}{#if end !== null}–{formatTime(end, place.timeZone)}{#if nextDay}&nbsp;(+1){/if}{/if}</time
    >
    <span class="offset">U{formatOffset(at, place.timeZone)}</span>
  </p>
  <SunBar {place} day={planner.day} {at} />
</div>

<style>
  .row {
    padding: 8px 12px 10px;
  }
  /* Above the marks that run across all bars. */
  p {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 0 0 7px;
    white-space: nowrap;
    pointer-events: none;
  }
  svg {
    flex: none;
    align-self: center;
    width: 18px;
    height: 12px;
    border-radius: 2px;
  }
  strong {
    flex: 1;
    overflow: hidden;
    font-weight: 600;
    text-overflow: ellipsis;
  }
  .date,
  .offset {
    color: var(--muted);
    font-size: 13px;
  }
  time {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
</style>
