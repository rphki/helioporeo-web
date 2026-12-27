<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { asset } from "$app/paths";
  import About from "#lib/About.svelte";
  import Board from "#lib/Board.svelte";
  import { t } from "#lib/i18n/index.ts";
  import { exampleGroups, guessHome } from "#lib/places.ts";
  import { registerServiceWorker } from "#lib/serviceWorker.ts";
  import UpdateHint from "#lib/UpdateHint.svelte";

  const home = guessHome();
  let now = $state(Date.now());
  let about = $state(false);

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
  <Board {home} groups={exampleGroups} {now} />
</main>
<UpdateHint />
{#if about}<About onclose={() => (about = false)} />{/if}

<style>
  main {
    max-width: 1000px;
    margin: 0 auto;
    padding: calc(16px + env(safe-area-inset-top)) calc(6px + env(safe-area-inset-right))
      calc(16px + env(safe-area-inset-bottom)) calc(6px + env(safe-area-inset-left));
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    padding: 0 12px;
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
</style>
