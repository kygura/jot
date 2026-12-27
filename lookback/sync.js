// Keeps an app's browser storage in step with the signed-in owner's copy on the server (/api/state).
// Load it before the app's own scripts: <script src="…/sync.js" data-app="calendar|paths"></script>.
// Writes to the app's localStorage keys are pushed a couple of seconds later. On load, if the server
// copy is newer than this browser's, it replaces the local keys and the page reloads once.
// Last write wins: an edit made offline on two devices keeps only the later one.
(function () {
  var me = document.currentScript, app = me && me.getAttribute('data-app');
  var KEYS = { calendar: ['lookback.v4', 'lookback.v3', 'lookback.doc.v1', 'lookback.strip', 'lookback.theme'], paths: ['lookback.scene.v2', 'lookback.gen.v1', 'lookback.notebook.v1'] }[app];
  if (!KEYS || location.protocol === 'file:') return;
  var META = 'lookback.sync.' + app, API = '/api/state?app=' + app, ls = window.localStorage;
  var raw = { set: Storage.prototype.setItem, del: Storage.prototype.removeItem, get: Storage.prototype.getItem };
  function meta() { try { return JSON.parse(raw.get.call(ls, META) || '{}') || {}; } catch (e) { return {}; } }
  function setMeta(m) { try { raw.set.call(ls, META, JSON.stringify(m)); } catch (e) { /* full */ } }
  function snapshot() { var keys = {}; KEYS.forEach(function (k) { var v = raw.get.call(ls, k); if (v != null) keys[k] = v; }); return { at: meta().at || 0, keys: keys }; }
  function signedOut() { location.replace('/login/?next=' + encodeURIComponent(location.pathname + location.search + location.hash)); }

  var timer = 0, pushing = false, again = false, ready = false, early = false;
  function push(keepalive) {
    clearTimeout(timer); timer = 0;
    if (!ready) return;
    if (pushing) { again = true; return; }
    var doc = snapshot(); if (!doc.at) return;
    pushing = true;
    fetch(API, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(doc), keepalive: !!keepalive && JSON.stringify(doc).length < 60000 })
      .then(function (r) {
        if (r.status === 401) return signedOut();
        if (r.status === 409) return r.json().then(function (j) { adopt(j.doc); });
        if (r.ok) { var m = meta(); m.pushed = doc.at; setMeta(m); }
      })
      .catch(function () { /* offline: it goes with the next change */ })
      .then(function () { pushing = false; if (again) { again = false; push(); } });
  }
  function touched(k) {
    if (KEYS.indexOf(k) < 0) return;
    // the app may write while it starts, before the server copy has arrived: don't let that count as newer
    if (!ready) { early = true; return; }
    var m = meta(); m.at = Date.now(); setMeta(m);
    clearTimeout(timer); timer = setTimeout(push, 2000);
  }
  Storage.prototype.setItem = function (k, v) { raw.set.call(this, k, v); if (this === ls) touched(k); };
  Storage.prototype.removeItem = function (k) { raw.del.call(this, k); if (this === ls) touched(k); };
  addEventListener('pagehide', function () { if (timer) push(true); });

  // the server copy is newer: take it and start the app again from it
  function adopt(doc) {
    if (!doc || !doc.keys) return;
    KEYS.forEach(function (k) { if (k in doc.keys) raw.set.call(ls, k, doc.keys[k]); else raw.del.call(ls, k); });
    setMeta({ at: doc.at, pushed: doc.at });
    var flag = 'lookback.sync.reloaded.' + app;
    if (sessionStorage.getItem(flag) !== String(doc.at)) { sessionStorage.setItem(flag, String(doc.at)); location.reload(); }
  }
  fetch(API, { cache: 'no-store' })
    .then(function (r) { if (r.status === 401) { signedOut(); return null; } return r.ok ? r.json() : null; })
    .then(function (j) {
      ready = true;
      if (!j) return;
      var local = meta(), doc = j.doc;
      if (doc && doc.at > (local.at || 0)) return adopt(doc);
      // first time on this browser with data already here: give it a time so it gets saved
      if ((early || !local.at) && KEYS.some(function (k) { return raw.get.call(ls, k) != null; })) { local.at = Date.now(); setMeta(local); }
      if (local.at && local.at !== local.pushed && (!doc || local.at > doc.at)) push();
    })
    .catch(function () { ready = true; if (early) touched(KEYS[0]); });
})();
