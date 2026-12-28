<script lang="ts">
  /** Dialog with an appointment from a link: the time at the home place of the user and at all its places. */
  import { appointmentFile } from "./appointment.ts";
  import type { Appointment } from "./appointmentLink.ts";
  import Dialog from "./Dialog.svelte";
  import { download } from "./download.ts";
  import { formatHours } from "./format.ts";
  import { t } from "./i18n/index.ts";
  import type { Library } from "./library.svelte.ts";
  import PlaceRow from "./PlaceRow.svelte";
  import { samePlace } from "./places.ts";
  import type { Planner } from "./planner.svelte.ts";

  let { appointment, planner, library, onclose }: {
    /** Null if the link cannot be read. */
    appointment: Appointment | null;
    planner: Planner;
    library: Library;
    onclose: () => void;
  } = $props();

  let dialog = $state<HTMLDialogElement>();
  let saved = $state(false);
  const others = $derived(appointment?.places.filter((place) => !samePlace(place, library.home)) ?? []);

  function saveFile(content: Appointment) {
    download(appointmentFile(content));
    saved = true;
  }

  function saveGroup({ title, places }: Appointment) {
    library.show(library.addGroup(title, places));
    dialog?.close();
  }
</script>

<Dialog label={t("shared.title")} {onclose} class="shared" bind:dialog>
  {#if appointment}
    <p class="kind">{t("shared.title")}</p>
    <h2>{appointment.title} <span>({formatHours(planner.hours)})</span></h2>
    <h3>{t("shared.home")}</h3>
    <div class="rows"><PlaceRow place={library.home} {planner} /></div>
    {#if others.length}
      <h3>{t("shared.places")}</h3>
      <div class="rows">
        {#each others as place (place)}<PlaceRow {place} {planner} />{/each}
      </div>
    {/if}
    {#if appointment.end <= planner.now}<p>{t("shared.past")}</p>{/if}
    <div class="buttons">
      <button onclick={() => saveFile(appointment)}>{t("share.file")}</button>
      <button onclick={() => saveGroup(appointment)}>{t("shared.group")}</button>
    </div>
    <p role="status">{saved ? t("shared.saved") : ""}</p>
  {:else}
    <h2>{t("shared.title")}</h2>
    <p>{t("shared.invalid")}</p>
  {/if}
  <footer><button class="primary" onclick={() => dialog?.close()}>{t("dialog.done")}</button></footer>
</Dialog>

<style>
  p {
    margin: 12px 0 0;
    line-height: 1.45;
  }
  .kind {
    margin: 0 0 4px;
    color: var(--muted);
    font-size: 13px;
  }
  h2 {
    overflow-wrap: anywhere;
  }
  h2 span {
    font-weight: normal;
    white-space: nowrap;
  }
  /* The bars only show the time here. */
  .rows {
    margin: 0 -12px;
  }
  .rows :global(.bar) {
    cursor: default;
    pointer-events: none;
  }
  .buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 12px;
  }
  .buttons button {
    min-height: 44px;
  }
</style>
