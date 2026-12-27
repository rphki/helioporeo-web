<script lang="ts">
  /** Explains planning at the bar under the mouse, until the user has understood it. */
  import { t } from "./i18n/index.ts";
  import TipCard from "./TipCard.svelte";
  import { tips } from "./tips.svelte.ts";

  let { bar, x }: { bar: Element; x: number } = $props();
</script>

<TipCard anchor={bar} {x} tip={{ title: t("intro.plan.title"), text: t("tip.bar"), keys: ["← →"] }}>
  <label><input type="checkbox" onchange={() => (tips.understood = true)} />{t("tip.understood")}</label>
</TipCard>

<style>
  label {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 4px -12px -10px;
    padding: 6px 12px 10px;
    cursor: pointer;
  }
  input {
    width: 15px;
    height: 15px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
