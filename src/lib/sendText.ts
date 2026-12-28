/** Phones offer their apps for a text. On computers copying it is easier. */
export const canSend = matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ text: "Helioporeo" });

export async function copyText(text: string): Promise<"copied" | "failed"> {
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}

/** Opens the share menu of a phone. Copies the text where there is none. */
export async function sendText(title: string, text: string): Promise<"sent" | "copied" | "failed"> {
  if (!canSend) return copyText(text);
  try {
    await navigator.share({ title, text });
    return "sent";
  } catch (error) {
    // Nothing to do if the user has cancelled.
    return (error as Error).name === "AbortError" ? "sent" : copyText(text);
  }
}
