<script lang="ts">
  /** Dialog to send the planned appointment with the times of all places shown. */
  import { appointmentFile, appointmentText } from "./appointment.ts";
  import Dialog from "./Dialog.svelte";
  import { download } from "./download.ts";
  import DurationSlider from "./DurationSlider.svelte";
  import { formatHours } from "./format.ts";
  import { t, type MessageKey } from "./i18n/index.ts";
  import type { Library } from "./library.svelte.ts";
  import { samePlace, sortPlaces } from "./places.ts";
  import type { Planner } from "./planner.svelte.ts";

  let { planner, library, onclose }: { planner: Planner; library: Library; onclose: () => void } = $props();

  /** Longer links do not work with every email program. */
  const MAX_LINK = 2000;

  let title = $state("");
  let message = $state<MessageKey | null>(null);
  let dialog = $state<HTMLDialogElement>();

  const appointment = $derived({
    title: title.trim() || t("share.defaultName"),
    start: planner.at,
    end: planner.end ?? planner.at,
    places: [
      library.home,
      ...(library.open ? sortPlaces(library.open.places, library.open.sort, planner.day.start) : []).filter(
        (place) => !samePlace(place, library.home),
      ),
    ],
  });
  const text = $derived(appointmentText(appointment));
  const past = $derived(planner.at <= planner.now);
  // Many desktop browsers cannot share, and some can but no calendar files.
  const shareable = $derived.by(() => {
    const files = [appointmentFile(appointment)];
    if (navigator.canShare?.({ files })) return { files, title: appointment.title, text };
    return navigator.canShare?.({ text }) ? { title: appointment.title, text } : null;
  });

  async function copy(done: MessageKey) {
    try {
      await navigator.clipboard.writeText(text);
      message = done;
    } catch {
      message = "share.copyFailed";
    }
  }

  async function mail() {
    const link = `mailto:?subject=${encodeURIComponent(appointment.title)}`;
    const full = `${link}&body=${encodeURIComponent(text)}`;
    message = null;
    if (full.length > MAX_LINK) await copy("share.mailCopied");
    location.href = full.length > MAX_LINK ? link : full;
  }

  async function share() {
    message = null;
    try {
      if (shareable) await navigator.share(shareable);
    } catch {
      // Cancelled by the user. The other buttons remain.
    }
  }
</script>

<Dialog label={t("share.title")} {onclose} bind:dialog>
  <h2>{t("share.title")}</h2>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      (document.activeElement as HTMLElement).blur(); // closes the keyboard of a phone
    }}
  >
    <label for="appointment-title">{t("share.name")}</label>
    <input
      id="appointment-title"
      bind:value={title}
      placeholder={t("share.defaultName")}
      maxlength="120"
      autocomplete="off"
      enterkeyhint="done"
    />
    <label for="appointment-hours">{t("plan.duration")}: {formatHours(planner.hours)}</label>
    <DurationSlider id="appointment-hours" {planner} />
  </form>
  <h3>{t("share.preview")}</h3>
  <pre>{text}</pre>
  {#if past}
    <p>{t("share.past")}</p>
  {:else}
    <div class="buttons">
      <button onclick={() => copy("share.copied")}>{t("share.copy")}</button>
      <button onclick={mail}>{t("share.mail")}</button>
      <button onclick={() => download(appointmentFile(appointment))}>{t("share.file")}</button>
      {#if shareable}<button onclick={share}>{t("share.send")}</button>{/if}
    </div>
  {/if}
  <p role="status">{message ? t(message) : ""}</p>
  <footer><button class="primary" onclick={() => dialog?.close()}>{t("dialog.done")}</button></footer>
</Dialog>

<style>
  label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
  }
  input + label {
    margin: 20px 0 0;
  }
  pre {
    margin: 0 0 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--bg);
    font: inherit;
    font-size: 14px;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    user-select: text;
  }
  .buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .buttons button {
    min-height: 44px;
  }
  p {
    margin: 12px 0 0;
    line-height: 1.45;
  }
</style>
