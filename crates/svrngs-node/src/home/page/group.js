// SPDX-License-Identifier: AGPL-3.0-or-later
// One group's section on the home page: its heading, in the group's
// colour, whose it is, how this computer meets it, and below, once this
// computer can read who is in it, the section as read (`GroupRead`), from
// its reads as HOME keeps them (group-reading.js), each feature's in its
// place (PLACES), from home/page/<file>.js. web/tests/fallback.test.mjs
// draws `Group` with no DOM, so it holds no hook. The types here are the
// group's as /v1/groups, /v1/rail/people and /v1/lends answer, which each
// feature's place is drawn with.
import { html } from '../ui/view.js?v=__VERSION__';
import { whose } from '../question.js?v=__VERSION__';
import { unasked } from './group-reading.js?v=__VERSION__';
import { address, apart, colour, GroupPlaces, Notice } from './grouped.js?v=__VERSION__';
/** @import { Drawn } from '../ui/view.js?v=__VERSION__' */
/** @import { Tab } from './grouped.js?v=__VERSION__' */
/** @import { Lend, Named, Removal, PeopleRow, Shelved } from '../question.js?v=__VERSION__' */
/** @import { Visitor } from '../ui/visitors.js?v=__VERSION__' */
/** @import { Change } from '../ui/changes.js?v=__VERSION__' */
/** @import { State } from './group-reading.js?v=__VERSION__' */

/** @import * as Contract from '../contract.js?v=__VERSION__' */
// A group as /v1/groups answers it, the group `g` each feature's place is drawn for; a file with several versions; who
// is visiting; its people: each the app contract's (contract/svrngs.yaml). A `null` of a group's is what this computer
// cannot read of it, which a place says, never reads as none.
/** @typedef {Contract.Group} Group */
/** @typedef {Contract.Conflict} Conflict */
/** @typedef {Contract.Visit} Visit */
/** @typedef {Contract.People} People */

/**
 * A lend as /v1/lends lists it, at its origin here, with what svrngs's own
 * pages read of it (question.js `Lend`).
 * @typedef {Lend & { origin: string }} Lent
 */

/**
 * What the group's people lend, as /v1/lends answers: the app contract's
 * `Lends`, each lend as svrngs's own pages read it.
 * @typedef {Omit<Contract.Lends, 'lent'> & { lent: Lent[] }} Lends
 */

// That this computer reaches a group the backup way, by surface.rs's
// `fallback` (relay fallbacks; n0-emergency; self-host), and that there is
// nothing to do; which way is the trace's (tiers.rs), never a person's
// (#25).
/** @type {Record<NonNullable<Group['fallback']>, (name: string) => string>} */
const BACKUP = {
  unanswered: (name) =>
    `Reaching ${name} another way for now. Nothing to do: it switches back by itself.`,
  fallback: (name) => `Phones reach ${name} another way for now. Nothing to do.`,
  emergency: (name) =>
    `Reaching ${name} through the backup for now. Nothing to do: it switches back by itself.`,
};

/**
 * What each place of a group's section is drawn with: the group, its
 * reads, HOME's `dispatch`, this computer's key, every group with its own
 * reads by its id, and the group just joined here, by name (`?joined=`).
 * @typedef {object} PlaceProps
 * @property {Group} g
 * @property {State} s
 * @property {Home} home
 * @property {string} me
 * @property {Group[]} groups
 * @property {Record<string, State>} reads
 * @property {string} [joined]
 */

/**
 * HOME's `dispatch`, which each place may tell: a message by its type,
 * with what it carries.
 * @typedef {(message: { type: string, [field: string]: unknown }) => void} Home
 */

/**
 * A group's section's props: the group, its reads as HOME keeps them, each
 * place's view by its name (PLACES), and the rest each place is drawn with.
 * @typedef {object} GroupProps
 * @property {Group} g
 * @property {State} [s] its reads, which HOME keeps for each group whose
 *   section is drawn as read (group-reading.js `awaited`)
 * @property {Partial<Record<PlaceName, (props: PlaceProps) => Drawn>>} places
 * @property {Home} home
 * @property {string} me
 * @property {Group[]} groups
 * @property {Record<string, State>} reads
 * @property {string} [joined]
 * @property {Tab | null} [tab] what of it is drawn (grouped.js `drawnAs`), its apps unless given; none hides it
 */

// Each place of a group's section, in the order it draws them: the index,
// its people, its folder, who asks to join, the links made here, leaving, removals, who is
// visiting, the shelf, and its link to a screen (`show`). A file that
// draws nothing draws nothing here.
export const PLACES = /** @type {const} */ ([
  'index',
  'people',
  'folder',
  'asks',
  'links',
  'leave',
  'removals',
  'visits',
  'shelf',
  'show',
]);

/** @typedef {(typeof PLACES)[number]} PlaceName */

// Until its people are first read, which each place drawn from them waits
// on, the section says it is being read, where its heading stood alone
// once a group was made or joined (the operator, 2026-11-03: "things
// should show as loading until they're loaded"; svrn-docs rings/demo/runs/webkit-wall/
// 2026-11-03/home-group-gate-2.txt). Read again, it keeps what it drew.
/** @param {GroupProps & { s: State }} props */
function GroupRead({ places, tab, ...drawnWith }) {
  const { g: group, s: state } = drawnWith;
  const name = group.name ?? 'this group';
  const first = state.at.people === 'reading' && !state.people;
  const unread = state.at.people === 'unread' || state.at.lends === 'unread';
  /** @param {readonly PlaceName[]} names */
  const drawn = (names) =>
    names.map((place) => places[place] && html`<${places[place]} ...${drawnWith} />`);
  return html`
    ${first && html`<p class="said">Reading ${name}…</p>`}
    <${GroupPlaces} tab=${tab ?? 'apps'} draw=${drawn} s=${state} />
    ${unread && html`<p>This computer cannot read what ${name} lends: ${state.why}</p>`}
  `;
}

// Below a group's heading: an older svrngs made it, who is in it could not
// be read, this person was removed from it, so nothing is read, or the
// section as read, from its reads as HOME keeps them (home-reading.js
// `readEach`), or as not yet asked until HOME has asked them.
/**
 * @param {Group} group
 * @param {string} name
 * @param {Omit<GroupProps, 'g'>} props
 */
function below(group, name, props) {
  if (group.older) return html`<p>${group.older}</p>`;
  if (group.removed === null) return html`<p>This computer could not read who is in ${name}.</p>`;
  if (group.removed)
    return html`<p>You are no longer in ${name}. What you already have stays on this computer; nothing new reaches it.</p>`;
  return html`<${GroupRead} g=${group} ...${props} s=${props.s ?? unasked(group.id)} />`;
}

// A group's heading: on Home its name, a link to its page; there its banner, an h1, as no other
// heading is above it (look.css hides `#intro`), so the tabs' headings under it step from h2.
/** @param {Pick<GroupProps, 'g' | 'tab' | 'groups'>} props */
function heading({ g: group, tab, groups }) {
  const said = group.name ?? 'A group whose name this computer cannot read';
  if (tab === 'home') {
    const whom = apart(groups, group);
    return html`<h2><a href=${address('groups', group.id)}>${said}</a>${whom && html`<small>${whom}</small>`}</h2>`;
  }
  const made = group.made && html`<small> (${whose(group.made)})</small>`;
  return html`<h1 class=${said.length > 24 ? 'long' : undefined}>${said}${made}</h1>`;
}

// The section, in its group's colour (look.css `data-colour`): its heading, what needs the person
// under it, then the tab the address names. How it is reached is under Manage, and under a group
// that cannot be read, which has no tabs, where it stops them, closed at first: how it reaches
// the group is not what a person came to do (docs/APP_ACCESS_AND_STOP.md A3).
/** @param {GroupProps} props */
export function Group({ g: group, ...props }) {
  const name = group.name ?? 'this group';
  const { tab } = props;
  const tabless = tab !== 'home' && (Boolean(group.older) || group.removed !== false);
  return html`
    <section id=${`group-${group.id}`} data-colour=${colour(group.id)} hidden=${tab === null}>
      ${heading({ g: group, tab, groups: props.groups })}
      ${tab && tab !== 'home' && html`<${Notice} read=${props.s} g=${group} />`}
      ${below(group, name, props)}
      ${(tab === 'manage' || tabless) && group.fallback && html`<details class="said"><summary>Connection details</summary><p>${BACKUP[group.fallback](name)}</p></details>`}
    </section>
  `;
}
