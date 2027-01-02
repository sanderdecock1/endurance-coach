// The share button: makes a link to the homepage that works without a login, and takes it back. Only for the owner, only in the cloud (app/web/src/share.js).
(function () {
  const A = window.App, FX = window.FX, { S, esc } = A; if (!A.D.cloud || A.D.shared) return;
  const W = document.createElement('dialog'); W.id = 'share'; W.setAttribute('aria-labelledby', 'share-t'); document.body.append(W); let now = null, busy = false;
  function paint(err = '') {
    const on = !!now?.url; W.innerHTML = `<h2 id="share-t">Share your homepage</h2><p>${on ? 'Anyone with this link can see your homepage, without signing in. Nothing else opens, and nobody can change anything.' : 'Make a link to your homepage that works without signing in. Your notes, reports and the other pages stay private.'}</p>
${on ? `<input class="s-link" readonly aria-label="The link" value="${esc(now.url)}">` : ''}<label><input type="checkbox"${now?.body ? ' checked' : ''}><div>Also show your body<span>Heart rate, HRV, sleep and readiness</span></div></label>
<div class="bs">${on ? `<button type="button" class="btn sm" data-s="copy">Copy link</button>${navigator.share ? '<button type="button" class="btn sm ln" data-s="send">Send</button>' : ''}<button type="button" class="btn sm ln" data-s="stop">Stop sharing</button>` : '<button type="button" class="btn sm" data-s="make">Make a link</button>'}<button type="button" class="btn sm ln" data-s="close">Close</button></div><p class="err" role="alert">${esc(err)}</p>`;
  }
  async function ask(method, body) { if (busy) return; busy = true; let err = ''; try { now = await A.send(method, 'share', body); } catch (e) { err = e.message; } busy = false; paint(err); return !err; }
  const ticked = () => ({ body: W.querySelector('[type=checkbox]').checked });
  async function copy() { try { await navigator.clipboard.writeText(now.url); } catch { W.querySelector('.s-link').select(); document.execCommand('copy'); } const b = W.querySelector('[data-s=copy]'); if (b) b.textContent = 'Copied'; }
  document.addEventListener('click', async e => { if (!e.target.closest('[data-share]')) return; now = null; W.innerHTML = '<p>One moment…</p>'; W.showModal(); await ask('GET'); });
  W.addEventListener('click', async e => {
    if (e.target === W) return W.close(); const k = e.target.closest('[data-s]')?.dataset.s; if (k === 'close') W.close(); if (k === 'copy') copy(); if (k === 'send') navigator.share({ title: document.title, url: now.url }).catch(() => { });
    if (k === 'make' && await ask('PUT', ticked())) copy(); if (k === 'stop') await ask('DELETE');
  });
  W.addEventListener('change', e => { e.stopPropagation(); if (e.target.type === 'checkbox' && now?.url) ask('PUT', ticked()); });
  { const old = FX.views.more; FX.views.more = (arg, r) => { const o = old(arg, r); return !S.owner ? o : { ...o, main: o.main.replace('<ul class="links set">', '<ul class="links set"><li><button type="button" class="mo" data-share><div>Share your homepage<span>A link that works without signing in.</span></div></button></li>') }; }; }
})();
