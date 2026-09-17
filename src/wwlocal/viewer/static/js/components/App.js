import { html } from "../../vendor/preact-htm.mjs";
import { TopBar } from "./TopBar.js";
import { Filters } from "./Filters.js";
import { List } from "./List.js";
import { Detail } from "./Detail.js";
import { Gutter, splitStyle } from "./Gutter.js";

/** Whole page, a pure function of store state plus the current visible list. */
export function App({ state, visible }) {
  return html`
    <${TopBar} state=${state} />
    <${Filters} state=${state} />
    <div class="split" style=${splitStyle(state.prefs.listSize)}>
      <${List} state=${state} visible=${visible} />
      <${Gutter} />
      <${Detail} state=${state} />
    </div>`;
}
