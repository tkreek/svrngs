// SPDX-License-Identifier: AGPL-3.0-or-later
// "This computer’s svrngs": what UPDATE (update.js) says, its one button
// when the page offers a new one, and the page’s word for each answer. It
// is drawn above the groups, so a new svrngs is seen as the page opens, and
// says nothing while it is current or before it has asked. A check that
// could not be judged is said, with Try again, which stays in place, said
// busy, while the check it asked for runs, so the focus stays on it.
// Below it, when svrngs is not at its chosen port this run, home.rs `elsewhere`'s line.
import { html, useEffect, useMachine, useState } from '../ui/view.js?v=__VERSION__';
import { Copy } from '../ui/copy.js?v=__VERSION__';
import { get } from './routes.js?v=__VERSION__';
import { START, UPDATE } from './update.js?v=__VERSION__';
/** @import { State } from './update.js?v=__VERSION__' */
/** @import { Drawn } from '../ui/view.js?v=__VERSION__' */

/** @type {Partial<Record<State['at']['update'], (why?: string) => string>>} */
const SAID = {
  available: () =>
    'A new svrngs is ready. It comes from the page this computer was installed from, and is checked against the svrngs release key’s signature before it replaces this one.',
  held: (why = '') => why,
  updating: () => 'Updating svrngs. This page restarts it when the new one is in place.',
  updated: () => 'Updated. Restarting svrngs…',
  stuck: () =>
    'Updated. If this page does not come back, open svrngs from Start, Applications, or your applications menu.',
  refused: (why = 'the page’s answer could not be used') =>
    `The update did not finish: ${why.replace(/\.$/, '')}.`,
  unread: (why = 'the page did not answer') => `Couldn’t check for updates: ${why}.`,
  rechecking: () => 'Checking for updates…',
};

export function Update() {
  const [state, send] = useMachine('UPDATE', UPDATE, { at: { update: 'checking' } }, START);
  // Where svrngs is, said once as the page opens: GET /port's line, or none at
  // the shared port. Unread, the line is not drawn; svrngs's other reads say so.
  const [port, setPort] = useState(/** @type {{ said: string, run: string } | null} */ (null));
  useEffect(() => void get('/port').then(setPort, () => setPort(null)), []);
  const at = state.at.update;
  const words = SAID[at]?.(state.why);
  if (words === undefined && !port) return false;
  return html`
    <section id="update">
      <h2>This computer’s svrngs</h2>
      ${port && html`<p id="port">${port.said} <code>${port.run}</code> <${Copy} text=${port.run} words=${{ copy: 'Copy the command', copied: 'Copied.' }} /></p>`}
      ${words !== undefined && html`<p aria-live="polite">${words}</p>`}
      ${
        ['available', 'refused'].includes(at) &&
        html`
        <p>
          <button onClick=${() => send({ type: 'update' })}>${at === 'refused' ? 'Try again' : 'Update and restart'}</button>
          <button onClick=${() => send({ type: 'later' })}>Later</button>
        </p>
      `
      }
      ${
        ['unread', 'rechecking'].includes(at) &&
        html`<p><button aria-disabled=${at === 'rechecking' ? 'true' : 'false'} onClick=${() => send({ type: 'retry' })}>Try again</button></p>`
      }
    </section>
  `;
}

/** @type {{ update: () => Drawn }} */
export const view = { update: Update };
