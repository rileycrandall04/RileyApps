export const isKiosk = (): boolean =>
  new URLSearchParams(window.location.search).get("kiosk") === "true";
