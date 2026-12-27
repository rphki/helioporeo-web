<script lang="ts">
  /** Bar that offers to reload when a new version is ready. */
  import { onMount } from "svelte";
  import { t } from "./i18n/index.ts";
  import { onUpdateReady } from "./serviceWorker.ts";
  import { tip } from "./tips.svelte.ts";

  let reload = $state.raw<(() => void) | null>(null);

  onMount(() => onUpdateReady((r) => (reload = r)));
</script>

<div role="status">
  {#if reload}
    <div class="hint">
      <span>{t("update.available")}</span>
      <button class="primary" onclick={reload}>{t("update.reload")}</button>
      <button aria-label={t("update.dismiss")} {@attach tip({ id: "dismiss", title: t("update.dismiss") })} onclick={() => (reload = null)}>×</button>
    </div>
  {/if}
</div>

<style>
  .hint {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin: 0 6px 12px;
    padding: 8px 12px;
    border-radius: 12px;
    background: var(--panel);
    border: 1px solid var(--accent);
  }
</style>
