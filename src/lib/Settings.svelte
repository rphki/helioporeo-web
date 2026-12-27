<script lang="ts">
  /** Dialog with the steps of the needle and the backup of places and groups. */
  import Choice from "./Choice.svelte";
  import Dialog from "./Dialog.svelte";
  import { t, type MessageKey } from "./i18n/index.ts";
  import { readBackup, type Backup, type Library } from "./library.svelte.ts";
  import { STEPS, type Planner } from "./planner.svelte.ts";

  let { planner, library, onclose }: { planner: Planner; library: Library; onclose: () => void } = $props();

  let dialog = $state<HTMLDialogElement>();
  let files: HTMLInputElement;
  /** Read from a file, but not used before the user agrees. */
  let backup = $state.raw<Backup | null>(null);
  let message = $state<MessageKey | null>(null);

  const steps = [
    { value: STEPS[0] as number, label: t("settings.halfHours") },
    { value: STEPS[1] as number, label: t("settings.quarterHours") },
  ];

  function saveFile() {
    const url = URL.createObjectURL(new Blob([library.backup()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `helioporeo-${planner.today}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  async function openFile() {
    const text = await files.files?.[0]?.text().catch(() => "");
    files.value = ""; // so that the same file can be chosen again
    if (text === undefined) return;
    backup = readBackup(text);
    message = backup ? null : "backup.invalid";
  }

  function replace() {
    if (backup) library.restore(backup);
    backup = null;
    message = "backup.done";
  }
</script>

<Dialog label={t("settings.title")} {onclose} bind:dialog>
  <h2>{t("settings.title")}</h2>
  <Choice label={t("settings.steps")} options={steps} value={planner.stepMinutes} onchange={(value) => (planner.stepMinutes = value)} />
  <h3>{t("backup.title")}</h3>
  {#if backup}
    <p>
      {t("backup.confirm", { home: backup.home.name, groups: backup.groups.map((g) => g.name || t("group.new")).join(", ") || "–" })}
    </p>
    <div class="buttons">
      <button onclick={() => (backup = null)}>{t("dialog.cancel")}</button>
      <button class="primary" onclick={replace}>{t("backup.replace")}</button>
    </div>
  {:else}
    <p>{t("backup.about")}</p>
    <div class="buttons">
      <button onclick={saveFile}>{t("backup.save")}</button>
      <button onclick={() => files.click()}>{t("backup.open")}</button>
    </div>
  {/if}
  <p role="status">{message ? t(message) : ""}</p>
  <input bind:this={files} type="file" accept=".json,application/json" hidden onchange={openFile} />
  {#if !backup}
    <footer><button class="primary" onclick={() => dialog?.close()}>{t("dialog.done")}</button></footer>
  {/if}
</Dialog>

<style>
  p {
    margin: 0 0 12px;
    line-height: 1.45;
  }
  [role="status"] {
    margin: 12px 0 0;
  }
  .buttons {
    display: flex;
    gap: 8px;
  }
  .buttons button {
    flex: 1;
    min-height: 44px;
  }
</style>
