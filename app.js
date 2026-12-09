(function () {
  'use strict';
  const L = window.RasoiLogic;
  const $ = (id) => document.getElementById(id);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let items = L.PRESETS.map((p) => ({ ...p }));
  const esc=(v)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fields = ['name', 'unit', 'retail', 'wholesale', 'moq', 'dailyUsage', 'shelfLifeDays'];

  function renderRows() {
    $('tbody').innerHTML = items.map((it, i) => `<tr>${fields.map((f) =>
      `<td><input class="${f}" data-i="${i}" data-f="${f}" value="${String(it[f]).replace(/"/g, '&quot;')}" ${f === 'name' || f === 'unit' ? '' : 'type="number" min="0" step="any" inputmode="decimal"'} aria-label="${it.name} ${f}"></td>`).join('')}
      <td data-out="needed-${i}"></td><td data-out="saving-${i}"></td><td data-out="waste-${i}"></td>
      <td><button type="button" class="remove" data-remove="${i}" aria-label="Remove ${it.name}">✕</button></td></tr>`).join('');
    document.querySelectorAll('#tbody input').forEach((el) => el.addEventListener('input', () => {
      const i = +el.dataset.i, f = el.dataset.f;
      items[i][f] = (f === 'name' || f === 'unit') ? el.value : Number(el.value);
      update();
    }));
    document.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => {
      items.splice(+b.dataset.remove, 1); renderRows(); update();
    }));
  }

  // ---- Three.js: paired saving / wastage bars, rebuilt from live numbers ----
  let renderer, scene, camera, group, bars = [];
  function initGL() {
    const canvas = $('gl');
    if (!window.THREE) { $('glFallback').hidden = false; return false; }
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      scene = new THREE.Scene(); scene.background = new THREE.Color(0x1b2016);
      scene.fog = new THREE.Fog(0x1b2016, 18, 34);
      camera = new THREE.PerspectiveCamera(45, 2, 0.1, 100);
      camera.position.set(0, 6.5, 13); camera.lookAt(0, 1.6, 0);
      scene.add(new THREE.AmbientLight(0xf6efdd, 0.75));
      const sun = new THREE.DirectionalLight(0xffd9a0, 1.1); sun.position.set(5, 9, 6); scene.add(sun);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 12),
        new THREE.MeshStandardMaterial({ color: 0x2c3524, roughness: 1 }));
      floor.rotation.x = -Math.PI / 2; scene.add(floor);
      group = new THREE.Group(); scene.add(group);
      resize(); window.addEventListener('resize', resize);
      if (!reduced) (function tick(t) {
        group.rotation.y = Math.sin(t * 0.00035) * 0.16; // gentle sway only
        renderer.render(scene, camera); requestAnimationFrame(tick);
      })(0);
      return true;
    } catch (e) { $('glFallback').hidden = false; return false; }
  }
  function resize() {
    if (!renderer) return;
    const c = $('gl'), w = c.clientWidth || 900, h = c.clientHeight || 420;
    renderer.setSize(w, h, false); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (reduced) renderer.render(scene, camera);
  }
  function drawBars(rows) {
    $('legend').innerHTML = rows.map((r) =>
      `<span><b>${esc(r.name)}</b> save ${L.fmt(r.savingPerMonth)}/mo · waste alone ${L.fmt(r.wastageCostAlone)}</span>`).join('');
    if (!group) return;
    bars.forEach((b) => { group.remove(b); b.geometry.dispose(); b.material.dispose(); });
    bars = [];
    const max = Math.max(1, ...rows.flatMap((r) => [Math.abs(r.savingPerMonth), r.wastageCostAlone]));
    const span = Math.max(1, rows.length);
    rows.forEach((r, i) => {
      const x = (i - (span - 1) / 2) * 1.9;
      [[r.savingPerMonth, 0xe39a1d, -0.34], [r.wastageCostAlone, 0xb5502a, 0.34]].forEach(([v, color, dx]) => {
        const h = Math.max(0.06, (Math.abs(v) / max) * 4.6);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.58, h, 0.58),
          new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
        bar.position.set(x + dx, h / 2, 0); group.add(bar); bars.push(bar);
      });
    });
    if (reduced) renderer.render(scene, camera);
  }

  function update() {
    const pool = +$('pool').value;
    $('poolOut').textContent = pool;
    const result = L.analyseAll(items, pool);
    $('heroSaving').textContent = L.fmt(result.totalSavingPerMonth);
    $('heroNeeded').textContent = result.restaurantsNeededOverall == null ? '—' : result.restaurantsNeededOverall;
    $('heroWaste').textContent = L.fmt(result.totalWastageCostAlone);
    result.rows.forEach((r, i) => {
      const set = (k, html) => { const el = document.querySelector(`[data-out="${k}-${i}"]`); if (el) el.innerHTML = html; };
      set('needed', r.restaurantsNeeded == null ? '—' : `<strong>${r.restaurantsNeeded}</strong>`);
      set('saving', L.fmt(r.savingPerMonth));
      set('waste', `<span class="badge ${r.risk}">${r.wastagePctAlone}% · ${r.risk}</span>`);
    });
    $('verdicts').innerHTML = result.rows.map((r) =>
      `<div class="verdict"><strong>${esc(r.name)}</strong>${esc(r.verdict)}<br>Share at pool of ${pool}: ${r.shareQty} ${esc(r.unit)} for ${L.fmt(r.shareCost)}.</div>`).join('')
      || '<div class="verdict">Add an ingredient to start.</div>';
    $('splitBody').innerHTML = result.rows.map((r) =>
      `<tr><td><strong>${esc(r.name)}</strong></td><td>${r.moq} ${r.unit} @ ${L.fmt(r.wholesale)}</td><td>${r.shareQty} ${r.unit}</td><td>${L.fmt(r.shareCost)}</td><td>${L.fmt(r.savingPerMonth)}</td></tr>`).join('');
    $('splitText').value = L.buildSplitText(result);
    drawBars(result.rows);
  }

  $('pool').addEventListener('input', update);
  $('addBtn').addEventListener('click', () => {
    items.push({ name: 'New ingredient', unit: 'kg', retail: 50, wholesale: 35, moq: 50, dailyUsage: 3, shelfLifeDays: 10 });
    renderRows(); update();
  });
  $('resetBtn').addEventListener('click', () => { items = L.PRESETS.map((p) => ({ ...p })); renderRows(); update(); });
  $('copyBtn').addEventListener('click', async () => {
    const text = $('splitText').value;
    try { await navigator.clipboard.writeText(text); $('copyMsg').textContent = 'Copied — paste it to your neighbours.'; }
    catch (e) { $('splitText').select(); document.execCommand('copy'); $('copyMsg').textContent = 'Selected — press Ctrl/Cmd+C to copy.'; }
  });

  renderRows(); initGL(); update();
})();
