// Help is shipped alongside each desktop web deployment.
import { h } from "./dom.js";
export const HELP_URL = "help.html";
export function helpTarget(section = "", { base = "" } = {}) {
  return ["tab", new URL(`help.html${section ? `#${section}` : ""}`, base).href];
}
export function helpButton(text = "帮助", section = "", cls = "button.pill-btn") {
  return h(cls, { type: "button", onclick: (e) => {
    const win = e.currentTarget.ownerDocument.defaultView ?? window;
    const [, url] = helpTarget(section, { base: document.baseURI });
    win.open(url, "_blank", "noopener");
  } }, text);
}
