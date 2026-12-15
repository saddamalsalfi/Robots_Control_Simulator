'use strict';
// Keep existing preferences and inspection history on the same browser origin.
// An existing RCS value always wins; never delete the previous installation's data.
(() => {
  for (const key of ['language', 'dc.patrol.v1']) {
    try {
      if (localStorage.getItem('rcs.' + key) !== null) continue;
      const previous = localStorage.getItem('marsad.' + key);
      if (previous !== null) localStorage.setItem('rcs.' + key, previous);
    } catch {
      // Storage may be blocked or full. Offline pages must still open.
    }
  }
})();
