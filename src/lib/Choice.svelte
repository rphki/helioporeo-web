<script lang="ts" generics="T extends string | number">
  /** A few options next to each other, one of them chosen. */
  let { label, options, value, onchange }: {
    label: string;
    options: { value: T; label: string }[];
    value: T;
    onchange: (value: T) => void;
  } = $props();

  const name = $props.id();
</script>

<fieldset>
  <legend>{label}</legend>
  <div>
    {#each options as option (option.value)}
      <label>
        <input type="radio" {name} checked={option.value === value} onchange={() => onchange(option.value)} />
        <span>{option.label}</span>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    margin-bottom: 8px;
    padding: 0;
    font-weight: 600;
  }
  div {
    display: flex;
    gap: 2px;
    padding: 2px;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--bg);
  }
  label {
    position: relative;
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 2px 6px;
    border-radius: 10px;
    font-size: 14px;
    line-height: 1.2;
    text-align: center;
  }
  label:has(:checked) {
    background: var(--button);
    font-weight: 600;
  }
  label:has(:focus-visible) {
    outline: 2px solid var(--accent);
  }
  /* Only its label is seen. It stays there for the keyboard and for screen readers. */
  input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
  }
</style>
