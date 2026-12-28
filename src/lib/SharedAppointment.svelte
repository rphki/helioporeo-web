<script lang="ts">
  /** Dialog with an appointment from a link: the time at the home place of the user and at all its places. */
  import { appointmentFile } from "./appointment.ts";
  import type { Appointment } from "./appointmentLink.ts";
  import Dialog from "./Dialog.svelte";
  import { download } from "./download.ts";
  import { formatHours } from "./format.ts";
  import { t } from "./i18n/index.ts";
  import { ICONS } from "./icons.ts";
  import type { Library } from "./library.svelte.ts";
  import PlaceRow from "./PlaceRow.svelte";
  import type { Place } from "./places.ts";
  import type { Planner } from "./planner.svelte.ts";
  import TimeMarks from "./TimeMarks.svelte";

  let { appointment, planner, library, onclose }: {
    /** Null if the link cannot be read. */
    appointment: Appointment | null;
    planner: Planner;
    library: Library;
    onclose: () => void;
  } = $props();

  let dialog = $state<HTMLDialogElement>();
  let saved = $state(false);
  // Positions may differ a little, depending on where the place was chosen.
  const isHome = ({ name, timeZone }: Place) => name === library.home.name && timeZone === library.home.timeZone;
  const others = $derived(appointment?.places.filter((place) => !isHome(place)) ?? []);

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
    <div class="rows">
      <PlaceRow place={library.home} {planner} />
      {#if others.length}
        <h3>{t("shared.places")}</h3>
        {#each others as place (place)}<PlaceRow {place} {planner} />{/each}
      {/if}
      <div class="marks"><TimeMarks {planner} /></div>
    </div>
    {#if appointment.end <= planner.now}<p>{t("shared.past")}</p>{/if}
    <div class="buttons">
      <button class="outlined" onclick={() => saveFile(appointment)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={ICONS.calendar} /></svg>
        {t("shared.calendar")}
      </button>
      <p role="status">{saved ? t("shared.saved") : ""}</p>
      <button onclick={() => saveGroup(appointment)}>{t("shared.group")}</button>
    </div>
  {:else}
    <h2>{t("shared.title")}</h2>
    <p>{t("shared.invalid")}</p>
  {/if}
  <footer><button onclick={() => dialog?.close()}>{t("dialog.done")}</button></footer>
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
    position: relative;
    margin: 0 -12px;
  }
  .rows h3 {
    position: relative;
    z-index: 2;
    margin: 12px 12px 0;
  }
  /* As wide as the bars. The first bar begins below its text. */
  .marks {
    position: absolute;
    z-index: 1;
    inset: 28px 12px 0;
    pointer-events: none;
  }
  .rows :global(.bar) {
    cursor: default;
    pointer-events: none;
  }
  .buttons {
    display: grid;
    gap: 8px;
    margin-top: 12px;
  }
  .buttons button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 44px;
  }
  .buttons .outlined {
    min-height: 52px;
    font-weight: 600;
  }
  .buttons p {
    margin: 0;
  }
  .buttons p:empty {
    display: none;
  }
</style>
