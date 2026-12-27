<script lang="ts">
  /** The About dialog. No close button: Esc or a click beside it closes it. */
  import { onMount } from "svelte";
  import { asset } from "$app/paths";
  import { t } from "./i18n/index.ts";
  import Licenses from "./Licenses.svelte";
  import photo from "./photo/raphael-kirchner.webp";

  let { onclose }: { onclose: () => void } = $props();

  let dialog: HTMLDialogElement;
  let licenses = $state(false);
  let pressedBeside = false;

  /** The backdrop belongs to the dialog, so only the position tells the two apart. */
  function beside(e: MouseEvent) {
    const box = dialog.getBoundingClientRect();
    return e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom);
  }

  function show(list: boolean) {
    licenses = list;
    // Otherwise a link has the focus, or nothing after a change of the view.
    dialog.focus();
  }

  onMount(() => {
    dialog.showModal();
    dialog.focus();
    // Closing on press would send the click of a touch screen to the view below. Added here because
    // Safari on iOS needs the listener on the element itself, where Svelte does not put it.
    dialog.addEventListener("pointerdown", (e) => (pressedBeside = beside(e)));
    dialog.addEventListener("click", (e) => {
      if (pressedBeside && beside(e)) dialog.close();
    });
  });
</script>

{#snippet link(url: string, text: string)}
  <a href={url} target="_blank" rel="noopener">{text}</a>
{/snippet}

<dialog
  bind:this={dialog}
  tabindex="-1"
  class={{ licenses }}
  aria-label={t("about.open")}
  {onclose}
>
  {#if licenses}
    <Licenses onback={() => show(false)} />
  {:else}
    <header>
      <div>
        <h1>Helioporeo</h1>
        <p class="version">{t("about.version", { version: __APP_VERSION__ })}</p>
      </div>
      <img class="icon" src={asset("pwa/icon-192.png")} alt="" draggable="false" />
    </header>
    <!-- The same in every language. -->
    <p lang="en">
      Copyright 2026 Raphael Kirchner<br />
      Licence: Apache-2.0<span class="wide">{" • "}</span><br class="narrow" />Icon &amp; photo: all rights reserved<br />
      Powered by <button onclick={() => show(true)}>open source software</button>
    </p>
    <p>{@render link("https://github.com/rphki/helioporeo-web", "github.com/rphki/helioporeo-web")}</p>
    <section>
      <img class="photo" src={photo} alt="Raphael Kirchner" draggable="false" />
      <p>{t("about.built")} <br />{t("about.workshops")} {@render link("https://rphki.com", "rphki.com")}</p>
      <p>{t("about.consulting")} <br />{@render link("https://customwebcode.com", "customwebcode.com")}</p>
    </section>
  {/if}
</dialog>

<style>
  dialog {
    --round: 84px;
    box-sizing: border-box;
    width: min(480px, calc(100vw - 32px));
    max-width: none;
    max-height: calc(100dvh - 48px);
    padding: 26px 28px 28px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--panel);
    color: var(--text);
    font-size: 13px;
    line-height: 1.5;
    overflow: hidden auto;
  }
  dialog.licenses {
    width: min(720px, calc(100vw - 32px));
    height: min(720px, calc(100dvh - 48px));
    padding: 0;
    overflow: hidden;
  }
  dialog::backdrop {
    background: rgba(0, 0, 0, 0.5);
  }
  /* No focus ring in this dialog. */
  dialog,
  dialog :global(:focus-visible) {
    outline: none;
  }
  a:focus-visible,
  p button:focus-visible {
    text-decoration-thickness: 2px;
  }
  header {
    display: flex;
    justify-content: space-between;
  }
  h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 650;
    line-height: 1.3;
  }
  p {
    margin: 12px 0 0;
  }
  .version {
    margin-top: 2px;
    color: var(--muted);
  }
  .icon {
    flex: none;
    width: var(--round);
    height: var(--round);
    margin-bottom: -20px;
  }
  a,
  p button,
  p button:hover:not(:disabled) {
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
    white-space: nowrap;
  }
  .narrow {
    display: none;
  }
  section {
    position: relative;
    margin-top: 20px;
    padding: 18px calc(var(--round) + 10px) 0 0;
    border-top: 1px solid var(--border);
  }
  section p:first-of-type {
    margin-top: 0;
  }
  .photo {
    position: absolute;
    right: 0;
    bottom: 0;
    width: var(--round);
    height: var(--round);
    border-radius: 50%;
  }
  /* Too narrow for the longest line beside the photo: the text flows around it. */
  @media (max-width: 511px) {
    dialog {
      --round: 76px;
      padding: 18px 16px 20px;
    }
    section {
      display: flow-root;
      padding-right: 0;
    }
    section br,
    .wide {
      display: none;
    }
    .narrow {
      display: inline;
    }
    .photo {
      position: static;
      float: right;
      margin: 0 0 6px 12px;
      shape-outside: circle(50%);
    }
  }
</style>
