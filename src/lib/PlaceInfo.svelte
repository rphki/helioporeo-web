<script lang="ts">
  /** Dialog with the length of the day, the time zone and the position of a place. */
  import { offsetMinutes } from "@rphki/datetime-utils";
  import { dayLengths } from "@rphki/suncalc-utils";
  import { asset } from "$app/paths";
  import Dialog from "./Dialog.svelte";
  import { countryName, formatDate, formatDegrees, formatHours, formatMinutes, formatOffset, formatTime } from "./format.ts";
  import { t } from "./i18n/index.ts";
  import type { Place } from "./places.ts";
  import type { Planner } from "./planner.svelte.ts";

  let { place, planner, onchange, onclose }: {
    place: Place;
    planner: Planner;
    /** Only for the home place */
    onchange?: () => void;
    onclose: () => void;
  } = $props();

  const day = $derived(planner.day);
  const sun = $derived(dayLengths(place.lat, place.lon, planner.date));

  /** Minutes by which the clocks change during the day shown, or 0. */
  const change = (timeZone: string) => offsetMinutes(day.end - 1, timeZone) - offsetMinutes(day.start, timeZone);
  const changes = $derived(
    [planner.home, place]
      .filter((p, i, all) => all.findIndex((other) => other.name === p.name) === i)
      .map((p) => ({ name: p.name, minutes: change(p.timeZone) }))
      .filter(({ minutes }) => minutes !== 0),
  );
  const homeHours = $derived((day.end - day.start) / 3_600_000);

  let dialog = $state<HTMLDialogElement>();
</script>

{#snippet row(label: string, value: string)}
  <div><dt>{label}</dt><dd>{value}</dd></div>
{/snippet}

<Dialog label={t("place.info")} {onclose} bind:dialog>
  <h2>
    <svg aria-hidden="true"><use href="{asset('flags.svg')}#{place.country}" /></svg>
    <span>{place.name}<small>{countryName(place.country)}</small></span>
  </h2>
  <p>{formatDate(planner.at, place.timeZone)}</p>
  <dl>
    {@render row(t("info.daylight"), formatMinutes(sun.daylight))}
    {@render row(t("info.sun"), formatMinutes(sun.sun))}
    {#if sun.sunrise !== null}{@render row(t("info.sunrise"), formatTime(sun.sunrise, place.timeZone))}{/if}
    {#if sun.sunset !== null}{@render row(t("info.sunset"), formatTime(sun.sunset, place.timeZone))}{/if}
  </dl>
  <dl>
    {@render row(t("info.timeZone"), `${place.timeZone} (UTC${formatOffset(planner.at, place.timeZone)})`)}
    {@render row(t(place.lat < 0 ? "info.south" : "info.north"), formatDegrees(place.lat))}
    {@render row(t(place.lon < 0 ? "info.west" : "info.east"), formatDegrees(place.lon))}
  </dl>
  {#each changes as { name, minutes } (name)}
    <p class="change">
      {t(minutes > 0 ? "info.toSummer" : "info.toWinter", { name })}
      {#if name === planner.home.name && homeHours !== 24}{t("info.dayLength", { hours: formatHours(homeHours) })}{/if}
    </p>
  {/each}
  <footer>
    {#if onchange}
      <button
        onclick={() => {
          dialog?.close();
          onchange();
        }}>{t("home.change")}</button
      >
    {/if}
    <button class="primary" onclick={() => dialog?.close()}>{t("dialog.done")}</button>
  </footer>
</Dialog>

<style>
  h2 {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  svg {
    flex: none;
    width: 42px;
    height: 28px;
    border-radius: 4px;
  }
  small {
    display: block;
    color: var(--muted);
    font-size: 14px;
    font-weight: normal;
  }
  p {
    margin: 0 0 8px;
  }
  dl {
    margin: 0 0 14px;
    border-top: 1px solid var(--border);
  }
  dl div {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 6px 0;
    border-bottom: 1px solid var(--border);
  }
  dd {
    margin: 0;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .change {
    line-height: 1.45;
  }
</style>
