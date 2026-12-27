<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { asset } from "$app/paths";
  import About from "#lib/About.svelte";
  import Board from "#lib/Board.svelte";
  import Controls from "#lib/Controls.svelte";
  import { t } from "#lib/i18n/index.ts";
  import { exampleGroups, guessHome } from "#lib/places.ts";
  import { HOURS_STEP, Planner } from "#lib/planner.svelte.ts";
  import { registerServiceWorker } from "#lib/serviceWorker.ts";
  import UpdateHint from "#lib/UpdateHint.svelte";

  const planner = new Planner(guessHome());
  let about = $state(false);

  /** Works wherever the focus is, so nobody has to find the bars with the Tab key first. */
  function keydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open], :popover-open")) return;
    if ((e.target as Element).closest("input, textarea, select")) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const direction = e.key === "ArrowRight" ? 1 : -1;
      if (e.shiftKey) planner.moveDays(direction);
      else planner.moveTime(direction);
    } else if (e.key === "PageUp" || e.key === "PageDown") planner.moveMonths(e.key === "PageDown" ? 1 : -1);
    else if (e.key === "+") planner.hours += HOURS_STEP;
    else if (e.key === "-") planner.hours -= HOURS_STEP;
    else if (e.key === "Escape") planner.reset();
    else return;
    e.preventDefault();
  }

  onMount(() => {
    registerServiceWorker();
    // Wakes up at every full minute. The page may have slept, so the time is always read anew.
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      planner.now = Date.now();
      clearTimeout(timer);
      timer = setTimeout(tick, 60_000 - (planner.now % 60_000));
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

<svelte:window onkeydown={keydown} />

<main>
  <header>
    <h1><img src={asset("logo.png")} alt="Helioporeo" width="184" height="20" /></h1>
    <button aria-label={t("about.open")} title={t("about.open")} onclick={() => (about = true)}>?</button>
  </header>
  <Board {planner} groups={exampleGroups} />
  <footer>
    <UpdateHint />
    <Controls {planner} />
  </footer>
</main>
{#if about}<About onclose={() => (about = false)} />{/if}

<style>
  main {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-height: 100dvh;
    max-width: 1120px;
    margin: 0 auto;
    padding: calc(16px + env(safe-area-inset-top)) calc(6px + env(safe-area-inset-right)) 0 calc(6px + env(safe-area-inset-left));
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
  footer {
    position: sticky;
    z-index: 3;
    bottom: 0;
    margin-top: auto;
    padding: 16px 0 calc(16px + env(safe-area-inset-bottom));
    pointer-events: none;
  }
  footer > :global(*) {
    pointer-events: auto;
  }
</style>
