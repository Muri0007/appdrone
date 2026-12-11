#!/usr/bin/env node
/**
 * Casos de ouro do motor (ADR-0004, ADR-0017).
 *
 * A planilha é o oráculo: o interpretador de `reference/` recalcula todas as fórmulas para cada caso, e o resultado vira
 * `src/engine/__fixtures__/golden/*.json`. O motor TypeScript tem de reproduzir esses valores (tolerância 1e-9).
 *
 *   pnpm gen:golden           recria os arquivos
 *   pnpm gen:golden --check   confere que os arquivos estão em dia (usado no CI); não grava nada
 *
 * Tudo é determinístico: a mesma versão deste script gera sempre os mesmos arquivos.
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/engine/__fixtures__/golden");
const model = require(join(ROOT, "reference/modelo-excel.json"));
const Oracle = require(join(ROOT, "reference/interpretador-de-formulas.js"));

// ---------------------------------------------------------------- planilha
const S = {
  P: "Parâmetros",
  EQ: "Equipamentos",
  A1: "1-ANTES",
  CO: "Compras",
  D2: "2-DURANTE",
  A3: "3-APÓS",
  R: "Resultado",
  CE: "Cenários",
  DI: "Diário de campo",
  DA: "Dados do app",
  IM: "Imprevistos",
  PR: "Previsto x Realizado",
  OR: "Orçamento",
};
/** "A1!B8" → "1-ANTES!B8" */
const key = (short) => {
  const [alias, addr] = short.split("!");
  if (!S[alias]) throw new Error(`aba desconhecida: ${short}`);
  return `${S[alias]}!${addr}`;
};
const INPUT_BG = "FFFFCC"; // célula amarela = entrada
const sheetOrder = new Map(model.sheets.map((s, i) => [s.name, i]));
const colNum = (c) => [...c].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
const cellOrder = (k) => {
  const [sheet, addr] = k.split("!");
  const [, col, row] = /^([A-Z]+)(\d+)$/.exec(addr);
  return [sheetOrder.get(sheet), +row, colNum(col)];
};
const byCell = (a, b) => {
  const x = cellOrder(a);
  const y = cellOrder(b);
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

const cells = new Map(); // "Aba!A1" → célula do modelo
for (const sheet of model.sheets)
  for (const c of Object.values(sheet.cells)) cells.set(`${sheet.name}!${c.a}`, c);
const isInput = (c) => c.f === undefined && model.styles[c.s]?.bg === INPUT_BG;
const isPercent = (c) => Boolean(model.styles[c.s]?.nf?.includes("%"));
const inputKeys = [...cells]
  .filter(([, c]) => isInput(c))
  .map(([k]) => k)
  .sort(byCell);
const formulaKeys = [...cells]
  .filter(([, c]) => c.f !== undefined)
  .map(([k]) => k)
  .sort(byCell);

/** Rótulo da linha (coluna A), para as mensagens dos testes e o docs/MOTOR.md. */
function rowLabel(k) {
  const [sheet, addr] = k.split("!");
  const row = /\d+$/.exec(addr)[0];
  const label = cells.get(`${sheet}!A${row}`)?.v;
  return typeof label === "string" ? label.replace(/\s+/g, " ").trim() : "";
}

// ---------------------------------------------------------------- oráculo
function evaluate(overrides) {
  const engine = Oracle.create(model);
  for (const [k, v] of Object.entries(overrides)) {
    const [sheet, addr] = k.split("!");
    if (!cells.has(k) || !isInput(cells.get(k))) throw new Error(`${k} não é célula de entrada`);
    engine.set(sheet, addr, v);
  }
  const outputs = {};
  const errors = [];
  for (const k of formulaKeys) {
    const [sheet, addr] = k.split("!");
    let v = engine.get(sheet, addr);
    if (Oracle.isErr(v)) {
      errors.push(`${k} ${v.err}`);
      v = { err: v.err };
    } else if (v === undefined) v = null;
    outputs[k] = v;
  }
  return { outputs, errors };
}

/** O caso padrão tem de bater com os valores que o próprio Excel salvou no arquivo. */
function checkOracleAgainstExcel(outputs) {
  let compared = 0;
  const diffs = [];
  for (const k of formulaKeys) {
    const x = cells.get(k).x;
    if (x === undefined) continue; // abas que vieram do protótipo não têm valor salvo pelo Excel
    compared++;
    const v = outputs[k];
    const ok =
      typeof v === "number" && typeof x === "number"
        ? Math.abs(v - x) <= 1e-9 * Math.max(1, Math.abs(x))
        : String(v ?? "") === String(x ?? "");
    if (!ok) diffs.push(`${k}: oráculo ${JSON.stringify(v)} × Excel ${JSON.stringify(x)}`);
  }
  if (diffs.length) throw new Error(`O oráculo diverge do Excel:\n${diffs.join("\n")}`);
  return compared;
}

// ---------------------------------------------------------------- sorteio reproduzível
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const round4 = (x) => Math.round(x * 1e4) / 1e4;
const uniform = (rnd, lo, hi) => lo + (hi - lo) * rnd();
const logUniform = (rnd, lo, hi) => Math.exp(uniform(rnd, Math.log(lo), Math.log(hi)));
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];

// ---------------------------------------------------------------- opções do serviço
const PILOT_BASES = ["Receita bruta", "Receita sem impostos", "Lucro"];
const DRONE_SETS = { 1: [1], "1+2": [1, 2], "1+2+3": [1, 2, 3], 3: [3], nenhum: [] };
const PPE_MODES = { rateio: "Rateio pela vida útil", compra: "Compra neste serviço" };
const yesNo = (b) => (b ? "Sim" : "Não");

/** Opções categóricas → células. */
function optionCells(o) {
  const out = {};
  const set = (short, v) => (out[key(short)] = v);
  if (o.pilotBase !== undefined) set("P!B16", o.pilotBase);
  if (o.drones !== undefined) {
    const on = DRONE_SETS[o.drones];
    ["B", "C", "D"].forEach((col, i) => set(`D2!${col}11`, yesNo(on.includes(i + 1))));
  }
  if (o.pilots !== undefined) set("A1!B12", o.pilots);
  if (o.helpers !== undefined) set("A1!B13", o.helpers);
  if (o.mapping !== undefined) set("A1!B42", yesNo(o.mapping));
  if (o.visit !== undefined) set("A1!B29", yesNo(o.visit));
  if (o.returnDaily !== undefined) set("A1!B20", yesNo(o.returnDaily));
  if (o.monitoring !== undefined) set("A3!B17", yesNo(o.monitoring));
  if (o.supplyProducts !== undefined) set("A1!B53", yesNo(o.supplyProducts));
  if (o.generatorShare !== undefined) set("D2!B7", o.generatorShare);
  if (o.marketPrice !== undefined) set("R!B23", o.marketPrice);
  if (o.ppe !== undefined) {
    set("A1!B50", PPE_MODES[o.ppe]);
    // Na compra, alguns EPIs marcados "Sim" para a soma da compra não ser zero.
    if (o.ppe === "compra") for (const row of [100, 101, 102, 105]) set(`EQ!E${row}`, "Sim");
  }
  return out;
}

// ---------------------------------------------------------------- combinação por pares
const FACTORS = [
  ["pilotBase", PILOT_BASES],
  ["drones", ["1", "1+2", "1+2+3", "3"]],
  ["helpers", [0, 1, 2]],
  ["pilots", [1, 2]],
  ["generatorShare", [1, 0.5, 0]],
  ["mapping", [true, false]],
  ["visit", [true, false]],
  ["returnDaily", [true, false]],
  ["monitoring", [true, false]],
  ["supplyProducts", [true, false]],
  ["ppe", Object.keys(PPE_MODES)],
  ["marketPrice", [0, 95]],
];

/** Gera combinações em que todo par de níveis de dois fatores aparece pelo menos uma vez (guloso, determinístico). */
function pairwise(factors, rnd) {
  const uncovered = new Set();
  const pairKey = (i, a, j, b) => `${i}:${a}|${j}:${b}`;
  factors.forEach(([, li], i) =>
    factors.forEach(([, lj], j) => {
      if (j <= i) return;
      li.forEach((_, a) => lj.forEach((__, b) => uncovered.add(pairKey(i, a, j, b))));
    }),
  );
  const gain = (row) => {
    let g = 0;
    for (let i = 0; i < row.length; i++)
      for (let j = i + 1; j < row.length; j++)
        if (uncovered.has(pairKey(i, row[i], j, row[j]))) g++;
    return g;
  };
  const rows = [];
  while (uncovered.size) {
    let best = null;
    let bestGain = -1;
    for (let t = 0; t < 40; t++) {
      const row = factors.map(([, levels]) => Math.floor(rnd() * levels.length));
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < factors.length; i++) {
          let bestLevel = row[i];
          let bestLocal = -1;
          for (let a = 0; a < factors[i][1].length; a++) {
            row[i] = a;
            const g = gain(row);
            if (g > bestLocal) [bestLocal, bestLevel] = [g, a];
          }
          row[i] = bestLevel;
        }
      const g = gain(row);
      if (g > bestGain) [best, bestGain] = [row.slice(), g];
    }
    for (let i = 0; i < best.length; i++)
      for (let j = i + 1; j < best.length; j++) uncovered.delete(pairKey(i, best[i], j, best[j]));
    rows.push(Object.fromEntries(best.map((a, i) => [factors[i][0], factors[i][1][a]])));
  }
  return rows;
}

// ---------------------------------------------------------------- valores numéricos sorteados
const NUMERIC_SHEETS = new Set([S.P, S.EQ, S.A1, S.CO, S.D2, S.A3]);
/** Células controladas pelas opções ou que não são número de cálculo. */
const NOT_RANDOM = new Set(["A1!B12", "A1!B13", "D2!B7", "R!B23"].map(key));
const INTEGER = new Set(
  [
    "EQ!B36",
    "EQ!C36",
    "EQ!D36",
    "EQ!B41",
    "EQ!C41",
    "EQ!D41",
    "A1!B15",
    "A1!B31",
    "P!B28",
    "P!B51",
    ...Array.from({ length: 13 }, (_, i) => `EQ!C${100 + i}`),
    ...Array.from({ length: 12 }, (_, i) => `EQ!D${118 + i}`),
  ].map(key),
);
/** Proporções que não passam de 100% (eficiências, parte usada). */
const UP_TO_ONE = new Set(
  [
    "EQ!B27",
    "EQ!C27",
    "EQ!D27",
    "EQ!B33",
    "EQ!C33",
    "EQ!D33",
    "EQ!B38",
    "EQ!C38",
    "EQ!D38",
    "EQ!B39",
    "EQ!C39",
    "EQ!D39",
    "EQ!B55",
    "A3!B18",
  ].map(key),
);
/** Entradas que valem 0 no exemplo: faixa típica para também testar valores diferentes de zero. */
const ZERO_DEFAULT_RANGE = new Map(
  Object.entries({
    "P!B13": [0, 0.8],
    "P!B17": [0, 300],
    "P!B24": [0, 200],
    "P!B40": [0, 5000],
    "P!B41": [0, 1000],
    "A1!B22": [0, 150],
    "A1!B37": [0, 300],
    "A1!B39": [0, 500],
    "A1!B45": [0, 400],
    "A3!B21": [0, 400],
    "EQ!C126": [0, 0.3],
    "EQ!E122": [0, 300],
    "EQ!E123": [0, 300],
    "EQ!E125": [0, 300],
  }).map(([k, v]) => [key(k), v]),
);
/** Linhas em branco da planilha ("para o que aparecer"): às vezes preenchidas. */
const BLANK_ROWS = [
  { "EQ!A111": "Capa de chuva", "EQ!B111": 120, "EQ!C111": 90, "EQ!E111": "Sim", "EQ!F111": 1 },
  { "EQ!A128": "Barraca extra", "EQ!B128": 2500, "EQ!C128": 0.1, "EQ!D128": 4, "EQ!E128": 50 },
  {
    "CO!A17": "Lona extra",
    "CO!B17": "Materiais e compras da fazenda",
    "CO!C17": "Por serviço",
    "CO!D17": 2,
    "CO!E17": "un",
    "CO!F17": 45,
    "CO!G17": "Sim",
  },
];

function randomNumbers(rnd) {
  const out = {};
  for (const k of inputKeys) {
    const c = cells.get(k);
    const [sheet] = k.split("!");
    if (!NUMERIC_SHEETS.has(sheet) || NOT_RANDOM.has(k) || typeof c.v !== "number") continue;
    if (c.v === 0) {
      const range = ZERO_DEFAULT_RANGE.get(k);
      if (range && rnd() < 0.5) out[k] = round4(uniform(rnd, range[0], range[1]));
      continue;
    }
    let v = c.v * uniform(rnd, 0.5, 1.5);
    if (k === key("D2!B6")) v = Math.min(v, 0.6);
    else if (UP_TO_ONE.has(k)) v = Math.min(v, 1);
    else if (isPercent(c)) v = Math.min(v, 0.95);
    out[k] = INTEGER.has(k) ? Math.max(1, Math.round(v)) : round4(v);
  }
  // Escolhas da lista de compras e dos EPIs.
  for (let row = 7; row <= 16; row++) {
    out[key(`CO!B${row}`)] = pick(rnd, cells.get(key(`CO!B${row}`)).dv);
    out[key(`CO!C${row}`)] = pick(rnd, cells.get(key(`CO!C${row}`)).dv);
    out[key(`CO!G${row}`)] = yesNo(rnd() < 0.6);
  }
  for (let row = 100; row <= 110; row++) out[key(`EQ!E${row}`)] = yesNo(rnd() < 0.4);
  for (const block of BLANK_ROWS)
    if (rnd() < 0.5) for (const [k, v] of Object.entries(block)) out[key(k)] = v;
  // Cenário personalizado e eixos das grades.
  out[key("CE!B5")] = Math.round(logUniform(rnd, 10, 3000));
  out[key("CE!B6")] = Math.round(uniform(rnd, 0, 400));
  out[key("CE!B7")] = round4(uniform(rnd, 0, 0.4));
  out[key("CE!B8")] = round4(uniform(rnd, 0.05, 0.4));
  if (rnd() < 0.3) {
    const f = uniform(rnd, 0.5, 2);
    for (let row = 24; row <= 31; row++)
      out[key(`CE!A${row}`)] = Math.round(cells.get(key(`CE!A${row}`)).v * f);
    for (const col of "DEFGH")
      out[key(`CE!${col}46`)] = Math.round(cells.get(key(`CE!${col}46`)).v * f);
  }
  return out;
}

/** Área, distância e vento: os três números que mais mudam o serviço (DOMINIO §6). */
function serviceSize(rnd) {
  return {
    [key("A1!B8")]: Math.round(logUniform(rnd, 5, 5000)),
    [key("A1!B19")]: Math.round(uniform(rnd, 0, 600)),
    [key("D2!B6")]: round4(uniform(rnd, 0, 0.4)),
  };
}

// ---------------------------------------------------------------- previsto × realizado
const date = (d) => `${String(d).padStart(2, "0")}/03/2026`;
function diaryCells(days) {
  const out = {};
  const cols = ["B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
  days.forEach((d, i) => {
    const row = 6 + i;
    const values = [
      date(i + 1),
      yesNo(d.field),
      yesNo(d.travel),
      d.ha,
      d.sprayH,
      d.mapH,
      d.crewH,
      d.cycles,
      d.genL,
      d.vehL,
      d.km,
      d.note,
    ];
    values.forEach((v, j) => {
      if (v !== undefined) out[key(`DI!${cols[j]}${row}`)] = v;
    });
  });
  return out;
}
function extraCells(list) {
  const out = {};
  list.forEach((e, i) => {
    const row = 17 + i;
    out[key(`IM!A${row}`)] = date(i + 2);
    out[key(`IM!B${row}`)] = e.description;
    out[key(`IM!C${row}`)] = e.category ?? "";
    out[key(`IM!D${row}`)] = e.value;
    out[key(`IM!E${row}`)] = e.stage ?? "Durante";
  });
  return out;
}
function applicationCells(list) {
  const out = {};
  const cols = ["B", "C", "D", "E", "F", "G", "J", "K", "L", "M", "N", "O", "P", "Q", "R"];
  list.forEach((a, i) => {
    const row = 6 + i;
    const values = [
      date(i + 1),
      a.plot,
      a.product,
      a.dose,
      a.sprayLHa,
      a.ha,
      a.flights,
      a.hours,
      a.height,
      a.speed,
      a.swath,
      a.temp,
      a.humidity,
      a.wind,
      a.note,
    ];
    values.forEach((v, j) => {
      if (v !== undefined) out[key(`DA!${cols[j]}${row}`)] = v;
    });
  });
  return out;
}
const actualPurchases = (byRow) =>
  Object.fromEntries(Object.entries(byRow).map(([row, v]) => [key(`CO!I${row}`), v]));

const ALL_EXTRA_CATEGORIES = cells.get(key("IM!C17")).dv;
const day = (o) => ({ field: true, travel: false, ...o });

const CLOSING = [
  {
    id: "fechamento-01-igual-ao-previsto",
    description: "Diário com os mesmos dias, hectares e horas do previsto",
    overrides: diaryCells(
      [50, 50, 50, 50].map((ha) =>
        day({
          ha,
          sprayH: 2.6144,
          crewH: 5.4234,
          cycles: 17.43,
          genL: 18.98,
          vehL: 11.11,
          km: 100,
        }),
      ),
    ),
  },
  {
    id: "fechamento-02-dias-a-mais",
    description: "Dois dias de campo a mais por chuva, com dois dias de viagem",
    overrides: {
      ...diaryCells([
        day({ field: false, travel: true, km: 90 }),
        day({ ha: 40, sprayH: 2.2, crewH: 6 }),
        day({ ha: 0, crewH: 2, note: "Chuva: parado" }),
        day({ ha: 55, sprayH: 2.9, crewH: 6.5 }),
        day({ ha: 0, crewH: 1.5, note: "Vento acima do limite" }),
        day({ ha: 60, sprayH: 3.1, crewH: 6.2 }),
        day({ ha: 45, sprayH: 2.4, crewH: 5.8 }),
        day({ field: false, travel: true, km: 90 }),
      ]),
      ...optionCells({ returnDaily: false }),
    },
  },
  {
    id: "fechamento-03-compras-reais",
    description: "Compras reais diferentes do previsto, inclusive diesel, EPIs e água da calda",
    overrides: actualPurchases({
      7: 250,
      8: 210,
      9: 60,
      12: 0,
      14: 95,
      15: 30,
      16: 25,
      35: 310,
      36: 455.5,
      37: 180,
      38: 160,
    }),
  },
  {
    id: "fechamento-04-imprevistos",
    description: "Imprevistos em todas as categorias e um lançamento sem categoria",
    overrides: extraCells([
      ...ALL_EXTRA_CATEGORIES.map((category, i) => ({
        description: `Gasto ${i + 1}`,
        category,
        value: 50 * (i + 1),
      })),
      { description: "Gasto sem categoria", category: "", value: 75.5 },
      {
        description: "Peça trocada antes de sair",
        category: "Conserto e peças",
        value: 120,
        stage: "Antes",
      },
    ]),
  },
  {
    id: "fechamento-05-valor-faturado",
    description: "Valor realmente faturado informado e menos hectares aplicados",
    overrides: {
      [key("PR!B8")]: 21000,
      ...diaryCells([60, 60, 60].map((ha) => day({ ha, sprayH: 3, crewH: 7 }))),
    },
  },
  {
    id: "fechamento-06-dados-do-app",
    description: "Aplicações do app do drone lançadas, com e sem dose",
    overrides: {
      ...applicationCells([
        {
          plot: "Talhão 3",
          product: "Fungicida",
          dose: 0.6,
          sprayLHa: 10,
          ha: 70,
          flights: 25,
          hours: 3.7,
          height: 3,
          speed: 7,
          swath: 9,
          temp: 27,
          humidity: 62,
          wind: 8,
        },
        {
          plot: "Talhão 3",
          product: "Fungicida",
          dose: 0.6,
          sprayLHa: 10,
          ha: 65,
          flights: 23,
          hours: 3.4,
          height: 3,
          speed: 7,
          swath: 9,
          temp: 30,
          humidity: 55,
          wind: 11,
        },
        { plot: "Talhão 4", product: "Adjuvante", sprayLHa: 10, ha: 65, flights: 22, hours: 3.3 },
        { plot: "Talhão 5", note: "Só observação, sem área" },
      ]),
      ...diaryCells([70, 65, 65].map((ha) => day({ ha, sprayH: 3.5, crewH: 6.8, cycles: 24 }))),
    },
  },
  {
    id: "fechamento-07-tudo-junto-lucro",
    description:
      "Dois drones, dorme na fazenda, piloto sobre o lucro: diário, compras, imprevistos e app",
    overrides: {
      ...optionCells({
        drones: "1+2",
        returnDaily: false,
        pilotBase: "Lucro",
        pilots: 2,
        helpers: 2,
        visit: true,
        monitoring: true,
      }),
      [key("A1!B8")]: 650,
      ...diaryCells([
        day({ field: false, travel: true, km: 120 }),
        ...[110, 120, 0, 130, 140, 150].map((ha) =>
          day({ ha, sprayH: ha / 32, crewH: ha ? 7 : 3, cycles: ha / 2.5 }),
        ),
        day({ field: false, travel: true, km: 120 }),
      ]),
      ...actualPurchases({ 7: 600, 8: 540, 9: 100, 14: 130, 36: 800 }),
      ...extraCells([
        {
          description: "Diária extra do auxiliar",
          category: "Diárias extras e pessoal",
          value: 360,
        },
        { description: "Hélice", category: "Conserto e peças", value: 900 },
        { description: "Sem categoria", value: 40 },
      ]),
      // 640 ha no app × 650 no diário: a conferência tem de dar alerta.
      ...applicationCells([
        {
          plot: "Gleba A",
          product: "Inseticida",
          dose: 0.2,
          sprayLHa: 12,
          ha: 640,
          flights: 230,
          hours: 20,
        },
      ]),
    },
  },
  {
    id: "fechamento-08-tudo-junto-sem-impostos",
    description:
      "Piloto sobre a receita sem impostos, sem mapeamento, faturado informado e muitos dias",
    overrides: {
      ...optionCells({ pilotBase: "Receita sem impostos", mapping: false, drones: "1+2+3" }),
      [key("A1!B8")]: 1800,
      [key("PR!B8")]: 175000,
      ...diaryCells(
        Array.from({ length: 14 }, (_, i) =>
          day({ ha: i === 13 ? 30 : 135, sprayH: 6, crewH: 8, genL: 25, km: 30 }),
        ),
      ),
      ...extraCells([
        {
          description: "Frete de água",
          category: "Pedágio / frete / hospedagem",
          value: 1500,
          stage: "Durante",
        },
      ]),
    },
  },
];

// ---------------------------------------------------------------- todos os casos
function buildCases() {
  const rnd = mulberry32(20261211);
  const cases = [{ id: "padrao", description: "Valores de exemplo da planilha", overrides: {} }];

  pairwise(FACTORS, rnd).forEach((options, i) => {
    cases.push({
      id: `pares-${String(i + 1).padStart(2, "0")}`,
      description: "Combinação por pares das opções; área, distância e vento sorteados",
      options,
      overrides: { ...optionCells(options), ...serviceSize(rnd) },
    });
  });

  const extremes = [
    ["menor-servico", { "A1!B8": 5, "A1!B19": 0, "D2!B6": 0 }],
    ["maior-servico", { "A1!B8": 5000, "A1!B19": 600, "D2!B6": 0.4 }],
    ["pequeno-e-longe", { "A1!B8": 5, "A1!B19": 600, "D2!B6": 0.4 }],
    ["grande-e-perto", { "A1!B8": 5000, "A1!B19": 0, "D2!B6": 0 }],
  ];
  for (const [id, values] of extremes)
    cases.push({
      id: `extremo-${id}`,
      description: "Limites de área (5 a 5.000 ha), distância (0 a 600 km) e vento (0 a 40%)",
      overrides: Object.fromEntries(Object.entries(values).map(([k, v]) => [key(k), v])),
    });

  for (let i = 0; i < 24; i++) {
    const options = Object.fromEntries(FACTORS.map(([name, levels]) => [name, pick(rnd, levels)]));
    if (rnd() < 0.5) options.marketPrice = Math.round(uniform(rnd, 40, 250));
    cases.push({
      id: `sorteio-${String(i + 1).padStart(2, "0")}`,
      description: "Opções e quase todos os números sorteados (semente fixa)",
      options,
      overrides: { ...randomNumbers(rnd), ...optionCells(options), ...serviceSize(rnd) },
    });
  }

  const edges = [
    [
      "tanque-limita",
      "Taxa de aplicação alta: o tanque acaba antes da bateria",
      { [key("A1!B9")]: 30 },
    ],
    [
      "abaixo-da-margem",
      "Preço praticado com lucro, mas abaixo da margem desejada",
      optionCells({ marketPrice: 110 }),
    ],
    [
      "divisor-minimo",
      "Dois pilotos com 45% cada: a parte dos pilotos para em 90% e o divisor do preço para em 0,05",
      { [key("P!B15")]: 0.45, ...optionCells({ pilots: 2, pilotBase: "Receita bruta" }) },
    ],
    ["zero-baterias", "Kit sem baterias informadas", { [key("EQ!B36")]: 0 }],
    [
      "sem-drone-ativo",
      "Nenhum drone marcado para o serviço (bloqueado no produto)",
      optionCells({ drones: "nenhum" }),
    ],
  ];
  for (const [id, description, overrides, allowErrors] of edges)
    cases.push({
      id: `borda-${id}`,
      description,
      overrides,
      ...(allowErrors ? { allowErrors } : {}),
    });

  cases.push(...CLOSING);

  cases.push({
    id: "area-zero",
    description: "Área 0 (ADR-0011): bloqueada no produto; documenta o que a planilha faz",
    allowErrors: true,
    overrides: { [key("A1!B8")]: 0 },
  });
  return cases;
}

// ---------------------------------------------------------------- arquivos
const sortObject = (o) =>
  Object.fromEntries(
    Object.keys(o)
      .sort(byCell)
      .map((k) => [k, o[k]]),
  );
const json = (x) => `${JSON.stringify(x, null, 2)}\n`;

function render() {
  const files = new Map();
  const defaults = Object.fromEntries(inputKeys.map((k) => [k, cells.get(k).v ?? null]));
  const choices = Object.fromEntries(
    inputKeys.filter((k) => cells.get(k).dv).map((k) => [k, cells.get(k).dv]),
  );
  const labels = Object.fromEntries(formulaKeys.map((k) => [k, rowLabel(k)]));
  const summary = [];
  let excelChecked = 0;

  for (const c of buildCases()) {
    const { outputs, errors } = evaluate(c.overrides);
    if (errors.length && !c.allowErrors)
      throw new Error(`Caso ${c.id} gerou erros na planilha:\n${errors.slice(0, 10).join("\n")}`);
    if (c.id === "padrao") excelChecked = checkOracleAgainstExcel(outputs);
    const file = {
      id: c.id,
      description: c.description,
      ...(c.options ? { options: c.options } : {}),
      ...(c.allowErrors ? { errors } : {}),
      overrides: sortObject(c.overrides),
      outputs,
    };
    files.set(`${c.id}.json`, json(file));
    summary.push({ id: c.id, overrides: Object.keys(c.overrides).length, errors: errors.length });
  }

  files.set(
    "_base.json",
    json({
      source: "reference/modelo-excel.json (oráculo: reference/interpretador-de-formulas.js)",
      generator: "scripts/gen-golden.mjs",
      excelCheckedCells: excelChecked,
      cases: summary.map((s) => s.id),
      inputs: defaults,
      choices,
      labels,
    }),
  );
  return { files, summary, excelChecked };
}

function main() {
  const check = process.argv.includes("--check");
  const { files, summary, excelChecked } = render();
  if (check) {
    const existing = existsSync(OUT) ? readdirSync(OUT).filter((f) => f.endsWith(".json")) : [];
    const problems = [];
    for (const [name, content] of files) {
      const path = join(OUT, name);
      if (!existsSync(path)) problems.push(`falta ${name}`);
      else if (readFileSync(path, "utf8") !== content) problems.push(`diferente: ${name}`);
    }
    for (const name of existing) if (!files.has(name)) problems.push(`sobrando: ${name}`);
    if (problems.length) {
      console.error(
        `Casos de ouro desatualizados. Rode "pnpm gen:golden".\n${problems.join("\n")}`,
      );
      process.exit(1);
    }
    console.log(`Casos de ouro em dia: ${files.size - 1} casos.`);
    return;
  }
  if (existsSync(OUT)) rmSync(OUT, { recursive: true });
  mkdirSync(OUT, { recursive: true });
  for (const [name, content] of files) writeFileSync(join(OUT, name), content);
  const withErrors = summary.filter((s) => s.errors);
  console.log(
    `${summary.length} casos gravados em ${OUT}\n` +
      `Oráculo conferido com o Excel no caso padrão: ${excelChecked} células, 0 divergências.\n` +
      `Fórmulas por caso: ${formulaKeys.length}. Entradas: ${inputKeys.length}.` +
      (withErrors.length
        ? `\nCasos com erro esperado: ${withErrors.map((s) => `${s.id} (${s.errors})`).join(", ")}`
        : ""),
  );
}

main();
