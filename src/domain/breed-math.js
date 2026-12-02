(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PokeGridBreedMath = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  // Port fiel de Pokemon-AI/breed/calculator.py (Assistant — correções de fase grátis + árvore)

  const TIER_DATA = {
    common_free:  { gold: 2000000,  phero: 0,     defeats: 6000,  max_q: 1.95, label: "Comum — Grátis (teto 1.95)" },
    common_phero: { gold: 2000000,  phero: 9,     defeats: 6000,  max_q: 2.60, label: "Comum — Com Feromônio (teto 2.60)" },
    shiny_E:      { gold: 4000000,  phero: 9,     defeats: 6000,  max_q: 2.60, label: "Shiny Tier E" },
    shiny_D:      { gold: 8000000,  phero: 32,    defeats: 7000,  max_q: 2.60, label: "Shiny Tier D" },
    shiny_C:      { gold: 16000000, phero: 50,    defeats: 8000,  max_q: 2.60, label: "Shiny Tier C" },
    shiny_B:      { gold: 32000000, phero: 180,   defeats: 9000,  max_q: 2.60, label: "Shiny Tier B" },
    shiny_A:      { gold: 64000000, phero: 1500,  defeats: 10000, max_q: 2.60, label: "Shiny Tier A" },
    shiny_S:      { gold: 128000000,phero: 12500, defeats: 10000, max_q: 2.60, label: "Shiny Tier S" }
  };

  const FOOD_TREE = { 2.10: 1, 2.25: 3, 2.40: 5, 2.55: 7 };
  const TYPE_STONE = {
    NORMAL: "Heart Stone", FIRE: "Fire Stone", WATER: "Water Stone", GRASS: "Leaf Stone",
    ELECTRIC: "Thunder Stone", ICE: "Ice Stone", FIGHTING: "Punch Stone", POISON: "Venom Stone",
    GROUND: "Earth Stone", FLYING: "Feather Stone", PSYCHIC: "Enigma Stone", BUG: "Cocoon Stone",
    ROCK: "Rock Stone", GHOST: "Darkness Stone", DRAGON: "Ancient Stone", DARK: "Darkness Stone",
    STEEL: "Metal Stone", FAIRY: "Crystal Stone"
  };
  const INCR_FREE = [{ q: 5, p: 0.50 }, { q: 10, p: 0.35 }, { q: 20, p: 0.12 }, { q: 40, p: 0.03 }];
  const DEFAULT_STONE_GOLD = 50000;
  const DEFAULT_STONES = {};
  Object.keys(TYPE_STONE).forEach(k => { DEFAULT_STONES[TYPE_STONE[k]] = DEFAULT_STONE_GOLD; });

  const finite = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };

  function defaultCfg() {
    return {
      doubleStones: true,
      vip: true,
      pheroRmt: 2.60,
      pheroGold: 30000000,
      pheroDia: 6,
      goldRmtPerM: 0.05,
      diaRmt: 0.35,
      stones: Object.assign({}, DEFAULT_STONES)
    };
  }

  function mergeCfg(raw) {
    const base = defaultCfg();
    if (!raw || typeof raw !== "object") return base;
    const out = Object.assign({}, base, raw);
    out.stones = Object.assign({}, DEFAULT_STONES, raw.stones && typeof raw.stones === "object" ? raw.stones : {});
    out.doubleStones = raw.doubleStones !== false;
    out.vip = raw.vip !== false;
    ["pheroRmt", "pheroGold", "pheroDia", "goldRmtPerM", "diaRmt"].forEach(k => {
      const n = finite(raw[k]);
      if (n != null && n >= 0) out[k] = n;
    });
    return out;
  }

  function solveFreeMode(startQ) {
    const maxQ = 1950;
    const start = Math.round(startQ * 1000);
    const remaining = maxQ - start;
    if (remaining < 0) return { error: "Qualidade já acima de 1,95 no modo grátis." };
    const memo = Object.create(null);
    const expected = (rem) => {
      if (rem <= 0) return 0;
      if (memo[rem] != null) return memo[rem];
      let e = 1;
      for (let i = 0; i < INCR_FREE.length; i++) {
        const x = INCR_FREE[i];
        if (x.q <= rem) e += x.p * expected(rem - x.q);
      }
      return (memo[rem] = e);
    };
    return { breeds: expected(remaining) };
  }

  function breedsRemaining(startQ, targetQ) {
    targetQ = Math.round(Number(targetQ) * 100) / 100;
    startQ = Number(startQ);
    if (!(targetQ in FOOD_TREE)) return FOOD_TREE[2.55] || 7;
    if (startQ >= targetQ) return 0;
    let completed = 0;
    const steps = Object.keys(FOOD_TREE).map(Number).sort((a, b) => a - b);
    for (let i = 0; i < steps.length; i++) {
      if (steps[i] <= startQ + 1e-9) completed = FOOD_TREE[steps[i]];
      else break;
    }
    return Math.max(0, FOOD_TREE[targetQ] - completed);
  }

  function targetOptionsFor(startQ) {
    return Object.keys(FOOD_TREE).map(Number).filter(q => q > startQ + 1e-9).sort((a, b) => a - b);
  }

  function binomialDistribution(nBreeds, chancePct, startIv) {
    const cap = Math.max(0, 192 - startIv);
    const p = chancePct / 100;
    const n = Math.max(0, Math.round(nBreeds));
    let current = [1];
    for (let i = 0; i < n; i++) {
      const nxt = new Array(current.length + 1).fill(0);
      for (let j = 0; j < current.length; j++) {
        nxt[j] += current[j] * (1 - p);
        nxt[j + 1] += current[j] * p;
      }
      current = nxt;
    }
    const final = new Array(cap + 1).fill(0);
    let overflow = 0;
    for (let k = 0; k < current.length; k++) {
      if (k >= cap) overflow += current[k];
      else final[k] = current[k];
    }
    final[cap] = overflow;
    let expectedGain = 0;
    for (let k = 0; k < final.length; k++) expectedGain += k * final[k];
    return {
      final_iv: Math.min(192, startIv + expectedGain),
      probability_target: (192 - startIv) <= 0 ? 1 : final[cap],
      distribution: final,
      expected_gain: expectedGain
    };
  }

  function stonesForTypes(types) {
    const out = [];
    const seen = Object.create(null);
    (types || []).forEach(t => {
      const name = TYPE_STONE[String(t || "").toUpperCase()];
      if (name && !seen[name]) { out.push(name); seen[name] = 1; }
    });
    return out.length ? out : ["Heart Stone"];
  }

  function suggestTier(startQ, isShiny, species, dex) {
    const ST = root.PokeGridShinyTiers;
    if (ST && typeof ST.suggestBreedTier === "function") {
      return ST.suggestBreedTier(startQ, isShiny, species, dex);
    }
    if (isShiny) return "shiny_E";
    if (+startQ > 1.95 + 1e-9) return "common_phero";
    return "common_free";
  }

  /**
   * Cálculo principal (espelha calculate_breed do Python atualizado).
   *
   * Correção importante: em modo feromônio/shiny, se Q < 1.95:
   *   fase 1 = breeds GRÁTIS até 1.95 (0 phero)
   *   fase 2 = árvore de foods com phero até o alvo
   * Feromônio total = só breeds_tree × phero do tier.
   */
  function calculate(opts) {
    opts = opts || {};
    const cfg = mergeCfg(opts.cfg);
    const startIv = Math.max(1, Math.min(192, Math.round(+opts.startIv || 180)));
    let startQ = +opts.startQuality || 1.8;
    let targetQ = +opts.targetQuality || 2.55;
    const doubleStones = opts.doubleStones != null ? !!opts.doubleStones : cfg.doubleStones;
    const isVip = opts.vip != null ? !!opts.vip : cfg.vip;
    const isShiny = !!opts.isShiny;
    let tierKey = opts.tierKey || suggestTier(startQ, isShiny, opts.species, opts.dex);
    const stones = opts.stoneNames && opts.stoneNames.length ? opts.stoneNames : stonesForTypes(opts.types || []);
    const nTypes = Math.max(1, stones.length);
    const tier = TIER_DATA[tierKey];
    if (!tier) return { error: "Tier inválido" };
    if (!(startIv >= 1 && startIv <= 192)) return { error: "IV deve ser entre 1 e 192" };

    const chance = doubleStones ? 5 : 0;
    const isFree = tierKey === "common_free";
    let breedsFree = 0;
    let breedsTree = 0;
    let totalBreeds = 0;

    if (isFree) {
      if (startQ > 1.95 + 1e-9) {
        return { error: "Qualidade > 1,95 exige feromônio (ou shiny). Grátis só até 1,95." };
      }
      const free = solveFreeMode(startQ);
      if (free.error) return { error: free.error };
      breedsFree = free.breeds;
      totalBreeds = breedsFree;
      targetQ = 1.95;
    } else {
      if (startQ >= targetQ - 1e-9) {
        return { error: "Pai já está em Q " + startQ.toFixed(2) + " ≥ alvo " + targetQ.toFixed(2) };
      }
      // Fase 1: grátis até 1.95 se ainda estiver abaixo
      let qForTree = startQ;
      if (startQ < 1.95 - 1e-9) {
        const free = solveFreeMode(startQ);
        if (free.error) return { error: free.error };
        breedsFree = free.breeds;
        qForTree = 1.95;
      }
      // Fase 2: árvore com feromônio
      if (targetQ > 1.95 + 1e-9) {
        breedsTree = breedsRemaining(qForTree, targetQ);
      }
      totalBreeds = breedsFree + breedsTree;
      if (totalBreeds <= 0) return { error: "Nenhum breed restante para este alvo." };
    }

    const dist = binomialDistribution(totalBreeds, chance, startIv);
    const defeatsPer = isVip ? tier.defeats / 2 : tier.defeats;
    const totalDefeats = totalBreeds * defeatsPer;

    // Ouro: todas as fases usam gold do tier
    // Feromônio: SÓ na fase árvore (breedsTree)
    const totalGold = Math.round(totalBreeds * tier.gold);
    const totalPhero = Math.round(breedsTree * (isFree ? 0 : tier.phero));

    const baseStones = 20;
    const stonesPer = doubleStones ? baseStones * 2 : baseStones;
    const totalStones = Math.round(totalBreeds * stonesPer);

    // Preço por tipo de pedra
    const priceMap = Object.assign({}, cfg.stones);
    stones.forEach(sn => {
      if (priceMap[sn] == null) priceMap[sn] = DEFAULT_STONE_GOLD;
    });
    const perType = Math.floor(stonesPer / Math.max(1, nTypes));
    const perTypeCount = totalStones / Math.max(1, nTypes);
    const detailParts = [];
    for (let i = 0; i < nTypes; i++) {
      const name = stones[i];
      const qty = Math.round(totalBreeds * perType);
      const unit = +priceMap[name] || DEFAULT_STONE_GOLD;
      detailParts.push(qty + "× " + name + " @ " + unit.toLocaleString("pt-BR"));
    }
    const stonesDetail = detailParts.length ? detailParts.join(" + ") : (totalStones + "× pedras");
    const stoneGoldCost = Math.round(
      stones.slice(0, nTypes).reduce((s, sn) => s + perTypeCount * (+priceMap[sn] || DEFAULT_STONE_GOLD), 0)
    );
    const goldWithStones = totalGold + stoneGoldCost;

    const costGoldRmt = (goldWithStones / 1e6) * cfg.goldRmtPerM;
    const costPheroRmt = totalPhero * cfg.pheroRmt;
    const costStonesRmt = (stoneGoldCost / 1e6) * cfg.goldRmtPerM;
    const pheroViaGold = Math.round(totalPhero * cfg.pheroGold);
    const pheroViaDia = totalPhero * cfg.pheroDia;
    const pheroCostGoldRmt = (pheroViaGold / 1e6) * cfg.goldRmtPerM;
    const pheroCostDiaRmt = pheroViaDia * cfg.diaRmt;

    return {
      totalBreeds, breedsFree, breedsTree,
      totalDefeats, defeatsPer,
      finalIv: dist.final_iv,
      chance192: dist.probability_target,
      totalGold, totalPhero, totalStones, stonesPer, stonesDetail, stoneGoldCost, goldWithStones,
      costGoldRmt, costPheroRmt, costStonesRmt,
      totalRmt: costGoldRmt + costPheroRmt,
      rmtGold: costGoldRmt - costStonesRmt,
      rmtPhero: costPheroRmt,
      rmtStones: costStonesRmt,
      pheroViaGold, pheroViaDia,
      pheroCostGoldRmt, pheroCostDiaRmt, pheroCostRmt: costPheroRmt,
      startIv, startQ, targetQ, chance, tierKey, tierLabel: tier.label,
      isVip, doubleStones, nTypes, stones,
      distribution: dist.distribution,
      species: opts.species || "", isShiny, cfg
    };
  }

  return {
    TIER_DATA,
    FOOD_TREE,
    TYPE_STONE,
    DEFAULT_STONES,
    defaultCfg,
    mergeCfg,
    solveFreeMode,
    breedsRemaining,
    targetOptionsFor,
    binomialDistribution,
    stonesForTypes,
    suggestTier,
    calculate
  };
});
