<script lang="ts">
  /** Bar that offers to reload when a new version is ready. */
  import { onMount } from "svelte";
  import { t } from "./i18n/index.ts";
  import { onUpdateReady } from "./serviceWorker.ts";

  let reload = $state.raw<(() => void) | null>(null);

  onMount(() => onUpdateReady((r) => (reload = r)));
</script>

<div role="status">
  {#if reload}
    <div class="hint">
      <span>{t("update.available")}</span>
      <button class="primary" onclick={reload}>{t("update.reload")}</button>
      <button aria-label={t("update.dismiss")} title={t("update.dismiss")} onclick={() => (reload = null)}>×</button>
    </div>
  {/if}
</div>

<style>
  .hint {
    position: fixed;
    inset: auto 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px calc(12px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom))
      calc(12px + env(safe-area-inset-left));
    background: var(--panel);
    border-top: 1px solid var(--accent);
  }
</style>
