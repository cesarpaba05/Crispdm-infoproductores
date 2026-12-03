import {
  CampanaRow,
  DailySalesPoint,
  OlsCoefficient,
  OlsModelResult,
  PurchaseCampaignPoint,
  ResumenCombinacionRow,
  TreeLeafStats,
  TreeSplitVariable,
  TreeVariableEvaluation,
  VentaRow,
} from '../types/analytics';

export function formatNumberEs(value: number, decimals = 2): string {
  return value.toLocaleString('es-CR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrencyUsd(value: number, decimals = 2): string {
  return `${formatNumberEs(value, decimals)} USD`;
}

export function formatIntEs(value: number): string {
  return Math.round(value).toLocaleString('es-CR');
}

export function buildDailySalesSeries(
  ventas: VentaRow[],
  includeAprobado: boolean
): DailySalesPoint[] {
  const map = new Map<string, DailySalesPoint>();

  for (const row of ventas) {
    const isAprobado = row.estatus === 'Aprobado';
    if (!includeAprobado && isAprobado) continue;

    const existing = map.get(row.fecha_dia) ?? {
      date: row.fecha_dia,
      lanzamientoVentas: 0,
      evergreenVentas: 0,
      lanzamientoIngreso: 0,
      evergreenIngreso: 0,
      totalVentas: 0,
      totalIngreso: 0,
      aprobadoVentas: 0,
    };

    if (row.estrategia === 'Lanzamiento') {
      existing.lanzamientoVentas += 1;
      existing.lanzamientoIngreso += row.ingreso_recibido_usd;
    } else {
      existing.evergreenVentas += 1;
      existing.evergreenIngreso += row.ingreso_recibido_usd;
    }

    if (isAprobado) {
      existing.aprobadoVentas += 1;
    }

    existing.totalVentas += 1;
    existing.totalIngreso += row.ingreso_recibido_usd;
    map.set(row.fecha_dia, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function buildPurchaseCampaignPoints(
  campanas: CampanaRow[],
  resumen: ResumenCombinacionRow[]
): PurchaseCampaignPoint[] {
  const ticketMap = new Map<string, number>();
  for (const item of resumen) {
    ticketMap.set(item.producto_principal, item.ticket_promedio_usd);
  }

  return campanas
    .filter((c) => c.objetivo === 'Compra')
    .map((c) => {
      const fallbackTicket = c.producto_principal === 'Mujer Metabólica' ? 24.48 : 5.81;
      const ticket = ticketMap.get(c.producto_principal) ?? fallbackTicket;
      const ingresoEstimado = c.compras_meta * ticket;
      const retorno = c.gasto_usd > 0 ? ingresoEstimado / c.gasto_usd : 0;
      const cpm = c.impresiones > 0 ? (c.gasto_usd / c.impresiones) * 1000 : 0;

      return {
        ...c,
        ticket_usado_usd: ticket,
        ingreso_estimado_usd: ingresoEstimado,
        retorno_campana: retorno,
        cpm_usd: cpm,
      };
    });
}

function invertMatrix(matrix: number[][]): number[][] {
  const n = matrix.length;
  const aug: number[][] = matrix.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);

  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxAbs = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(aug[r][col]) > maxAbs) {
        maxAbs = Math.abs(aug[r][col]);
        pivotRow = r;
      }
    }

    if (maxAbs < 1e-12) {
      throw new Error('Matriz singular al resolver OLS.');
    }

    if (pivotRow !== col) {
      const temp = aug[col];
      aug[col] = aug[pivotRow];
      aug[pivotRow] = temp;
    }

    const pivot = aug[col][col];
    for (let j = 0; j < 2 * n; j += 1) {
      aug[col][j] /= pivot;
    }

    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const factor = aug[r][col];
      for (let j = 0; j < 2 * n; j += 1) {
        aug[r][j] -= factor * aug[col][j];
      }
    }
  }

  return aug.map((row) => row.slice(n));
}

function solveOls(
  id: string,
  nombre: string,
  formula: string,
  points: PurchaseCampaignPoint[],
  predictors: { term: string; label: string; extract: (p: PurchaseCampaignPoint) => number }[]
): OlsModelResult {
  const n = points.length;
  const pCount = predictors.length + 1; // including intercept
  const y = points.map((pt) => pt.retorno_campana);

  // Design matrix X (n x pCount)
  const X: number[][] = points.map((pt) => [
    1,
    ...predictors.map((pred) => pred.extract(pt)),
  ]);

  // X^T X (pCount x pCount)
  const XtX: number[][] = Array.from({ length: pCount }, () =>
    Array.from({ length: pCount }, () => 0)
  );
  // X^T y (pCount)
  const Xty: number[] = Array.from({ length: pCount }, () => 0);

  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < pCount; j += 1) {
      Xty[j] += X[i][j] * y[i];
      for (let k = 0; k < pCount; k += 1) {
        XtX[j][k] += X[i][j] * X[i][k];
      }
    }
  }

  const XtXInv = invertMatrix(XtX);
  const beta = XtXInv.map((row) =>
    row.reduce((acc, val, idx) => acc + val * Xty[idx], 0)
  );

  const yMean = y.reduce((a, b) => a + b, 0) / n;
  const yHat = X.map((row) => row.reduce((acc, val, idx) => acc + val * beta[idx], 0));
  const residuals = y.map((yi, i) => yi - yHat[i]);

  const sse = residuals.reduce((acc, r) => acc + r * r, 0);
  const sst = y.reduce((acc, yi) => acc + (yi - yMean) ** 2, 0);
  const rSquared = sst > 0 ? 1 - sse / sst : 0;

  const dfModel = predictors.length;
  const dfResid = Math.max(n - pCount, 1);
  const adjRSquared =
    n - pCount > 0 ? 1 - ((1 - rSquared) * (n - 1)) / (n - pCount) : 0;
  const sigma2 = sse / dfResid;
  const rmse = Math.sqrt(sse / n);

  const terms = [
    { term: 'intercepto', label: 'Intercepto (β₀)' },
    ...predictors.map((pr) => ({ term: pr.term, label: pr.label })),
  ];

  const coefficients: OlsCoefficient[] = terms.map((t, j) => {
    const stdError = Math.sqrt(Math.max(XtXInv[j][j] * sigma2, 0));
    const tStat = stdError > 0 ? beta[j] / stdError : 0;
    return {
      term: t.term,
      label: t.label,
      estimate: beta[j],
      stdError,
      tStat,
    };
  });

  const predictions = points.map((pt, i) => ({
    campana: pt.campana,
    estrategia: pt.estrategia,
    observado: y[i],
    predicho: yHat[i],
    residuo: residuals[i],
  }));

  return {
    id,
    nombre,
    formula,
    n,
    k: dfModel,
    rSquared,
    adjRSquared,
    rmse,
    coefficients,
    predictions,
  };
}

export function runOlsModels(points: PurchaseCampaignPoint[]): OlsModelResult[] {
  if (points.length < 4) return [];

  return [
    solveOls(
      'm1',
      'Modelo 1 · Estrategia',
      'retorno = β₀ + β₁ · Lanzamiento',
      points,
      [
        {
          term: 'estrategia_lanzamiento',
          label: 'Estrategia = Lanzamiento (1 vs 0)',
          extract: (p) => (p.estrategia === 'Lanzamiento' ? 1 : 0),
        },
      ]
    ),
    solveOls(
      'm2',
      'Modelo 2 · CPC de enlace',
      'retorno = β₀ + β₁ · cpc_enlace_usd',
      points,
      [
        {
          term: 'cpc_enlace_usd',
          label: 'CPC de enlace (USD)',
          extract: (p) => p.cpc_enlace_usd,
        },
      ]
    ),
    solveOls(
      'm3',
      'Modelo 3 · Frecuencia',
      'retorno = β₀ + β₁ · frecuencia',
      points,
      [
        {
          term: 'frecuencia',
          label: 'Frecuencia',
          extract: (p) => p.frecuencia,
        },
      ]
    ),
    solveOls(
      'm4',
      'Modelo 4 · CPC + Frecuencia',
      'retorno = β₀ + β₁ · cpc_enlace_usd + β₂ · frecuencia',
      points,
      [
        {
          term: 'cpc_enlace_usd',
          label: 'CPC de enlace (USD)',
          extract: (p) => p.cpc_enlace_usd,
        },
        {
          term: 'frecuencia',
          label: 'Frecuencia',
          extract: (p) => p.frecuencia,
        },
      ]
    ),
  ];
}

function buildLeafStats(
  label: string,
  condition: string,
  campaigns: PurchaseCampaignPoint[]
): TreeLeafStats {
  const n = campaigns.length;
  const values = campaigns.map((c) => c.retorno_campana);
  const mean = n > 0 ? values.reduce((a, b) => a + b, 0) / n : 0;
  const sse = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  return {
    label,
    condition,
    n,
    mean,
    min: n > 0 ? Math.min(...values) : 0,
    max: n > 0 ? Math.max(...values) : 0,
    sse,
    campaigns,
  };
}

export function evaluateDepth1RegressionTree(
  points: PurchaseCampaignPoint[]
): TreeVariableEvaluation[] {
  if (points.length < 2) return [];
  const allValues = points.map((p) => p.retorno_campana);
  const globalMean = allValues.reduce((a, b) => a + b, 0) / points.length;
  const sst = allValues.reduce((acc, v) => acc + (v - globalMean) ** 2, 0);

  const results: TreeVariableEvaluation[] = [];

  // 1. Categorical split: estrategia (Lanzamiento vs Evergreen)
  {
    const left = points.filter((p) => p.estrategia === 'Lanzamiento');
    const right = points.filter((p) => p.estrategia !== 'Lanzamiento');
    const leftLeaf = buildLeafStats('Hoja A · Lanzamiento', 'estrategia = Lanzamiento', left);
    const rightLeaf = buildLeafStats('Hoja B · Evergreen', 'estrategia = Evergreen', right);
    const sseSplit = leftLeaf.sse + rightLeaf.sse;
    const varianceExplainedPct = sst > 0 ? ((sst - sseSplit) / sst) * 100 : 0;

    results.push({
      variable: 'estrategia',
      label: 'Estrategia',
      isCategorical: true,
      splitDescription: 'Lanzamiento vs Evergreen',
      threshold: null,
      sst,
      sseSplit,
      varianceExplainedPct,
      leftLeaf,
      rightLeaf,
    });
  }

  // 2. Numeric splits
  const numericVars: {
    variable: Exclude<TreeSplitVariable, 'estrategia'>;
    label: string;
    decimals: number;
    unit: string;
    extract: (p: PurchaseCampaignPoint) => number;
  }[] = [
    {
      variable: 'cpc_enlace_usd',
      label: 'CPC de enlace (USD)',
      decimals: 3,
      unit: 'USD',
      extract: (p) => p.cpc_enlace_usd,
    },
    {
      variable: 'frecuencia',
      label: 'Frecuencia',
      decimals: 2,
      unit: '',
      extract: (p) => p.frecuencia,
    },
    {
      variable: 'ctr_enlace_pct',
      label: 'CTR de enlace (%)',
      decimals: 2,
      unit: '%',
      extract: (p) => p.ctr_enlace_pct,
    },
    {
      variable: 'cpm_usd',
      label: 'CPM (USD)',
      decimals: 2,
      unit: 'USD',
      extract: (p) => p.cpm_usd,
    },
  ];

  for (const nv of numericVars) {
    const distinctSorted = Array.from(
      new Set(points.map((p) => nv.extract(p)))
    ).sort((a, b) => a - b);

    let bestEval: TreeVariableEvaluation | null = null;

    for (let i = 0; i < distinctSorted.length - 1; i += 1) {
      const threshold = (distinctSorted[i] + distinctSorted[i + 1]) / 2;
      const left = points.filter((p) => nv.extract(p) <= threshold);
      const right = points.filter((p) => nv.extract(p) > threshold);
      if (left.length === 0 || right.length === 0) continue;

      const thrFmt = formatNumberEs(threshold, nv.decimals);
      const unitSuffix = nv.unit ? ` ${nv.unit}` : '';
      const leftLeaf = buildLeafStats(
        `Hoja Izq. (≤ ${thrFmt}${unitSuffix})`,
        `${nv.label} ≤ ${thrFmt}${unitSuffix}`,
        left
      );
      const rightLeaf = buildLeafStats(
        `Hoja Der. (> ${thrFmt}${unitSuffix})`,
        `${nv.label} > ${thrFmt}${unitSuffix}`,
        right
      );
      const sseSplit = leftLeaf.sse + rightLeaf.sse;
      const varianceExplainedPct = sst > 0 ? ((sst - sseSplit) / sst) * 100 : 0;

      if (!bestEval || sseSplit < bestEval.sseSplit) {
        bestEval = {
          variable: nv.variable,
          label: nv.label,
          isCategorical: false,
          splitDescription: `≤ ${thrFmt}${unitSuffix} vs > ${thrFmt}${unitSuffix}`,
          threshold,
          sst,
          sseSplit,
          varianceExplainedPct,
          leftLeaf,
          rightLeaf,
        };
      }
    }

    if (bestEval) {
      results.push(bestEval);
    }
  }

  return results.sort((a, b) => b.varianceExplainedPct - a.varianceExplainedPct);
}
