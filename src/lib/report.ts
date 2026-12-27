import { lang, t } from "./i18n/index.ts";

/** Starts an email about a problem. The user sees all its content before sending it. */
export function reportUrl(): string {
  const device = [
    `Helioporeo ${__APP_VERSION__} (${location.host}${matchMedia("(display-mode: standalone)").matches ? ", installed" : ""})`,
    navigator.userAgent,
    `${innerWidth} × ${innerHeight}, ${lang}, ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
  ];
  const body = [t("report.describe"), "", "", "", t("report.system"), ...device].join("\n");
  return `mailto:support@helioporeo.app?subject=${encodeURIComponent("Helioporeo Web")}&body=${encodeURIComponent(body)}`;
}
