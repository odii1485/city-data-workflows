(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const {key, identity, fields, example} = JSON.parse(byId('comparison-settings').textContent);
  const list = byId('differences'), message = byId('message'), save = byId('save-changes');
  let current = 0;
  const normalize = value => String(value ?? '').trim();
  function clear() {
    current++;
    if (save.hasAttribute('href')) URL.revokeObjectURL(save.href);
    save.removeAttribute('href');
    save.hidden = list.hidden = true;
    list.replaceChildren();
    message.textContent = '';
  }
  function csvRows(text) {
    const rows = [];
    let names, row = [], field = '', quoted = false, ended = false;
    const fail = () => { throw Error('Invalid CSV. Export all columns as comma-separated UTF-8 or use JSON.'); };
    for (let i = 0; i <= text.length; i++) {
      const char = text[i] ?? '\n';
      if (quoted) {
        if (char !== '"') field += char;
        else if (text[i + 1] === '"') { field += '"'; i++; }
        else { quoted = false; ended = true; }
      } else if (char === ',' || char === '\r' || char === '\n') {
        row.push(field);
        if (row.length > 250) fail();
        ended = false;
        field = '';
        if (char === ',') continue;
        if (char === '\r' && text[i + 1] === '\n') i++;
        if (row.length !== 1 || row[0].trim()) {
          if (!names) {
            names = row.map(normalize);
            if (names.includes('') || new Set(names).size !== names.length) fail();
          } else {
            if (row.length !== names.length) fail();
            rows.push(Object.fromEntries(names.map((name, index) => [name, row[index]])));
          }
        }
        row = [];
      } else if (ended) fail();
      else if (char === '"') { if (field.length) fail(); quoted = true; }
      else field += char;
    }
    if (quoted) fail();
    return rows;
  }
  async function read(file) {
    if (file.size > 5000000) throw Error('Choose a file smaller than 5 MB.');
    const text = (await file.text()).replace(/^\uFEFF/, '').trim();
    if (text.startsWith('[') || text.startsWith('{')) {
      try { return JSON.parse(text); }
      catch { throw Error('Use JSON exported as a list of records.'); }
    }
    return csvRows(text);
  }
  function index(rows) {
    if (!Array.isArray(rows) || !rows.length) throw Error('Each export must contain at least one row.');
    const map = new Map();
    for (const row of rows) {
      if (!row || typeof row !== 'object' || Array.isArray(row) ||
          fields.some(f => row[f] != null && typeof row[f] === 'object')) {
        throw Error('Please use flat rows from a full Actor export.');
      }
      const id = normalize(row[key]);
      if (!id) throw Error('Missing ' + key + '. Use full exports with original field names.');
      if (map.has(id)) throw Error('Repeated ' + key + '. Resolve duplicate IDs before comparing.');
      map.set(id, row);
    }
    if (!rows.some(row => Object.hasOwn(row, identity))) {
      throw Error('Missing ' + identity + '. Check that both exports match the selected dataset.');
    }
    return map;
  }
  function compare(earlier, later, demo) {
    const before = index(earlier), after = index(later);
    const differences = [];
    let added = 0, changed = 0, missing = 0;
    for (const [id, row] of after) {
      const old = before.get(id);
      if (!old) {
        differences.push({id, status:'Only in later file'});
        added++;
      } else {
        const changes = fields.filter(f => normalize(old[f]) !== normalize(row[f]))
          .map(field => ({field, before:normalize(old[field]), after:normalize(row[field])}));
        if (changes.length) {
          differences.push({id, status:'Changed', changes});
          changed++;
        }
      }
    }
    for (const id of before.keys()) {
      if (!after.has(id)) {
        differences.push({id, status:'Only in earlier file'});
        missing++;
      }
    }
    message.textContent = (demo ? 'Simulation using edited sample rows. ' : '') +
      added+' only in later file · '+changed+' changed · '+missing+' only in earlier file · '+
      (after.size-added-changed)+' unchanged'+(differences.length>25 ? ' · Showing the first 25 differences.' : '');
    if (!differences.length) return;
    for (const d of differences.slice(0,25)) {
      const li = document.createElement('li');
      li.textContent = d.status+' · '+d.id+(d.changes?' · '+d.changes.map(c => c.field+' '+(c.before||'blank')+' → '+(c.after||'blank')).join(', '):'');
      list.append(li);
    }
    list.hidden = false;
    if (!demo) {
      const blob = new Blob([JSON.stringify({key, differences},null,2)],{type:'application/json'});
      save.href = URL.createObjectURL(blob);
      save.hidden = false;
    }
  }
  byId('earlier').onchange = byId('later').onchange = clear;
  byId('clear-files').onclick = () => {
    byId('earlier').value = byId('later').value = '';
    clear();
  };
  byId('demo').onclick = () => {
    clear();
    const edited = {...example[0]};
    edited[identity] = typeof edited[identity] === 'number' ? edited[identity]+1 : 'Reclassified (demo)';
    compare(example.slice(0,2), [edited,example[2]], true);
  };
  byId('diff').onclick = async () => {
    clear();
    const ticket = current;
    const a = byId('earlier').files[0], b = byId('later').files[0];
    if (!a || !b) { message.textContent = 'Choose both exports first.'; return; }
    try {
      const [oldRows,newRows] = await Promise.all([read(a),read(b)]);
      if (current === ticket) compare(oldRows, newRows, false);
    } catch (err) {
      if (current === ticket) message.textContent = err.message;
    }
  };
})();
