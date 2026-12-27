<script lang="ts">
  /**
   * The home place and the groups below it. Exactly one group is open. The phone hours that home
   * and the open group have in common are marked across all bars, and so is the planned time.
   */
  import { commonIntervals } from "@rphki/datetime-utils";
  import { formatDate, formatTime } from "./format.ts";
  import { phoneHours } from "./hours.ts";
  import { t } from "./i18n/index.ts";
  import { ICONS } from "./icons.ts";
  import GroupEditor from "./GroupEditor.svelte";
  import type { Library } from "./library.svelte.ts";
  import Pencil from "./Pencil.svelte";
  import PlaceRow from "./PlaceRow.svelte";
  import PlaceSearch from "./PlaceSearch.svelte";
  import { sortPlaces } from "./places.ts";
  import type { Planner } from "./planner.svelte.ts";
  import { tip, tips, type Tip } from "./tips.svelte.ts";

  let { planner, library }: { planner: Planner; library: Library } = $props();

  const groups = $derived(library.groups);
  /** Number of the open group, or -1 if there are no groups. */
  const open = $derived(library.open ? groups.indexOf(library.open) : -1);

  let editing = $state<string | null>(null);
  const edited = $derived(groups.find((g) => g.id === editing));
  let changingHome = $state(false);

  const home = $derived(planner.home);
  const day = $derived(planner.day);
  const places = $derived(open < 0 ? [] : sortPlaces(groups[open].places, groups[open].sort, day.start));
  const common = $derived(
    commonIntervals([home, ...places].map((place) => phoneHours(day, place.timeZone))),
  );
  const percent = (utcMs: number) => ((utcMs - day.start) / (day.end - day.start)) * 100;
  /** The planned time on the bars. Past midnight it goes on at the left. */
  const ranges = $derived.by(() => {
    if (planner.end === null) return [];
    const rest = planner.end - day.end;
    if (rest <= 0) return [{ start: planner.at, end: planner.end }];
    return [
      { start: planner.at, end: day.end },
      { start: day.start, end: day.start + rest },
    ];
  });

  function add() {
    editing = library.addGroup();
    library.show(editing);
  }

  /** Where a touch began, until it is clear that it does not scroll the page. */
  let pending: { x: number; y: number } | null = null;

  /** Browsers may move a finger on the bar to a button nearby, such as the name of the place. Only the position is right. */
  let pressedBar = false;
  function click(e: MouseEvent) {
    // Clicks by the keyboard have no detail.
    if (pressedBar && e.detail > 0) e.stopPropagation();
  }

  function plan(e: PointerEvent) {
    const bar = marks.getBoundingClientRect();
    planner.planAt((e.clientX - bar.left) / bar.width);
  }

  function down(e: PointerEvent & { currentTarget: HTMLElement }) {
    pressedBar = !!document.elementFromPoint(e.clientX, e.clientY)?.closest(".bar");
    if (e.button !== 0 || !e.isPrimary || !pressedBar) return;
    used = true;
    tips.close();
    // This tap only closes the slider for the duration.
    if (e.pointerType === "touch" && document.querySelector("[popover=auto]:popover-open")) return;
    if (e.pointerType === "touch") pending = { x: e.clientX, y: e.clientY };
    else {
      e.currentTarget.setPointerCapture(e.pointerId);
      plan(e);
    }
  }

  function move(e: PointerEvent & { currentTarget: HTMLElement }) {
    if (pending && Math.abs(e.clientX - pending.x) > 6 && Math.abs(e.clientX - pending.x) > Math.abs(e.clientY - pending.y)) {
      pending = null;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!pending && e.currentTarget.hasPointerCapture(e.pointerId)) plan(e);
  }

  /** A short tap plans the time as well. */
  function up(e: PointerEvent) {
    if (pending) plan(e);
    pending = null;
  }

  let marks: HTMLElement;

  const barTip = $derived<Tip>({ id: "bar", title: t("intro.plan.title"), text: t("tip.bar"), keys: ["← →"] });
  let onBar = false;
  /** The bars were used, so their tooltip waits until the mouse has left them. */
  let used = false;

  function over(e: PointerEvent) {
    if (e.pointerType === "touch" || e.buttons) return;
    const target = e.target as Element;
    const bar = target.closest(".bar");
    if (bar) {
      onBar = true;
      if (!used) tips.open(bar, barTip, e.clientX, 150);
    } else leave();
  }

  function leave() {
    used = false;
    if (onBar) tips.leave();
    onBar = false;
  }
</script>

<!-- The keyboard is handled for the whole page in +page.svelte. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="board"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={() => (pending = null)}
  onclickcapture={click}
  onpointerover={over}
  onpointerleave={leave}
>
  <div class="home"><PlaceRow place={home} {planner} onchange={() => (changingHome = true)} /></div>
  {#each groups as group, i (group.id)}
    <section style:grid-row={i + 2}>
      <h2>
        <button
          aria-expanded={i === open}
          {@attach i !== open && tip({ id: "group", title: t("tip.group.title"), text: t("tip.group") })}
          onclick={() => library.show(group.id)}>
          <svg class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" /></svg>
          <span>{group.name || t("group.new")}</span>
        </button>
        {#if i === open}<button
            class="edit"
            aria-label={t("group.editTitle")}
            {@attach tip({ id: "edit", title: t("group.editTitle"), text: t("tip.group.edit") })}
            onclick={() => (editing = group.id)}><Pencil /></button
          >{/if}
      </h2>
      {#if i === open}
        {#each places as place (place)}<PlaceRow {place} {planner} />{/each}
      {/if}
    </section>
  {/each}
  <button
    class="add"
    style:grid-row={groups.length + 2}
    aria-label={t("group.add")}
    {@attach tip({ id: "add", title: t("group.add"), text: t("tip.group.add") })}
    onclick={add}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={ICONS.add} /></svg></button
  >
  <!-- From the home place to the end of the open group. -->
  <div class="marks" bind:this={marks} style:grid-row="1 / {open + 3}">
    {#each common as { start, end } (start)}
      <div class="common" style="left: {percent(start)}%; right: {100 - percent(end)}%"></div>
    {/each}
    {#if planner.end !== null}
      {#each ranges as { start, end } (start)}
        <div class="range" style="left: {percent(start)}%; right: {100 - percent(end)}%"></div>
      {/each}
      <div class="end" style:left="{percent(ranges[ranges.length - 1].end)}%"></div>
      <div class="needle" style:left="{percent(planner.at)}%"></div>
    {/if}
    <div
      class="slider"
      role="slider"
      tabindex="0"
      aria-label={t("plan.time")}
      {@attach tip({ id: "bar", title: t("plan.time"), keys: ["← →"] })}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={Math.round(percent(planner.at))}
      aria-valuetext="{formatDate(planner.at, home.timeZone)}, {formatTime(planner.at, home.timeZone)}"
    ></div>
  </div>
</div>
{#if edited}
  <GroupEditor group={edited} {library} at={day.start} onclose={() => (editing = null)} />
{/if}
{#if changingHome}
  <PlaceSearch title={t("home.change")} locate onselect={(place) => (library.home = place)} onclose={() => (changingHome = false)} />
{/if}

<style>
  .board {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    row-gap: 10px;
  }
  .board > * {
    grid-column: 1;
  }
  .home {
    grid-row: 1;
  }
  section {
    border-radius: 10px;
    background: var(--panel);
  }
  h2 {
    position: relative;
    z-index: 2;
    display: flex;
    margin: 0;
    font-size: inherit;
    font-weight: normal;
  }
  h2 button {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 10px;
    min-width: 0;
    min-height: 44px;
    padding: 4px 12px;
    background: none;
    text-align: left;
  }
  h2 span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* The pencil follows the name, as at the home place. */
  h2 [aria-expanded="true"] {
    flex: 0 1 auto;
    padding-right: 0;
  }
  h2 .edit {
    flex: none;
    min-width: 44px;
    color: var(--muted);
  }
  /* Its circle is below the arrows of the groups. */
  .add {
    justify-self: start;
    width: 44px;
    height: 44px;
    margin-left: -3px;
    padding: 10px;
    background: none;
    color: var(--muted);
  }
  .add svg {
    display: block;
    fill: currentColor;
  }
  .edit:hover,
  .add:hover {
    color: var(--text);
  }
  .arrow {
    flex: none;
    width: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    transform: rotate(-90deg);
  }
  [aria-expanded="true"] .arrow {
    transform: none;
  }
  /* As wide as the bars, which have the same padding. The first bar begins below its text. */
  .marks {
    position: relative;
    z-index: 1;
    margin: 28px 12px 0;
    pointer-events: none;
  }
  .marks > * {
    position: absolute;
    inset-block: 0;
  }
  .common {
    background: var(--common);
  }
  .range {
    background: var(--range);
  }
  .needle,
  .end {
    width: 2px;
    margin-left: -1px;
    background: #ff0000;
  }
  .end {
    width: 1px;
    margin-left: 0;
  }
  /* Only seen as a focus ring around all bars. */
  .slider {
    inset-inline: -4px;
    border-radius: 6px;
  }
</style>
