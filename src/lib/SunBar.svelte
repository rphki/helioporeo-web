<script lang="ts">
  /**
   * One day at one place: night, twilights, golden hour and daylight from left to right, with phone
   * and office hours along the lower edge.
   */
  import type { Interval } from "@rphki/datetime-utils";
  import { sunSegments, type SunPhase } from "@rphki/suncalc-utils";
  import { officeHours, phoneHours } from "./hours.ts";
  import type { Place } from "./places.ts";

  let { place, day, now }: { place: Place; day: Interval; now: number } = $props();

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
  const position = ({ start, end }: Interval) => `left: ${percent(start)}%; right: ${100 - percent(end)}%`;

  // A gradient with hard stops needs a single element for the whole bar.
  const gradient = $derived(
    sunSegments(place.lat, place.lon, day.start, day.end)
      .map((s) => `${COLORS[s.phase]} ${percent(s.start)}% ${percent(s.end)}%`)
      .join(", "),
  );
  const phone = $derived(phoneHours(day, place.timeZone));
  const office = $derived(officeHours(day, place.timeZone));
</script>

<div class="bar" style:background="linear-gradient(to right, {gradient})">
  {#each phone as hours (hours.start)}<i class="phone" style={position(hours)}></i>{/each}
  {#each office as hours (hours.start)}<i class="office" style={position(hours)}></i>{/each}
  {#if now >= day.start && now < day.end}<b style:left="{percent(now)}%"></b>{/if}
</div>

<style>
  /* An outline takes no space: positions in the bar and in the marks across all bars stay the same. */
  .bar {
    position: relative;
    height: 28px;
    border-radius: 3px;
    outline: 1px solid var(--muted);
  }
  i {
    position: absolute;
    bottom: -3px;
    height: 5px;
    border-radius: 2px;
  }
  .phone {
    background: green;
  }
  .office {
    background: lightgreen;
  }
  b {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ff0000;
    transform: translate(-50%, -50%);
  }
</style>
