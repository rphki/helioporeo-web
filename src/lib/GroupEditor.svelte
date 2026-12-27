<script lang="ts">
  /** Dialog to name, sort, fill and delete a group. Every change applies at once. */
  import { asset } from "$app/paths";
  import Choice from "./Choice.svelte";
  import Dialog from "./Dialog.svelte";
  import { t } from "./i18n/index.ts";
  import type { Library } from "./library.svelte.ts";
  import PlaceSearch from "./PlaceSearch.svelte";
  import { sortPlaces, type Group, type Sort } from "./places.ts";
  import { tip } from "./tips.svelte.ts";

  let { group, library, at, onclose }: {
    group: Group;
    library: Library;
    /** The time to sort for */
    at: number;
    onclose: () => void;
  } = $props();

  let adding = $state(false);
  let deleting = $state(false);
  let dialog = $state<HTMLDialogElement>();

  const sorts: { value: Sort; label: string }[] = [
    { value: "offset", label: t("group.sortOffset") },
    { value: "longitude", label: t("group.sortLongitude") },
    { value: "latitude", label: t("group.sortLatitude") },
  ];
</script>

<Dialog label={t("group.editTitle")} {onclose} bind:dialog>
  <h2>{t("group.editTitle")}</h2>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      dialog?.close();
    }}
  >
    <label for="group-name">{t("group.name")}</label>
    <input
      id="group-name"
      value={group.name}
      placeholder={t("group.new")}
      maxlength="60"
      autocomplete="off"
      enterkeyhint="done"
      oninput={(e) => library.changeGroup(group.id, { name: e.currentTarget.value.trim() })}
    />
  </form>
  <Choice label={t("group.sort")} options={sorts} value={group.sort} onchange={(sort) => library.changeGroup(group.id, { sort })} />
  <h3>{t("place.list")}</h3>
  <ul>
    {#each sortPlaces(group.places, group.sort, at) as place (place)}
      <li>
        <svg aria-hidden="true"><use href="{asset('flags.svg')}#{place.country}" /></svg>
        <span>{place.name}</span>
        <button
          aria-label={t("place.remove", { name: place.name })}
          {@attach tip({ id: "remove", title: t("place.remove", { name: place.name }) })}
          onclick={() => library.changeGroup(group.id, { places: group.places.filter((p) => p !== place) })}>×</button
        >
      </li>
    {/each}
  </ul>
  <button class="add" onclick={() => (adding = true)}>+ {t("place.add")}</button>
  <footer>
    <!-- Deleting cannot be undone, so it takes a second press. -->
    <button
      class={["delete", { deleting }]}
      onblur={() => (deleting = false)}
      onclick={() => {
        if (deleting) {
          dialog?.close();
          library.removeGroup(group.id);
        } else deleting = true;
      }}>{t(deleting ? "group.deleteConfirm" : "group.delete")}</button
    >
    <button class="primary" onclick={() => dialog?.close()}>{t("dialog.done")}</button>
  </footer>
</Dialog>
{#if adding}
  <PlaceSearch title={t("place.add")} onselect={(place) => library.addPlace(group.id, place)} onclose={() => (adding = false)} />
{/if}

<style>
  form {
    margin-bottom: 20px;
  }
  form label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
    padding-left: 12px;
    border-radius: 10px;
    background: var(--bg);
  }
  svg {
    flex: none;
    width: 18px;
    height: 12px;
    border-radius: 2px;
  }
  li span {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  li button {
    width: 44px;
    height: 44px;
    padding: 0;
    background: none;
    font-size: 20px;
  }
  .add {
    width: 100%;
    min-height: 44px;
  }
  .delete {
    margin-right: auto;
  }
  .deleting {
    background: #c62828;
    color: #ffffff;
  }
</style>
