// SPDX-License-Identifier: AGPL-3.0-or-later
// The home page's one layout (the operator, 2026-12-04: the frozen `/?ui=a`
// went): a destination at a time. Hidden groups and home places stay
// mounted: their reads still supply the computer-wide access and lending
// controls.
import { html } from '../ui/view.js?v=__VERSION__';
import { many, once, whose } from '../question.js?v=__VERSION__';
import { counted } from '../ui/door.js?v=__VERSION__';
import { CodeView } from './code-view.js?v=__VERSION__';
/** @import { Drawn } from '../ui/view.js?v=__VERSION__' */
/** @import { State } from './home-reading.js?v=__VERSION__' */
/** @import { Group, PlaceName } from './group.js?v=__VERSION__' */
/** @import { State as GroupState, Told } from './group-reading.js?v=__VERSION__' */

// Each destination by the address's `view`: its name, as its link and
// the trail (`trail`) say it, the places it shows (`exposes`), and, of
// one no page's menu links to, the root it is under.
/** @type {Record<string, { name: string, shows: readonly string[], under?: string }>} */
const VIEWS = {
  groups: { name: 'Home', shows: ['lent', 'borrowed'] },
  computer: { name: 'This computer', shows: ['lent'] },
  share: { name: 'Share', shows: ['lent'], under: 'computer' },
  settings: { name: 'Settings', shows: ['lent', 'network', 'acts', 'connection'] },
  join: { name: 'Join or make a group', shows: ['join', 'make', 'open', 'left', 'borrowed'] },
  open: { name: 'Open a link', shows: ['open'], under: 'join' },
  make: { name: 'Make a group', shows: ['make'], under: 'join' },
  left: { name: 'Groups you left', shows: ['left'], under: 'join' },
};
// A group's page, a tab at a time, by the address's `tab`. `invite` is a press beside the tabs, not one of them.
const TABS = { apps: 'Apps', people: 'People', files: 'Files', manage: 'Manage', invite: 'Invite' };
/** @typedef {keyof typeof TABS | 'home'} Tab */
/** @param {State['q']} query @returns {Tab} */
const tabbed = ({ tab }) => (tab && Object.hasOwn(TABS, tab) ? /** @type {Tab} */ (tab) : 'apps');
// The address's view, Home unless named.
/** @param {State} state */
const atView = (state) => state.q.view ?? 'groups';
// What of a group is drawn: its tab on its own page, its apps on Home, else nothing.
/** @param {State} state @param {string} id @returns {Tab | null} */
export function drawnAs(state, id) {
  if (state.q.group) return state.q.group === id ? tabbed(state.q) : null;
  return atView(state) === 'groups' ? 'home' : null;
}
// A view's entry, undefined for an address's `view` that names none.
/** @param {string} view */
const viewOf = (view) => (Object.hasOwn(VIEWS, view) ? VIEWS[view] : undefined);
// A view's name, '' for an address's `view` that names none.
/** @param {string} view */
const titled = (view) => viewOf(view)?.name ?? '';

// A page's address: a group's, a lend's under This computer
// (`?view=computer&lend=`), or a view's.
/** @param {string | null} [view] @param {string | null} [group] @param {string | null} [lend] @param {string | null} [tab] */
export function address(view = 'groups', group = '', lend = '', tab = '') {
  if (group) return `/?${new URLSearchParams(tab ? { group, tab } : { group })}`;
  if (lend) return `/?${new URLSearchParams({ view: 'computer', lend })}`;
  return view && view !== 'groups' ? `/?${new URLSearchParams({ view })}` : '/';
}

// The lend whose own page the address opens, drawn by what-you-lend.js
// `Lending` with nothing else shown; '' on
// any other page. Each lend has a page, as each group has, so Shared by
// you stays a short list (the operator, 2026-12-05).
/** @param {State} state */
export const lendShown = (state) =>
  (!state.q.group && state.q.view === 'computer' && state.q.lend) || '';

// Whose `name` lent by `key` in group `namespace` is, as its group's lends
// were last read: "Dee’s plotter", or its name alone before.
/** @param {State} state @param {string} namespace @param {string} key @param {string} name */
const lentBy = (state, namespace, key, name) => {
  const lent = state.reads[namespace]?.told?.lends?.lent ?? [];
  const lend = lent.find((one) => one.key === key && one.name === name);
  return lend ? `${lend.person}’s ${name}` : name;
};

// The title of the lend's code the address opens (code-view.js), by its
// group, its lender's key and its name; '' on any other page.
/** @param {State} state @returns {string} */
export function codeShown(state) {
  const { group, view, namespace, key, name } = state.q;
  if (group || view !== 'code' || !namespace || !key || !name) return '';
  return `${lentBy(state, namespace, key, name)}: its code`;
}

// In no group yet, Home leads with joining, then making, what
// a newcomer came to do, then what they borrowed by a link, and the
// destinations follow them (home-page.js):
// June's first look starts at the box for the link someone sent her (the
// operator, 2026-10-26; browser::the_home_page_says_what_it_is_for). Once
// joined or made, the address says so (`?joined=`, `?made=`) and the
// groups read hold one, so the overview is as it always is.
/** @param {State} state */
export const newcomer = (state) =>
  !state.q.group && atView(state) === 'groups' && state.groups?.length === 0;

// Home, but a newcomer's.
/** @param {State} state */
export const overview = (state) => atView(state) === 'groups' && !newcomer(state);

/** @param {State} state @param {string} place */
export function exposes(state, place) {
  if (newcomer(state)) return ['join', 'make', 'borrowed'].includes(place);
  if (lendShown(state)) return place === 'lent';
  if (codeShown(state) || state.q.group) return false;
  return viewOf(atView(state))?.shows.includes(place) === true;
}

// The colour a group is drawn in on every page, one of look.css's six
// `data-colour`s, derived from its id.
/** @param {string} id */
export const colour = (id) => {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 6;
  return hash;
};
/** @param {Group} group */
const named = (group) => group.name ?? 'A group whose name cannot be read';

// Where the page the address opens sits: under which root, and its own
// name; none for a root, nor for a group's page, a step from every page,
// nor for a page not available here. No page is deeper than one under a root.
/** @param {State} state @returns {[root: string, here: string] | null} */
export function trail(state) {
  const { group, view } = state.q;
  const lend = lendShown(state);
  if (lend) return ['computer', lend];
  const code = codeShown(state);
  if (code) return ['groups', code];
  const dest = !group && view ? viewOf(view) : undefined;
  return dest?.under ? [dest.under, dest.name] : null;
}

// A group's line says what a person opens its page to learn, from what its
// section last read (group-reading.js `Told`): no read is added.
// Nothing is said until it has told; when either read failed, that is said, never the
// older answer as now's; and versions to review only when that was read.
/** @param {{ told?: Told }} props */
function Live({ told }) {
  if (!told) return null;
  const { people, lends } = told;
  if (!told.fresh || !people || !lends)
    return html`<small>This computer cannot read who is on now.</small>`;
  const [all, on] = counted(people, [], lends);
  const changed = lends.changed?.length ?? 0;
  const count = once(lends.lent).length;
  return html`<small>${on}/${all} online · ${many(count, 'app')}${changed > 0 && ` · ${changed} to review`}</small>`;
}

// Whether this person has one name in every group, so Home says it once.
/** @param {Group[]} groups */
const alike = ([first, ...rest]) =>
  Boolean(first?.person) &&
  rest.every((group) => 'older' in group || group.person === first?.person);

// Whose a group is, said only where another held here has its name.
/** @param {readonly Group[]} groups @param {Group} group */
export const apart = (groups, group) =>
  groups.filter((other) => !other.left && other.name === group.name).length > 1 && group.made
    ? ` (${whose(group.made)})`
    : '';

// The menu's groups, a line each, on every page. Who the person is in one is said only where it
// differs from the others or cannot be read; why an older one can't be is said by its section.
/** @param {{ s: State }} props */
function GroupLinks({ s: state }) {
  const groups = (state.groups ?? []).filter((group) => !group.left);
  if (groups.length === 0) return null;
  const same = alike(groups);
  const items = groups.map((group) => {
    const made = apart(groups, group);
    const here = group.person
      ? `You are ${group.person} here.`
      : 'This computer cannot say who you are here.';
    const current = state.q.group === group.id ? 'page' : undefined;
    return html`<li data-colour=${colour(group.id)}><a href=${address('groups', group.id)} aria-current=${current}>${named(group)}${made && html`<span>${made}</span>`}</a>${!same && !group.older && html`<small>${here}</small>`}<${Live} told=${state.reads[group.id]?.told} /></li>`;
  });
  return html`<ul class="group-list">${items}</ul>`;
}

// Home's top: who the person is, where that is one name, and the one way to share.
/** @param {{ groups: Group[] }} props */
function Top({ groups }) {
  const here = groups.filter((group) => !group.left);
  if (here.length === 0) return null;
  return html`<header class="top"><p>${alike(here) && `You are ${here[0]?.person} here.`}</p><a class="share" href=${address('share')}>Share from this computer</a></header>`;
}

// What waits on the person in a group, each with its way to where it is settled: a tab hides what
// is not its own, so what needs them is said above the tabs. Who asks to join is drawn there itself (`asks`).
/** @param {GroupState | undefined} read */
const pending = (read) => read?.told?.lends?.changed?.length ?? 0;
/** @param {GroupState | undefined} read @param {Group} group */
function waits(read, { id, removed, offered, conflicts }) {
  if (removed) return [];
  const changes = pending(read);
  const files = conflicts?.length ?? 0;
  return [
    changes > 0 &&
      html`<a href=${`${address('settings')}&review=${encodeURIComponent(id)}`}>${changes} ${changes === 1 ? 'app has a new version' : 'apps have new versions'} you can review.</a> Your current versions keep running.`,
    offered?.to_you &&
      html`<a href=${address('groups', id, '', 'manage')}>${offered.person ?? 'Someone'} handed you the order of removals.</a> It is yours once you accept it.`,
    files > 0 &&
      html`<a href=${address('groups', id, '', 'files')}>${many(files, 'file was', 'files were')} changed in two places.</a> svrngs kept every version.`,
  ].filter(Boolean);
}

/** @param {{ read?: GroupState, g: Group }} props */
export const Notice = ({ read, g: group }) =>
  waits(read, group).map((said) => html`<p class="grouped-notice">${said}</p>`);

// The same of every group, for Home's Needs you (what-you-lend.js `Needs`).
/** @param {State} state */
export const notices = (state) =>
  (state.groups ?? [])
    .filter((group) => !group.left && waits(state.reads[group.id], group).length > 0)
    .map(
      (group) =>
        html`<li><strong>${named(group)}</strong><${Notice} read=${state.reads[group.id]} g=${group} /></li>`,
    );

/** @param {{ s: State }} props */
function Context({ s: state }) {
  const groups = /** @type {Group[]} */ (state.groups);
  // A group's own page has its banner; only one this computer is not in says so here.
  if (state.q.group)
    return (
      !groups.some((group) => group.id === state.q.group && !group.left) &&
      html`<p class="bad">Group unavailable. <a href=${address('left')}>Groups you left</a>.</p>`
    );
  const view = atView(state);
  if (codeShown(state)) return null;
  if (!viewOf(view))
    return html`<p class="bad">This page is not available. Choose a destination from the menu.</p>`;
  // A lend's page is headed by its line, which `Lending` draws.
  if (view === 'groups') return html`<${Top} groups=${groups} />`;
  if (['computer', 'settings', 'join'].includes(view))
    return !lendShown(state) && html`<h1>${titled(view)}</h1>`;
  if (view === 'left' && !groups.some((group) => group.left))
    return html`<p>You have no groups you left on this computer.</p>`;
  return null;
}

/** @param {{ s: State }} props */
export function Navigation({ s: state }) {
  // The page the address opens: a group's, a lend's, or a view's.
  const at = (state.q.group && 'group') || (lendShown(state) && 'lend') || atView(state);
  // A page under a root lights its root, which its breadcrumb leads back to.
  // Its breadcrumb separators are look.css's, never read.
  const crumb = trail(state);
  const here = crumb?.[0] ?? at;
  const rest =
    (state.groups ?? []).length > 0 ? ['join', 'computer', 'settings'] : ['computer', 'settings'];
  /** @param {string} view */
  const link = (view) =>
    html`<a href=${address(view)} aria-current=${here === view ? 'page' : undefined}>${titled(view)}</a> `;
  return html`
    <nav class="grouped-nav" aria-label="Your groups" data-view=${at}>
      <p>${link('groups')}</p>
      <${GroupLinks} s=${state} />
      <p>${rest.map(link)}</p>
    </nav>
    ${crumb && html`<nav class="trail" aria-label="Breadcrumb"><ol><li><a href=${address(crumb[0])}>${titled(crumb[0])}</a></li><li aria-current="page">${crumb[1]}</li></ol></nav>`}
    <${Context} s=${state} />
  `;
}

// The destinations, but a newcomer's (`Later`), then, in no group, that
// it is so: where joining and making are, their own headings say. A lend's
// code, when the address opens it, under them.
/** @param {{ s: State }} props */
export function Choices({ s: state }) {
  const code = codeShown(state);
  const first = state.q.view === 'share' && state.groups?.length === 0;
  return html`
    ${!newcomer(state) && html`<${Navigation} s=${state} />`}
    ${code && html`<${CodeView} s=${state} title=${code} />`}
    ${state.groups?.length === 0 && html`<p class="none">You’re in no group yet.${first && html` <a href="/">Join or make a group</a>`}</p>`}
  `;
}

// A newcomer's destinations, after joining and making (`newcomer`).
/** @param {{ s: State }} props */
export const Later = ({ s: state }) => newcomer(state) && html`<${Navigation} s=${state} />`;

/** @param {{ g?: Group }} props */
export function ArrivalLinks({ g: group }) {
  return html`<p>${group && html`<a href=${address('groups', group.id)}>Continue to ${group.name ?? 'your group'}</a> `}<a href="/">Home</a></p>`;
}

// Every place stays mounted under each tab, as its reads supply the others; a tab hides the rest.
// Keep the two sources of apps distinct. People is the focus target after removal.
/** @param {{ tab: Tab, draw: (names: readonly PlaceName[]) => Drawn, s: Pick<import('./group-reading.js?v=__VERSION__').State, 'id'> }} props */
export function GroupPlaces({ tab, draw, s: { id } }) {
  const home = tab === 'home';
  const share = `${address('share')}&${new URLSearchParams({ for: id })}`;
  // A group's tabs, and Invite beside them, each an ordinary link, so Back and refresh keep the one chosen.
  const tabs = Object.entries(TABS).map(
    ([key, name]) =>
      html`<a class=${key === 'invite' ? 'invite' : undefined} href=${address('groups', id, '', key === 'apps' ? '' : key)} aria-current=${key === tab ? 'page' : undefined}>${name}</a> `,
  );
  return html`
    ${draw(['asks'])}
    ${!home && html`<nav class="tabs" aria-label="This group">${tabs}</nav>`}
    <div class="shared" hidden=${!home && tab !== 'apps'}>
      <header hidden=${home}><h2>Shared apps</h2><a class="share" href=${share}>Share from this computer</a></header>
      <details class="group-place" hidden=${home}><summary>Add an app</summary><p>Everyone in this group can open these apps. Add your own under Files → apps, one folder per app with its index.html.</p>${draw(['shelf'])}</details>
      ${draw(['index'])}
    </div>
    <div class="members" hidden=${tab !== 'people'}>
      <h2 id=${`people-${id}`} tabindex="-1">People</h2>
      ${draw(['people', 'removals', 'visits'])}
    </div>
    <div class="files" hidden=${tab !== 'files'}><h2>Shared files</h2>${draw(['folder'])}</div>
    <div class="inviting" hidden=${tab !== 'invite'}><h2>Invite</h2>${draw(['links'])}</div>
    <div class="managing" hidden=${tab !== 'manage'}><h2>Manage this group</h2>${draw(['show', 'leave'])}</div>
  `;
}
