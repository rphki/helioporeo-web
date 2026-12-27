<script lang="ts">
  /** A place with its flag, date, time and day. */
  import type { Interval } from "@rphki/datetime-utils";
  import { asset } from "$app/paths";
  import { formatDate, formatOffset, formatTime } from "./format.ts";
  import type { Place } from "./places.ts";
  import SunBar from "./SunBar.svelte";

  let { place, day, now }: { place: Place; day: Interval; now: number } = $props();
</script>

<div class="row">
  <p>
    <svg aria-hidden="true"><use href="{asset('flags.svg')}#{place.country}" /></svg>
    <strong>{place.name}</strong>
    <span class="date">{formatDate(now, place.timeZone)}</span>
    <time datetime={new Date(now).toISOString()}>{formatTime(now, place.timeZone)}</time>
    <span class="offset">U{formatOffset(now, place.timeZone)}</span>
  </p>
  <SunBar {place} {day} {now} />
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
