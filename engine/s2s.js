/* Speak-to-Structure engine — shared, framework-free helpers used by the demos.
   Exposes window.S2S. No build step: include with <script src="…/engine/s2s.js"></script>. */
(function (root) {
  'use strict';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().replace(/[\s\u00a0]+/g, ' ').trim();

  /* Words that make a stated value approximate (Approximation Flag). */
  const APPROX = /(around|about|roughly|approximately|ballpark|up to|max(imum)?|no more than|~|environ|autour de|à peu près)/i;

  /* Load one operation from the catalog. base = relative path to the catalog folder. */
  async function loadOperation(id, base) {
    const url = (base || '../catalog/') + id + '.json';
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error('Catalog not found: ' + url);
    return r.json();
  }

  /* No-Invention Rule + Approximation Flag, enforced in code.
     raw: {key: {value, source, confidence}} as proposed by an LLM or local rules.
     fields: the catalog fields of the operation.
     Returns {key: {value, source, conf, validated, notes[]}}. */
  function guard(raw, fields, transcript) {
    const out = {}, nt = norm(transcript);
    for (const f of fields) {
      const r = raw?.[f.key];
      let v = r?.value ?? null, src = r?.source || '', c = Math.max(0, Math.min(1, +r?.confidence || 0));
      const notes = [];
      if (Array.isArray(v)) v = v.join(', ');
      const allowed = f.options || f.allowed;
      if (v !== null && allowed && !allowed.includes(v)) { notes.push({ c: 'w', m: `Value "${v}" is not allowed here, please choose.` }); v = null; }
      if (f.policy === 'exact' && v !== null) {
        if (!src || !nt.includes(norm(src))) {
          notes.push({ c: 'i', m: 'Not found word for word in the dictation: the system does not invent exact values.' });
          v = null; src = '';
        } else {
          const i = nt.indexOf(norm(src)), ctx = nt.slice(Math.max(0, i - 30), i + norm(src).length);
          if (APPROX.test(ctx)) { c = Math.min(c, 0.6); notes.push({ c: 'w', m: 'Approximate value in the dictation: confirm the exact figure.' }); }
        }
      }
      out[f.key] = { value: v, source: v !== null ? src : '', conf: v !== null ? c : 0, validated: false, notes };
    }
    return out;
  }

  /* Review status of one field. autoThreshold: 0.85 (Permissive) or >1 (Strict). */
  function status(field, x, errors, autoThreshold) {
    const has = x.value !== null && x.value !== '' && x.value !== undefined;
    if (errors?.some(n => n.c === 'e')) return 'err';
    if (!has) return 'missing';
    if (x.validated) return 'ok';
    if (field.policy === 'exact') return 'todo';
    if (x.conf >= (autoThreshold ?? 0.85)) return 'auto';
    return 'todo';
  }

  const confColor = c => c >= 0.85 ? 'var(--ok)' : c >= 0.6 ? 'var(--warn)' : 'var(--err)';
  const POLICY_LABEL = { exact: 'Exact · confirmation required', inferred: 'Inferred', free: 'Free' };

  root.S2S = { esc, norm, APPROX, loadOperation, guard, status, confColor, POLICY_LABEL };
})(typeof window !== 'undefined' ? window : globalThis);
