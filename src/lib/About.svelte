<script lang="ts">
  /** The About dialog. No close button: Esc or a click beside it closes it. */
  import { asset, resolve } from "$app/paths";
  import Dialog from "./Dialog.svelte";
  import { lang, t } from "./i18n/index.ts";
  import Licenses from "./Licenses.svelte";
  import photo from "./photo/raphael-kirchner.webp";
  import { sendText } from "./sendText.ts";

  let { onclose }: { onclose: () => void } = $props();

  let dialog = $state<HTMLDialogElement>();
  let licenses = $state(false);

  // The page of the language, written by scripts/share-pages.mjs, has the preview for messengers.
  const recommendation = `${t("recommend.text")}\n${location.origin}${resolve("/")}${lang}/app/`;
  let message = $state("");

  async function recommend() {
    const result = await sendText("Helioporeo", recommendation);
    message = { sent: "", copied: t("recommend.copied"), failed: recommendation }[result];
  }

  function show(list: boolean) {
    licenses = list;
    // Otherwise a link has the focus, or nothing after a change of the view.
    dialog?.focus();
  }
</script>

{#snippet link(url: string, text: string)}
  <a href={url} target="_blank" rel="noopener">{text}</a>
{/snippet}

<Dialog label={t("about.open")} class={["about", { licenses }]} {onclose} bind:dialog>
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
    <p>
      {@render link(`https://helioporeo.app/${lang}/impressum.html`, t("legal.imprint"))} •
      {@render link(`https://helioporeo.app/${lang}/privacy-web-app.html`, t("legal.privacy"))}
    </p>
    <p>
      <button onclick={recommend}>{t("recommend.open")}</button> •
      {@render link("https://github.com/rphki/helioporeo-web/issues", t("about.report"))}
    </p>
    <p class="message" role="status">{message}</p>
    <section>
      <img class="photo" src={photo} alt="Raphael Kirchner" draggable="false" />
      <p>{t("about.built")} <br />{t("about.workshops")} {@render link("https://rphki.com", "rphki.com")}</p>
      <p>{t("about.consulting")} <br />{@render link("https://customwebcode.com", "customwebcode.com")}</p>
    </section>
  {/if}
</Dialog>

<style>
  :global(dialog.about) {
    --round: 84px;
    width: min(480px, calc(100vw - 32px));
    padding: 26px 28px 28px;
    font-size: 13px;
    line-height: 1.5;
  }
  :global(dialog.about.licenses) {
    width: min(720px, calc(100vw - 32px));
    height: min(720px, calc(100dvh - 48px));
    padding: 0;
    overflow: hidden;
  }
  /* No focus ring in this dialog. */
  :global(dialog.about :focus-visible) {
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
  .message {
    margin-top: 2px;
    color: var(--muted);
    overflow-wrap: anywhere;
    white-space: pre-line;
    user-select: text;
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
    :global(dialog.about:not(.licenses)) {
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
