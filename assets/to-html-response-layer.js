/* ============================================================================
   to-html-response-layer.js
   ----------------------------------------------------------------------------
   Shared interactive-response-layer behavior for /decide sheets and any
   /to-html artifact that needs the same "answer-back" affordances.

   Loaded by inlining this file verbatim inside a <script> tag near </body>.
   Configuration is read from window.__TO_HTML__ set in a small <script>
   block earlier in the document. Example:

     <script>
       window.__TO_HTML__ = {
         filename: 'decision-sheet-2026-05-25-foo.html',
         storageKey: 'foo-v1',
         payloadHeader: 'DECISION SHEET ANSWERS',
       };
     </script>

   DOM contract (the page must provide):
     - Question cards:        .qcard[data-question="..."]
                              one per question, in document order. The Nth
                              card (1-indexed) is answered by the radio set
                              named "qN" and the free-text input named
                              "qN_free". Deep-dive sub-input (optional):
                              input[data-dd-for="qN"].
     - Recommended option:    radio with value="deepdive" emits as the
                              "🔍 Sub-agent deep dive — <ddText>" answer.
                              Any other checked radio's .opt-label text
                              becomes the answer verbatim.
     - Global notes (opt):    #globalnotes <textarea>.
     - Copy button (req):     #copyBtn — click triggers clipboard write.
     - Toast (opt):           #toast — class "show" added briefly on copy.
     - Fallback (opt):        #fallback containing <textarea id="fallback-text">
                              — revealed if clipboard.writeText() rejects.

   Behaviors provided:
     - Auto-save state to localStorage on every change/input, restored on load.
     - Build the envelope payload and copy it on button click.
     - Graceful fallback: if clipboard write fails (e.g. http context),
       reveal #fallback with the payload pre-selected for manual copy.
     - Reload-safe: state persists across reloads keyed by storageKey.
   ============================================================================ */

(function () {
  const cfg = Object.assign(
    {
      filename: 'artifact.html',
      storageKey: 'to-html-default-v1',
      payloadHeader: 'DECISION SHEET ANSWERS',
    },
    (typeof window !== 'undefined' && window.__TO_HTML__) || {}
  );

  // ---------- Persistence ----------
  function saveState() {
    const state = {};
    document.querySelectorAll('input[type="radio"]:checked').forEach((el) => {
      state[el.name] = el.value;
    });
    document.querySelectorAll('input[type="checkbox"]:checked').forEach((el) => {
      const k = '__cb__' + el.name;
      state[k] = (state[k] ? state[k] + ',' : '') + el.value;
    });
    document.querySelectorAll('input[type="text"], input[type="number"], input[type="url"], input[type="email"]').forEach((el) => {
      const dd = el.getAttribute('data-dd-for');
      const k = dd ? 'dd-' + dd : el.name;
      if (k && el.value) state[k] = el.value;
    });
    document.querySelectorAll('textarea').forEach((el) => {
      if (el.id && el.value) state['__ta__' + el.id] = el.value;
    });
    try {
      localStorage.setItem(cfg.storageKey, JSON.stringify(state));
    } catch (_) { /* private mode / quota — silent */ }
  }

  function loadState() {
    let state;
    try {
      state = JSON.parse(localStorage.getItem(cfg.storageKey) || '{}');
    } catch (_) { state = {}; }
    Object.entries(state).forEach(([k, v]) => {
      if (k.startsWith('__ta__')) {
        const el = document.getElementById(k.slice('__ta__'.length));
        if (el) el.value = v;
        return;
      }
      if (k.startsWith('__cb__')) {
        const name = k.slice('__cb__'.length);
        String(v).split(',').forEach((val) => {
          const el = document.querySelector('input[type="checkbox"][name="' + name + '"][value="' + val + '"]');
          if (el) el.checked = true;
        });
        return;
      }
      if (k.startsWith('dd-')) {
        const el = document.querySelector('input[data-dd-for="' + k.slice(3) + '"]');
        if (el) el.value = v;
        return;
      }
      const radio = document.querySelector('input[type="radio"][name="' + k + '"][value="' + v + '"]');
      if (radio) { radio.checked = true; return; }
      const text = document.querySelector('input[name="' + k + '"]');
      if (text) text.value = v;
    });
  }

  document.addEventListener('change', saveState);
  document.addEventListener('input', saveState);
  loadState();

  // ---------- Envelope assembly ----------
  function answerForCard(card, qn) {
    const radioName = 'q' + qn;
    const checked = card.querySelector('input[type="radio"]:checked');
    const checkboxes = Array.from(card.querySelectorAll('input[type="checkbox"]:checked'));

    if (checked && checked.value === 'deepdive') {
      const ddInput = card.querySelector('input[data-dd-for="' + radioName + '"]');
      const ddText = ddInput && ddInput.value.trim() ? ddInput.value.trim() : '(unspecified)';
      return '🔍 Sub-agent deep dive — ' + ddText;
    }
    if (checkboxes.length > 0) {
      return checkboxes
        .map((cb) => {
          const lbl = cb.parentElement && cb.parentElement.querySelector('.opt-label');
          return lbl ? lbl.textContent.replace(/\s+/g, ' ').trim() : cb.value;
        })
        .join(', ');
    }
    if (checked) {
      const label = checked.parentElement && checked.parentElement.querySelector('.opt-label');
      return label ? label.textContent.replace(/\s+/g, ' ').trim() : checked.value;
    }
    return '— blank —';
  }

  function buildPayload() {
    const lines = [cfg.payloadHeader, 'source: ' + cfg.filename, ''];
    const cards = document.querySelectorAll('.qcard');
    cards.forEach((card, idx) => {
      const qn = idx + 1;
      const question = card.getAttribute('data-question') || '(missing data-question)';
      const answer = answerForCard(card, qn);
      const freeInput = card.querySelector('input[name="q' + qn + '_free"]');
      const freeVal = freeInput ? freeInput.value.trim() : '';

      lines.push('Q' + qn + ': ' + question);
      lines.push('A' + qn + ': ' + answer);
      if (freeVal) lines.push('   ↳ ' + freeVal);
      lines.push('');
    });

    const gn = document.getElementById('globalnotes');
    if (gn && gn.value.trim()) {
      lines.push('Q' + (cards.length + 1) + ': Global notes');
      lines.push('A' + (cards.length + 1) + ': ' + gn.value.trim());
    }

    return lines.join('\n').replace(/\n+$/, '') + '\n';
  }

  // ---------- Toast ----------
  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- Copy ----------
  const btn = document.getElementById('copyBtn');
  if (btn) {
    btn.addEventListener('click', async () => {
      const payload = buildPayload();
      try {
        await navigator.clipboard.writeText(payload);
        showToast('Copied — paste into Claude');
      } catch (_) {
        const fb = document.getElementById('fallback');
        const ta = document.getElementById('fallback-text');
        if (fb && ta) {
          ta.value = payload;
          fb.classList.add('show');
          ta.select();
          showToast('Clipboard blocked — copy from the box below');
          fb.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          // Last resort: dump to console so it isn't lost
          console.log(payload);
          showToast('Clipboard blocked — payload logged to console');
        }
      }
    });
  }
})();
