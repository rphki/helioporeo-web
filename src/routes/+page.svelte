<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { replaceState } from "$app/navigation";
  import { asset, resolve } from "$app/paths";
  import About from "#lib/About.svelte";
  import { decodeAppointment } from "#lib/appointmentLink.ts";
  import Board from "#lib/Board.svelte";
  import Controls from "#lib/Controls.svelte";
  import { t } from "#lib/i18n/index.ts";
  import { ICONS } from "#lib/icons.ts";
  import Intro from "#lib/Intro.svelte";
  import { Library } from "#lib/library.svelte.ts";
  import { keepPlacesOffline } from "#lib/placeData.ts";
  import { HOURS_STEP, Planner } from "#lib/planner.svelte.ts";
  import { registerServiceWorker } from "#lib/serviceWorker.ts";
  import Settings from "#lib/Settings.svelte";
  import ShareAppointment from "#lib/ShareAppointment.svelte";
  import SharedAppointment from "#lib/SharedAppointment.svelte";
  import { load, save } from "#lib/storage.ts";
  import TipCard from "#lib/TipCard.svelte";
  import { tip, tips } from "#lib/tips.svelte.ts";
  import UpdateHint from "#lib/UpdateHint.svelte";

  const library = new Library();
  const planner = new Planner(library);
  let about = $state(false);
  const aboutTip = { id: "about", title: t("about.open"), text: t("tip.about") };
  let settings = $state(false);
  let sharing = $state(false);
  // An appointment from a link, see appointmentLink.ts. It stays in the address until the dialog is closed.
  const fromLink = location.hash.length > 1;
  let linked = $state(fromLink);
  const shared = fromLink ? decodeAppointment(location.hash.slice(1)) : null;
  if (shared) planner.open(shared.start, shared.end);
  // Shown at the first start, and later from the settings.
  let intro = $state(!fromLink && load("intro") !== "seen");

  function closeLinked() {
    linked = false;
    replaceState(resolve("/"), {});
  }

  function closeIntro() {
    intro = false;
    save("intro", "seen");
  }

  /** Works wherever the focus is, so nobody has to find the bars with the Tab key first. */
  function keydown(e: KeyboardEvent) {
    tips.tabbing = e.key === "Tab";
    if (e.key === "Escape") tips.close();
    // Alt with an arrow alone belongs to the browser: back and forward.
    if (e.ctrlKey || e.metaKey || (e.altKey && !e.shiftKey) || document.querySelector("dialog[open], [popover=auto]:popover-open")) return;
    if ((e.target as Element).closest("input, textarea, select")) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const direction = e.key === "ArrowRight" ? 1 : -1;
      if (e.altKey) planner.moveMonths(direction);
      else if (e.shiftKey) planner.moveDays(direction);
      else planner.moveTime(direction);
    } else if (e.altKey) return;
    else if (e.key === "PageUp" || e.key === "PageDown") planner.moveMonths(e.key === "PageDown" ? 1 : -1);
    else if (e.key === "+") planner.hours += HOURS_STEP;
    else if (e.key === "-") planner.hours -= HOURS_STEP;
    else if (e.key === "Escape") planner.reset();
    else return;
    e.preventDefault();
  }

  onMount(() => {
    registerServiceWorker();
    // After everything that the first view needs.
    const places = setTimeout(keepPlacesOffline, 5000);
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
      clearTimeout(places);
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
</svelte:head>

<svelte:window onkeydown={keydown} onpointerdown={() => (tips.tabbing = false)} onscroll={tips.close} />

<main>
  <header>
    <h1>
      <button class="logo" {@attach tip(aboutTip)} onclick={() => (about = true)}>
        <img src={asset("logo.png")} alt="Helioporeo" width="184" height="20" />
      </button>
    </h1>
    <button aria-label={t("settings.title")} {@attach tip({ id: "settings", title: t("settings.title"), text: t("tip.settings") })} onclick={() => (settings = true)}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d={ICONS.settings} /></svg>
    </button>
    <button aria-label={t("about.open")} {@attach tip(aboutTip)} onclick={() => (about = true)}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d={ICONS.about} /></svg>
    </button>
  </header>
  <Board {planner} {library} />
  <footer>
    <UpdateHint />
    <Controls {planner} onshare={() => (sharing = true)} />
  </footer>
</main>
{#key tips.current}
  {#if tips.current && !tips.current.anchor.closest("dialog")}<TipCard {...tips.current} />{/if}
{/key}
{#if settings}<Settings {planner} {library} onintro={() => (intro = true)} onclose={() => (settings = false)} />{/if}
{#if sharing}<ShareAppointment {planner} {library} onclose={() => (sharing = false)} />{/if}
{#if linked}<SharedAppointment appointment={shared} {planner} {library} onclose={closeLinked} />{/if}
{#if intro}<Intro onclose={closeIntro} />{/if}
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
    gap: 8px;
    margin-bottom: 8px;
    padding: 0 12px;
  }
  h1 {
    flex: 1;
    margin: 0;
    line-height: 0;
  }
  h1 img {
    max-width: 100%;
    height: auto;
  }
  /* Reaches beyond the logo, so a finger hits it. */
  .logo {
    margin: -12px 0;
    padding: 12px 0;
    border: 0;
    background: none;
  }
  header > button {
    width: 44px;
    height: 44px;
    padding: 0;
  }
  header svg {
    display: block;
    width: 22px;
    margin: auto;
    fill: currentColor;
  }
  footer {
    position: sticky;
    z-index: 3;
    bottom: 0;
    margin-top: auto;
    padding: 16px 0 calc(16px + env(safe-area-inset-bottom));
    /* Places that scroll below fade out. */
    background: linear-gradient(transparent, var(--bg) 16px);
    pointer-events: none;
  }
  footer > :global(*) {
    pointer-events: auto;
  }
</style>
