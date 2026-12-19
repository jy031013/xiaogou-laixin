// The in-page link between the 客厅 controller and its panel / Document PiP views.
// Messages are cloned so each endpoint owns its data.
//
//   controller → views   {type: "state", snap} · {type: "room", slot, pos} · {type: "enter" | "leave", slot}
//                        {type: "bubble", slot, text? | stickerId? | emoji?} · {type: "wave", slots} · {type: "act", slot, action}
//   views → controller   {type: "hello", view} · {type: "bye", view} · {type: "ping", view} · {type: "collapse", view, collapsed}
//                        {type: "drag", x, y} · {type: "drop", x} · {type: "emote", emote}
//                        {type: "text", text, to?} · {type: "sticker", stickerId, to?} · {type: "poke", to?}
//                        {type: "gather"} · {type: "gatherReply", of, answer} · {type: "openSettings"} · {type: "popout"}
//                        {type: "input"} (the person used this view: the seat rule's activeAt)

const clone = (m) => (typeof structuredClone === "function" ? structuredClone(m) : JSON.parse(JSON.stringify(m)));

/** Two connected endpoints in one page. Delivery is async (like postMessage) and cloned. */
export function localPair() {
  const make = () => ({ fns: new Set(), closed: false, peer: null });
  const a = make(), b = make();
  a.peer = b; b.peer = a;
  const endpoint = (self) => ({
    post(msg) {
      if (self.closed || self.peer.closed) return;
      const copy = clone(msg);
      queueMicrotask(() => { if (!self.peer.closed) for (const fn of [...self.peer.fns]) fn(copy); });
    },
    onMessage(fn) { self.fns.add(fn); return () => self.fns.delete(fn); },
    close() { self.closed = true; self.fns.clear(); },
  });
  return [endpoint(a), endpoint(b)];
}
