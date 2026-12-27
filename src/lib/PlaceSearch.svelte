<script lang="ts">
  /** Dialog to find a place by name or near the device. */
  import { asset } from "$app/paths";
  import Dialog from "./Dialog.svelte";
  import { formatDistance, formatOffset } from "./format.ts";
  import { t, type MessageKey } from "./i18n/index.ts";
  import { placeIndex } from "./placeData.ts";
  import type { FoundPlace, PlaceIndex } from "./placeIndex.ts";
  import type { Place } from "./places.ts";

  let { title, locate = false, onselect, onclose }: {
    title: string;
    /** Offers the places near the device. */
    locate?: boolean;
    onselect: (place: Place) => void;
    onclose: () => void;
  } = $props();

  let index = $state.raw<PlaceIndex>();
  let failed = $state(false);
  let query = $state("");
  let nearest = $state.raw<FoundPlace[]>([]);
  let locating = $state<"no" | "running" | "failed">("no");

  const searching = $derived(query.trim() !== "");
  const results = $derived(searching ? (index?.search(query) ?? []) : nearest);
  const message = $derived.by((): MessageKey | null => {
    if (failed) return "search.failed";
    if (searching) return !index ? "search.loading" : results.length ? null : "search.none";
    if (locating === "running") return "home.locating";
    if (locating === "failed") return "home.locateFailed";
    return nearest.length ? "home.nearest" : null;
  });

  async function loadIndex() {
    failed = false;
    try {
      index = await placeIndex();
    } catch {
      failed = true;
    }
  }
  loadIndex();

  function findNearest() {
    query = "";
    nearest = [];
    locating = "running";
    if (failed) loadIndex();
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          nearest = (await placeIndex()).nearest(coords.latitude, coords.longitude);
          locating = "no";
        } catch {
          locating = "no";
          failed = true;
        }
      },
      () => (locating = "failed"),
      // The nearest city is enough, and a position from the last minutes as well.
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 600_000 },
    );
  }

  let dialog = $state<HTMLDialogElement>();

  function select({ name, country, timeZone, lat, lon }: FoundPlace) {
    onselect({ name, country, timeZone, lat, lon });
    dialog?.close();
  }
</script>

<Dialog label={title} {onclose} class="search" bind:dialog>
  <h2>{title}</h2>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      if (failed) loadIndex();
      else if (results.length) select(results[0]);
    }}
  >
    <!-- The dialog opens for this field. -->
    <!-- svelte-ignore a11y_autofocus -->
    <input
      type="search"
      bind:value={query}
      placeholder={t("search.label")}
      aria-label={t("search.label")}
      autocomplete="off"
      autocapitalize="words"
      spellcheck="false"
      enterkeyhint="search"
      autofocus
    />
  </form>
  {#if locate}
    <button class="locate" onclick={findNearest} disabled={locating === "running"}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1v3M10 16v3M1 10h3M16 10h3M15.5 10a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" /></svg>
      {t("home.locate")}
    </button>
  {/if}
  <p role="status">{message ? t(message) : ""}</p>
  <ul>
    {#each results as place, i (i)}
      <li>
        <button onclick={() => select(place)}>
          <svg aria-hidden="true"><use href="{asset('flags.svg')}#{place.country}" /></svg>
          <span>
            <strong>{place.name}</strong>
            <small>{[place.region, place.countryName].filter(Boolean).join(", ")}</small>
          </span>
          <small>
            {#if place.distance === undefined}U{formatOffset(Date.now(), place.timeZone)}{:else}{formatDistance(place.distance)}{/if}
          </small>
        </button>
      </li>
    {/each}
  </ul>
</Dialog>

<style>
  /* At the top, so the keyboard of a phone does not cover the results or move the dialog. */
  :global(dialog.search) {
    margin-top: calc(24px + env(safe-area-inset-top));
  }
  .locate {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    margin-top: 10px;
  }
  .locate svg {
    width: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
  }
  p {
    margin: 14px 0 6px;
    color: var(--muted);
  }
  p:empty {
    margin: 10px 0 0;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 48px;
    margin-top: 6px;
    padding: 6px 12px;
    background: var(--bg);
    text-align: left;
  }
  li button:hover {
    background: var(--button);
  }
  li svg {
    flex: none;
    width: 18px;
    height: 12px;
    border-radius: 2px;
  }
  span {
    flex: 1;
    min-width: 0;
  }
  strong,
  span small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  strong {
    font-weight: 600;
  }
  small {
    color: var(--muted);
    font-size: 13px;
    white-space: nowrap;
  }
</style>
