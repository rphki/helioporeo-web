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
  /** The long link is cut off, unless the user has to copy the text by hand. */
  const preview = $derived(message === "share.copyFailed" ? text : text.replace(/(#[\w-]{12})[\w-]+/, "$1…"));
  const past = $derived(planner.at <= planner.now);
  /**
   * Phones offer their apps for a text. Not for the calendar file: Chrome refuses the type, although
   * canShare() allows it. Computers have the other buttons.
   */
  const shareable = matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ text: "Helioporeo" });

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
    // Letters outside of the Latin alphabet make the link much longer.
    const full = [text, appointmentText(appointment, ["privacy"]), appointmentText(appointment, [])]
      .map((body) => `${link}&body=${encodeURIComponent(body)}`)
      .find((url) => url.length <= MAX_LINK);
    message = null;
    if (!full) await copy("share.mailCopied");
    location.href = full ?? link;
  }

  async function share() {
    message = null;
    try {
      await navigator.share({ title: appointment.title, text });
    } catch (error) {
      // Nothing to do if the user has cancelled.
      if ((error as Error).name !== "AbortError") await copy("share.copied");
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
  <pre>{preview}</pre>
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
