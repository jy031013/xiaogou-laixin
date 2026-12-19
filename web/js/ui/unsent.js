// Retry controls and the local help link for unsent messages.

import { h } from "./dom.js";
import { unsentHelp, UNSENT_TEXT, createHelperSlot } from "../core/link.js";
import { helpTarget, HELP_URL } from "./help.js";

export { createHelperSlot };

/** Opens the local help page from the window where the click happened. */
export function openRelayHelp(win = globalThis.window) {
  const [, url] = helpTarget("relay-full", { base: win?.document?.baseURI ?? globalThis.document?.baseURI ?? "" });
  win?.open?.(url, "_blank", "noopener");
}

/** The helper line for a failed message: 「噜噜中转现在太挤了，这条没发出去。…→ 怎么建」 (or the plain wording). */
export function unsentHelpEl(trouble, hosted, { cls = "div.unsent-help" } = {}) {
  const { text, link } = unsentHelp(trouble, hosted);
  return h(cls, { role: "note" }, text, link
    ? h("a.unsent-help-link", { href: HELP_URL + "#relay-full", target: "_blank", rel: "noopener",
      onclick: (e) => { e.preventDefault(); openRelayHelp(e.currentTarget.ownerDocument.defaultView ?? window); } }, UNSENT_TEXT.busyLink)
    : null);
}

/** The 「没发出去 · 重发」 button. */
export function retryButton(onResend, cls = "button.unsent-retry") {
  return h(cls, { type: "button", title: "再发一次", onclick: onResend }, UNSENT_TEXT.retry);
}

/** A short description of my message for the 传话 strip: “晚上吃啥” / ［表情］抱抱 / ❤️ 爱心 / 💧 叫 TA 喝水 … */
export function unsentLabel(m) {
  if (!m) return "";
  if (m.kind === "text") {
    const t = String(m.text ?? "").replace(/\s+/g, " ");
    return `“${t.length > 14 ? t.slice(0, 13) + "…" : t}”`;
  }
  if (m.kind === "sticker") return `［表情］${m.label ?? m.text?.replace(/^\[表情\]\s*/, "") ?? ""}`;
  if (m.kind === "poke") return "❤️ 爱心";
  if (m.kind === "visit") return "🏃 去找 TA";
  if (m.kind === "remind" && !m.ackOf) return m.remind === "stand" ? "🧍 叫 TA 动动" : "💧 叫 TA 喝水";
  if (m.ackOf) return "回 TA 的提醒";
  return "一条消息";
}
