<script lang="ts">
  /** Introduction in seven steps, each with a small picture of the part that it explains. */
  import { COLORS } from "./colors.ts";
  import Dialog from "./Dialog.svelte";
  import { t, type MessageKey } from "./i18n/index.ts";
  import { ICONS } from "./icons.ts";

  let { onclose }: { onclose: () => void } = $props();

  const STEPS = ["colors", "plan", "shared", "date", "now", "duration", "places"] as const;
  const LEGEND: [color: string, label: MessageKey][] = [
    [COLORS.night, "sun.night"],
    [COLORS.astronomicalTwilight, "sun.astronomical"],
    [COLORS.nauticalTwilight, "sun.nautical"],
    [COLORS.civilTwilight, "sun.civil"],
    [COLORS.sunrise, "sun.rise"],
    [COLORS.goldenHour, "sun.golden"],
    [COLORS.day, "sun.day"],
  ];
  /** Colors and widths of a simple day, 280 wide. */
  const DAY: [color: string, width: number][] = [
    [COLORS.night, 60],
    [COLORS.astronomicalTwilight, 8],
    [COLORS.nauticalTwilight, 8],
    [COLORS.civilTwilight, 8],
    [COLORS.goldenHour, 12],
    [COLORS.day, 100],
    [COLORS.goldenHour, 12],
    [COLORS.civilTwilight, 8],
    [COLORS.nauticalTwilight, 8],
    [COLORS.astronomicalTwilight, 8],
    [COLORS.night, 48],
  ];
  const left = (i: number) => DAY.slice(0, i).reduce((sum, [, width]) => sum + width, 0);

  let current = $state(0);
  const step = $derived(STEPS[current]);
  let dialog = $state<HTMLDialogElement>();
  let next: HTMLButtonElement;

  function go(to: number) {
    if (to === STEPS.length) dialog?.close();
    else current = to;
    next.focus(); // the button "Back" may be gone
  }
</script>

{#snippet bar(y: number, shift: number)}
  <svg x="0" {y} width="280" height="30" viewBox="0 0 280 30">
    <rect width="280" height="24" fill={COLORS.night} />
    {#each DAY as [color, width], i (i)}<rect x={left(i) + shift} {width} height="24" fill={color} />{/each}
    <rect x={76 + shift} y="22" width="150" height="8" rx="2" fill="lightgreen" />
    <rect x={88 + shift} y="22" width="92" height="8" rx="2" fill="green" />
  </svg>
{/snippet}

{#snippet icon(name: keyof typeof ICONS, x: number, active: boolean)}
  <svg {x} y="8" width="44" height="44" viewBox="0 0 44 44" opacity={active ? 1 : 0.35}>
    <rect class="button" width="44" height="44" rx="12" />
    <path transform="translate(12 12)" d={ICONS[name]} />
  </svg>
{/snippet}

<Dialog label={t(`intro.${step}.title`)} {onclose} bind:dialog class="intro">
  <p class="step">{t("intro.step", { current: current + 1, total: STEPS.length })}</p>
  <h2>{t(`intro.${step}.title`)}</h2>
  {#if step === "colors"}
    <ul>
      {#each LEGEND as [color, label] (label)}<li><i style:background={color}></i>{t(label)}</li>{/each}
    </ul>
  {:else}
    <svg class="picture" viewBox="0 0 280 60" aria-hidden="true">
      {#if step === "plan"}
        {@render bar(16, 0)}
        <g opacity="0.45">
          <path d="M120 4v52" stroke="#ff0000" stroke-width="2" />
          <circle cx="120" cy="28" r="5" fill="#ff0000" />
        </g>
        <path d="M132 28h24m-6-5l6 5-6 5" fill="none" stroke="#ff0000" stroke-width="2" />
        <path d="M170 4v52" stroke="#ff0000" stroke-width="2" />
        <circle cx="170" cy="28" r="5" fill="#ff0000" />
      {:else if step === "shared"}
        {@render bar(0, 0)}
        {@render bar(30, 34)}
        <rect class="common" x="110" width="116" height="60" />
      {:else if step === "date" || step === "now"}
        {@render icon("previousMonth", 14, step === "date")}
        {@render icon("previousDay", 66, step === "date")}
        {@render icon("now", 118, step === "now")}
        {@render icon("nextDay", 170, step === "date")}
        {@render icon("nextMonth", 222, step === "date")}
      {:else if step === "duration"}
        {@render bar(16, 0)}
        <rect class="range" x="120" y="4" width="46" height="52" />
        <path d="M166.5 4v52" stroke="#ff0000" />
        <path d="M120 4v52" stroke="#ff0000" stroke-width="2" />
        <circle cx="120" cy="28" r="5" fill="#ff0000" />
      {:else}
        {@render bar(30, 0)}
        <rect y="8" width="70" height="10" rx="5" opacity="0.8" />
        <path transform="translate(80 5)" d="M2.5 13.5l.7-3L11 2.7l2.3 2.3-7.8 7.8z" class="pencil" />
      {/if}
    </svg>
    <p>
      {t(`intro.${step}.body`, { share: t("share.title") })}
    </p>
  {/if}
  <footer>
    {#if current < STEPS.length - 1}<button class="skip" onclick={() => dialog?.close()}>{t("intro.skip")}</button>{/if}
    {#if current > 0}<button onclick={() => go(current - 1)}>{t("intro.back")}</button>{/if}
    <button class="primary" bind:this={next} onclick={() => go(current + 1)}>
      {t(current < STEPS.length - 1 ? "intro.next" : "dialog.done")}
    </button>
  </footer>
</Dialog>

<style>
  p {
    margin: 0;
    line-height: 1.5;
  }
  .step {
    margin-bottom: 4px;
    color: var(--muted);
    font-size: 13px;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 30px;
    line-height: 1.3;
  }
  i {
    flex: none;
    width: 34px;
    height: 20px;
    border-radius: 3px;
    outline: 1px solid var(--muted);
  }
  .picture {
    display: block;
    width: 100%;
    margin-bottom: 16px;
    fill: currentColor;
  }
  .button {
    fill: var(--button);
  }
  .common {
    fill: var(--common);
  }
  .range {
    fill: var(--range);
  }
  .pencil {
    fill: none;
    stroke: var(--accent);
    stroke-width: 1.5;
    stroke-linejoin: round;
  }
  .skip {
    margin-right: auto;
    padding: 0;
    background: none;
  }
</style>
