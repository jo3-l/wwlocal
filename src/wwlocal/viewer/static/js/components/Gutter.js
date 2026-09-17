import { html } from "../../vendor/preact-htm.mjs";
import * as store from "../store.js";

// The bar between the list and the detail. Dragging it resizes the list pane; the size is written
// to the .split element's CSS variables live and committed to prefs on release (one re-render,
// not one per pointer move). Double-click resets; arrow keys nudge when it has focus.

const MIN = 200;          // px the list keeps
const MIN_DETAIL = 320;   // px the detail keeps
const STEP = 24;

/** Which way the split runs right now (style.css stacks the panes under 900px). */
const axis = split => getComputedStyle(split).gridTemplateColumns.split(" ").length > 1 ? "w" : "h";

const clamp = (px, split, ax) => {
  const total = ax === "w" ? split.clientWidth : split.clientHeight;
  return Math.max(MIN, Math.min(total - MIN_DETAIL, px));
};

/** Inline style for .split: only the axes the user has actually dragged. */
export function splitStyle(listSize = {}) {
  const s = {};
  if (listSize.w) s["--list-w"] = listSize.w + "px";
  if (listSize.h) s["--list-h"] = listSize.h + "px";
  return s;
}

function onPointerDown(e) {
  if (e.button !== 0) return;
  const gutter = e.currentTarget, split = gutter.parentElement, ax = axis(split);
  const list = split.firstElementChild;
  const start = ax === "w" ? e.clientX : e.clientY;
  const size0 = ax === "w" ? list.offsetWidth : list.offsetHeight;
  let size = size0;
  gutter.setPointerCapture(e.pointerId);
  gutter.classList.add("drag");
  document.body.classList.add("resizing-" + ax);
  const move = ev => {
    size = clamp(size0 + ((ax === "w" ? ev.clientX : ev.clientY) - start), split, ax);
    split.style.setProperty(ax === "w" ? "--list-w" : "--list-h", size + "px");
  };
  const up = () => {
    gutter.removeEventListener("pointermove", move);
    gutter.classList.remove("drag");
    document.body.classList.remove("resizing-" + ax);
    store.setListSize(ax, size);
  };
  gutter.addEventListener("pointermove", move);
  gutter.addEventListener("pointerup", up, { once: true });
  gutter.addEventListener("pointercancel", up, { once: true });
  e.preventDefault();
}

function onKeyDown(e) {
  const split = e.currentTarget.parentElement, ax = axis(split), list = split.firstElementChild;
  const size = ax === "w" ? list.offsetWidth : list.offsetHeight;
  const grow = ax === "w" ? "ArrowRight" : "ArrowDown", shrink = ax === "w" ? "ArrowLeft" : "ArrowUp";
  if (e.key === grow) store.setListSize(ax, clamp(size + STEP, split, ax));
  else if (e.key === shrink) store.setListSize(ax, clamp(size - STEP, split, ax));
  else if (e.key === "Home" || e.key === "Enter") store.setListSize(ax, null);
  else return;
  e.preventDefault();
}

export function Gutter() {
  return html`<div class="gutter" role="separator" tabindex="0" aria-label="Resize list pane"
    title="Drag to resize · double-click to reset"
    onPointerDown=${onPointerDown}
    onDblClick=${e => store.setListSize(axis(e.currentTarget.parentElement), null)}
    onKeyDown=${onKeyDown} />`;
}
