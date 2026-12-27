<script lang="ts">
  /** A place with its flag, date, time and day. The name opens more about it. */
  import { localDate } from "@rphki/datetime-utils";
  import { asset } from "$app/paths";
  import { formatDate, formatOffset, formatTime } from "./format.ts";
  import { t } from "./i18n/index.ts";
  import PlaceInfo from "./PlaceInfo.svelte";
  import type { Place } from "./places.ts";
  import type { Planner } from "./planner.svelte.ts";
  import SunBar from "./SunBar.svelte";
  import { tip } from "./tips.svelte.ts";

  let { place, planner, onchange }: {
    place: Place;
    planner: Planner;
    /** Only for the home place, which can be another one */
    onchange?: () => void;
  } = $props();

  let info = $state(false);

  const at = $derived(planner.at);
  const end = $derived(planner.end);
  /** Appointments last less than a day, so they end on the same day or the next one. */
  const nextDay = $derived(end !== null && localDate(end, place.timeZone) !== localDate(at, place.timeZone));
</script>

<div class="row">
  <p>
    <svg aria-hidden="true"><use href="{asset('flags.svg')}#{place.country}" /></svg>
    <span class="name">
      <button {@attach tip({ id: "place", title: t("place.info"), text: t("tip.place") })} onclick={() => (info = true)}>{place.name}</button>
      {#if onchange}
        <button class="change" aria-label={t("home.change")} {@attach tip({ id: "home", title: t("home.change"), text: t("tip.home") })} onclick={onchange}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.5l.7-3L11 2.7l2.3 2.3-7.8 7.8z" /></svg>
        </button>
      {/if}
    </span>
    <span class="date">{formatDate(at, place.timeZone)}</span>
    <time datetime={new Date(at).toISOString()}
      >{formatTime(at, place.timeZone)}{#if end !== null}–{formatTime(end, place.timeZone)}{#if nextDay}&nbsp;(+1){/if}{/if}</time
    >
    <span class="offset">U{formatOffset(at, place.timeZone)}</span>
  </p>
  <SunBar {place} day={planner.day} {at} />
</div>
{#if info}<PlaceInfo {place} {planner} {onchange} onclose={() => (info = false)} />{/if}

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
  p > svg {
    flex: none;
    align-self: center;
    width: 18px;
    height: 12px;
    border-radius: 2px;
  }
  .name {
    display: flex;
    flex: 1;
    align-items: baseline;
    min-width: 0;
  }
  /* The buttons reach beyond their text, so a finger hits them. */
  button {
    margin: -9px -6px;
    padding: 9px 6px;
    border: 0;
    background: none;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: auto;
  }
  button:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .change {
    flex: none;
    align-self: center;
    margin-left: 0;
    padding: 9px 12px;
    color: var(--muted);
    line-height: 0;
  }
  .change svg {
    width: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linejoin: round;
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
