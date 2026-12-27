<script lang="ts">
  /** One day at one place: night, twilights, golden hour and daylight from left to right. */
  import type { DayWindow } from "@rphki/datetime-utils";
  import { sunSegments, type SunPhase } from "@rphki/suncalc-utils";

  let { lat, lon, day, now }: { lat: number; lon: number; day: DayWindow; now: number } = $props();

  const COLORS: Record<SunPhase, string> = {
    night: "#000000",
    astronomicalTwilight: "#01019e",
    nauticalTwilight: "#0000ff",
    civilTwilight: "#74cced",
    sunrise: "#ff5500",
    sunset: "#ff5500",
    goldenHour: "#ffa500",
    day: "#e0d000",
  };

  const percent = (at: number) => ((at - day.start) / (day.end - day.start)) * 100;
  // A gradient with hard stops needs a single element for the whole bar.
  const gradient = $derived(
    sunSegments(lat, lon, day.start, day.end)
      .map((s) => `${COLORS[s.phase]} ${percent(s.start)}% ${percent(s.end)}%`)
      .join(", "),
  );
</script>

<div class="bar" style:background="linear-gradient(to right, {gradient})">
  {#if now >= day.start && now < day.end}<span style:left="{percent(now)}%"></span>{/if}
</div>

<style>
  .bar {
    position: relative;
    height: 28px;
    border: 1px solid var(--muted);
    border-radius: 4px;
  }
  span {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ff0000;
    transform: translate(-50%, -50%);
  }
</style>
