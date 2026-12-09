// RasoiRate — honest pooling maths. No prices are fetched; every number
// below is a sample the owner edits. Works in browser (window.RasoiLogic)
// and Node (module.exports) so the same code is tested.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RasoiLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
  const round2 = (n) => Math.round(n * 100) / 100;

  // Sample prices only — labelled editable in the UI. Units: ₹ per unit.
  const PRESETS = [
    { name: 'Onion', unit: 'kg', retail: 45, wholesale: 28, moq: 200, dailyUsage: 8, shelfLifeDays: 14 },
    { name: 'Tomato', unit: 'kg', retail: 60, wholesale: 35, moq: 100, dailyUsage: 6, shelfLifeDays: 7 },
    { name: 'Cooking oil', unit: 'L', retail: 160, wholesale: 125, moq: 90, dailyUsage: 3, shelfLifeDays: 90 },
    { name: 'Rice', unit: 'kg', retail: 75, wholesale: 55, moq: 250, dailyUsage: 10, shelfLifeDays: 180 },
    { name: 'Paneer', unit: 'kg', retail: 380, wholesale: 300, moq: 25, dailyUsage: 1.5, shelfLifeDays: 5 },
    { name: 'Atta (flour)', unit: 'kg', retail: 55, wholesale: 38, moq: 200, dailyUsage: 7, shelfLifeDays: 60 },
  ];

  function analyseIngredient(raw, poolSize) {
    const ing = {
      name: String((raw && raw.name) || 'Ingredient').trim() || 'Ingredient',
      unit: String((raw && raw.unit) || 'kg').trim() || 'kg',
      retail: num(raw && raw.retail), wholesale: num(raw && raw.wholesale),
      moq: num(raw && raw.moq), dailyUsage: num(raw && raw.dailyUsage),
      shelfLifeDays: num(raw && raw.shelfLifeDays),
    };
    const pool = Math.max(1, Math.floor(num(poolSize)) || 1);
    const monthlyUsage = ing.dailyUsage * 30;
    const usableBeforeExpiry = ing.dailyUsage * ing.shelfLifeDays;
    const wastageQtyAlone = Math.max(0, ing.moq - usableBeforeExpiry);
    const wastagePctAlone = ing.moq > 0 ? (wastageQtyAlone / ing.moq) * 100 : 0;
    const wastageCostAlone = wastageQtyAlone * ing.wholesale;
    // Restaurants needed so one share can be used before it expires.
    // If usage/shelf-life is zero we cannot prove pooling helps: flag it.
    const valid = ing.dailyUsage > 0 && ing.shelfLifeDays > 0 && ing.moq > 0;
    const restaurantsNeeded = valid ? Math.max(1, Math.ceil(ing.moq / usableBeforeExpiry)) : null;
    const shareQty = ing.moq / pool;
    const shareCost = shareQty * ing.wholesale;
    const pooledWastageQty = Math.max(0, shareQty - usableBeforeExpiry);
    const savingPerUnit = ing.retail - ing.wholesale;
    const savingPerMonth = monthlyUsage * savingPerUnit;
    const savingPerShareOrder = shareQty * savingPerUnit;
    const risk = !valid ? 'unknown' : wastagePctAlone < 5 ? 'low' : wastagePctAlone < 25 ? 'medium' : 'high';
    let verdict;
    if (!valid) verdict = 'Add usage, MOQ and shelf life to judge this.';
    else if (savingPerUnit <= 0) verdict = 'Wholesale is not cheaper than retail here — do not pool for price.';
    else if (restaurantsNeeded === 1) verdict = 'You can use the full MOQ before expiry — buying alone can work.';
    else if (pool >= restaurantsNeeded) verdict = `Pool of ${pool} covers it: each share fits inside shelf life.`;
    else verdict = `Needs about ${restaurantsNeeded} restaurants; a pool of ${pool} still leaves waste.`;
    return {
      ...ing, poolSize: pool, valid, monthlyUsage: round2(monthlyUsage),
      usableBeforeExpiry: round2(usableBeforeExpiry),
      daysToUseMoqAlone: ing.dailyUsage > 0 ? round2(ing.moq / ing.dailyUsage) : null,
      wastageQtyAlone: round2(wastageQtyAlone), wastagePctAlone: round2(wastagePctAlone),
      wastageCostAlone: round2(wastageCostAlone), restaurantsNeeded,
      shareQty: round2(shareQty), shareCost: round2(shareCost),
      pooledWastageQty: round2(pooledWastageQty),
      savingPerUnit: round2(savingPerUnit), savingPerMonth: round2(savingPerMonth),
      savingPerShareOrder: round2(savingPerShareOrder),
      poolEnough: valid && pool >= restaurantsNeeded, risk, verdict,
    };
  }

  function analyseAll(list, poolSize) {
    const rows = (Array.isArray(list) ? list : []).map((i) => analyseIngredient(i, poolSize));
    const needed = rows.map((r) => r.restaurantsNeeded).filter((n) => n != null);
    return {
      rows,
      poolSize: Math.max(1, Math.floor(num(poolSize)) || 1),
      restaurantsNeededOverall: needed.length ? Math.max(...needed) : null,
      totalSavingPerMonth: round2(rows.reduce((s, r) => s + r.savingPerMonth, 0)),
      totalWastageCostAlone: round2(rows.reduce((s, r) => s + r.wastageCostAlone, 0)),
      totalShareCostPerOrderRound: round2(rows.reduce((s, r) => s + r.shareCost, 0)),
      highRiskCount: rows.filter((r) => r.risk === 'high').length,
    };
  }

  const fmt = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

  function buildSplitText(result) {
    const lines = [
      `RasoiRate order split — pool of ${result.poolSize} restaurant(s), sample prices edited by owner`,
      `Saving vs retail: about ${fmt(result.totalSavingPerMonth)}/month per restaurant (if usage holds)`,
      '',
    ];
    for (const r of result.rows) {
      lines.push(
        `${r.name}: order ${r.moq} ${r.unit} @ ${fmt(r.wholesale)}/${r.unit} wholesale` +
        ` → each takes ${r.shareQty} ${r.unit}, pays ${fmt(r.shareCost)}` +
        ` (retail ${fmt(r.retail)}/${r.unit}, saving ${fmt(r.savingPerMonth)}/month,` +
        ` needs ~${r.restaurantsNeeded == null ? '?' : r.restaurantsNeeded} restaurant(s),` +
        ` waste alone ${r.wastagePctAlone}%)`
      );
    }
    lines.push('', `Each restaurant pays ${fmt(result.totalShareCostPerOrderRound)} for one round of all shares above.`);
    lines.push('Check live supplier prices, delivery and quality before ordering.');
    return lines.join('\n');
  }

  return { PRESETS, analyseIngredient, analyseAll, buildSplitText, fmt };
});
