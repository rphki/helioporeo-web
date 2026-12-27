<script lang="ts">
  /** Dialog with settings, the backup of places and groups, and help. */
  import Choice from "./Choice.svelte";
  import Dialog from "./Dialog.svelte";
  import { browserLang, chooseLang, chosenLang, langName, languages, t, type Lang, type MessageKey } from "./i18n/index.ts";
  import { download } from "./download.ts";
  import { readBackup, type Backup, type Library } from "./library.svelte.ts";
  import { tips } from "./tips.svelte.ts";
  import { reportUrl } from "./report.ts";
  import { STEPS, type Planner } from "./planner.svelte.ts";

  let { planner, library, onintro, onclose }: { planner: Planner; library: Library; onintro: () => void; onclose: () => void } = $props();

  let dialog = $state<HTMLDialogElement>();
  let files: HTMLInputElement;
  /** Read from a file, but not used before the user agrees. */
  let backup = $state.raw<Backup | null>(null);
  let message = $state<MessageKey | null>(null);

  /** Touch screens have no tooltips. */
  const hasTips = matchMedia("(any-hover: hover)").matches;
  const onOff = [
    { value: "on", label: t("settings.on") },
    { value: "off", label: t("settings.off") },
  ];

  const steps = [
    { value: STEPS[0] as number, label: t("settings.halfHours") },
    { value: STEPS[1] as number, label: t("settings.quarterHours") },
  ];

  function saveFile() {
    download(new File([library.backup()], `helioporeo-${planner.today}.json`, { type: "application/json" }));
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
  <h3><label for="language">{t("settings.language")}</label></h3>
  <div class="select">
    <select id="language" value={chosenLang ?? ""} onchange={(e) => chooseLang((e.currentTarget.value || null) as Lang | null)}>
      <option value="">{t("settings.automatic")} ({langName(browserLang)})</option>
      {#each languages as l (l)}<option value={l} lang={l}>{langName(l)}</option>{/each}
    </select>
    <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" /></svg>
  </div>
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
  <h3>{t("settings.help")}</h3>
  <div class="buttons">
    <button
      onclick={() => {
        dialog?.close();
        onintro();
      }}>{t("settings.intro")}</button
    >
    <a class="button" href={reportUrl()}>{t("report.open")}</a>
  </div>
  {#if hasTips}
    <div class="tips">
      <Choice label={t("settings.tips")} options={onOff} value={tips.off ? "off" : "on"} onchange={(value) => (tips.off = value === "off")} />
    </div>
    {#if tips.someUnderstood && !tips.off}
      <div class="buttons"><button onclick={() => tips.showAll()}>{t("settings.showTips")}</button></div>
    {/if}
  {/if}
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
  .tips {
    margin: 20px 0 8px;
  }
  .buttons > * {
    flex: 1;
    min-height: 44px;
  }
  .select {
    position: relative;
  }
  select {
    appearance: none;
    width: 100%;
    height: 44px;
    padding: 0 40px 0 12px;
    border: 1px solid var(--border);
    border-radius: 10px;
    font: inherit;
    font-size: 16px;
    color: var(--text);
    background: var(--bg);
  }
  .select svg {
    position: absolute;
    top: 15px;
    right: 18px;
    width: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    pointer-events: none;
  }
</style>
