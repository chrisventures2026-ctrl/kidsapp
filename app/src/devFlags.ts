/**
 * Developer and demo switch: open every week for testing and stakeholder demos.
 *
 *   ?unlock=all   turn it on (remembered on this device, so in-app navigation and reloads keep it)
 *   ?unlock=off   turn it off again
 *
 * While it is on:
 *  - weeks ahead of the child are 'open' instead of fog (PathMap, WeekStop),
 *  - "one new lesson a day" and the session timer do not stop play,
 *  - the "Coming up" / "Earlier on the path" strip moves the child to that division, so all 96 weeks are reachable
 *    from one profile.
 * Nothing about a child's progress changes; the flag itself is one localStorage key, not child data.
 * Note: an iPad Home Screen app has its own storage, so open it once with ?unlock=all from the Home Screen URL too.
 */
const KEY = 'pip.unlockAll';

function read(): boolean {
  if (typeof window === 'undefined') return false;
  const v = new URLSearchParams(window.location.search).get('unlock');
  const on = v === 'all' || v === '1' || v === 'true';
  const off = v === 'off' || v === '0' || v === 'false';
  try {
    if (on) window.localStorage.setItem(KEY, '1');
    else if (off) window.localStorage.removeItem(KEY);
    else return window.localStorage.getItem(KEY) === '1';
  } catch {
    /* storage blocked (private mode): the flag only lasts for this URL */
  }
  return on;
}

let unlockAll = read();

/** True when every week is open for testing (see the module comment). */
export function allWeeksOpen(): boolean {
  return unlockAll;
}

export function _setAllWeeksOpenForTests(v: boolean): void {
  unlockAll = v;
}
