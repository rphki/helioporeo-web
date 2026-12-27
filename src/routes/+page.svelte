<script lang="ts">
  import "#lib/base.css";
  import { dayWindow, zonedParts } from "@rphki/datetime-utils";
  import { onMount } from "svelte";
  import { asset } from "$app/paths";
  import About from "#lib/About.svelte";
  import { lang, t } from "#lib/i18n/index.ts";
  import { registerServiceWorker } from "#lib/serviceWorker.ts";
  import SunBar from "#lib/SunBar.svelte";
  import UpdateHint from "#lib/UpdateHint.svelte";

  // Fixed places until places and groups can be chosen. The first one defines the day.
  const PLACES = [
    { name: "Berlin", timeZone: "Europe/Berlin", lat: 52.52, lon: 13.405 },
    { name: "New York", timeZone: "America/New_York", lat: 40.7128, lon: -74.006 },
    { name: "Tokyo", timeZone: "Asia/Tokyo", lat: 35.6895, lon: 139.6917 },
  ];

  let now = $state(Date.now());
  let about = $state(false);

  const today = $derived.by(() => {
    const p = zonedParts(now, PLACES[0].timeZone);
    return new Date(Date.UTC(p.year, p.month - 1, p.day)).toISOString().slice(0, 10);
  });
  const day = $derived(dayWindow(today, PLACES[0].timeZone));

  const clock = (timeZone: string) =>
    new Intl.DateTimeFormat(lang, { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

  onMount(() => {
    registerServiceWorker();
    // Wakes up at every full minute. The page may have slept, so the time is always read anew.
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      now = Date.now();
      clearTimeout(timer);
      timer = setTimeout(tick, 60_000 - (now % 60_000));
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  });
</script>

<svelte:head>
  <link rel="manifest" href={asset("manifest.webmanifest")} />
  <link rel="apple-touch-icon" href={asset("pwa/apple-touch-icon.png")} />
  <meta name="theme-color" content="#f0f0f0" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#151515" media="(prefers-color-scheme: dark)" />
  <meta name="apple-mobile-web-app-title" content="Helioporeo" />
  <meta name="description" content="World clock with sun times: see day, night and shared office hours of several places at a glance." />
</svelte:head>

<main>
  <header>
    <h1><img src={asset("logo.png")} alt="Helioporeo" width="184" height="20" /></h1>
    <button aria-label={t("about.open")} title={t("about.open")} onclick={() => (about = true)}>?</button>
  </header>
  <ul>
    {#each PLACES as place (place.name)}
      <li>
        <p><strong>{place.name}</strong> <time datetime={new Date(now).toISOString()}>{clock(place.timeZone).format(now)}</time></p>
        <SunBar lat={place.lat} lon={place.lon} {day} {now} />
      </li>
    {/each}
  </ul>
</main>
<UpdateHint />
{#if about}<About onclose={() => (about = false)} />{/if}

<style>
  main {
    max-width: 1000px;
    margin: 0 auto;
    padding: calc(16px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right))
      calc(16px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left));
  }
  header,
  p {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h1 {
    margin: 0;
    line-height: 0;
  }
  header button {
    width: 44px;
    height: 44px;
    font-size: 18px;
  }
  ul {
    margin: 24px 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    margin-bottom: 20px;
  }
  p {
    margin: 0 0 6px;
  }
  time {
    font-variant-numeric: tabular-nums;
  }
</style>
