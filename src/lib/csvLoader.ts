import {
  AnalyticsDataset,
  CampanaRow,
  ResumenCombinacionRow,
  VentaRow,
} from '../types/analytics';

function parseCsvLines(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, '').trim();
  if (!cleaned) return [];

  const lines = cleaned.split(/\r?\n/);
  return lines.map((line) => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  });
}

function toNum(value: string | undefined): number {
  if (!value) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toNullableNum(value: string | undefined): number | null {
  if (!value || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseCampanasCsv(text: string): CampanaRow[] {
  const rows = parseCsvLines(text);
  if (rows.length < 2) return [];
  const headers = rows[0];
  const idx = (name: string) => headers.indexOf(name);

  return rows.slice(1).map((r) => ({
    campana: r[idx('campana')] ?? '',
    producto_principal: r[idx('producto_principal')] ?? '',
    estrategia: r[idx('estrategia')] ?? '',
    objetivo: r[idx('objetivo')] ?? '',
    temperatura: r[idx('temperatura')] ?? '',
    gasto_usd: toNum(r[idx('gasto_usd')]),
    compras_meta: toNum(r[idx('compras_meta')]),
    leads: toNum(r[idx('leads')]),
    impresiones: toNum(r[idx('impresiones')]),
    alcance: toNum(r[idx('alcance')]),
    frecuencia: toNum(r[idx('frecuencia')]),
    clics_enlace: toNum(r[idx('clics_enlace')]),
    visitas_destino: toNum(r[idx('visitas_destino')]),
    inicio_informe: r[idx('inicio_informe')] ?? '',
    fin_informe: r[idx('fin_informe')] ?? '',
    cpc_enlace_usd: toNum(r[idx('cpc_enlace_usd')]),
    costo_por_compra_meta_usd: toNullableNum(r[idx('costo_por_compra_meta_usd')]),
    ctr_enlace_pct: toNum(r[idx('ctr_enlace_pct')]),
  }));
}

export function parseResumenCsv(text: string): ResumenCombinacionRow[] {
  const rows = parseCsvLines(text);
  if (rows.length < 2) return [];
  const headers = rows[0];
  const idx = (name: string) => headers.indexOf(name);

  return rows.slice(1).map((r) => ({
    ranking: toNum(r[idx('ranking')]),
    combinacion: r[idx('combinacion')] ?? '',
    producto_principal: r[idx('producto_principal')] ?? '',
    estrategia: r[idx('estrategia')] ?? '',
    ventas: toNum(r[idx('ventas')]),
    compradores: toNum(r[idx('compradores')]),
    ingreso_recibido_usd: toNum(r[idx('ingreso_recibido_usd')]),
    valor_pagado_usd: toNum(r[idx('valor_pagado_usd')]),
    pauta_usd: toNum(r[idx('pauta_usd')]),
    retorno_pauta: toNum(r[idx('retorno_pauta')]),
    ticket_promedio_usd: toNum(r[idx('ticket_promedio_usd')]),
    costo_por_venta_usd: toNum(r[idx('costo_por_venta_usd')]),
  }));
}

export function parseVentasCsv(text: string): VentaRow[] {
  const rows = parseCsvLines(text);
  if (rows.length < 2) return [];
  const headers = rows[0];
  const idx = (name: string) => headers.indexOf(name);

  return rows.slice(1).map((r) => {
    const fecha_venta = r[idx('fecha_venta')] ?? '';
    return {
      id_venta: r[idx('id_venta')] ?? '',
      fecha_venta,
      fecha_dia: fecha_venta.slice(0, 10),
      producto: r[idx('producto')] ?? '',
      estrategia: r[idx('estrategia')] ?? '',
      estatus: r[idx('estatus')] ?? '',
      pais: r[idx('pais')] ?? '',
      forma_pago: r[idx('forma_pago')] ?? '',
      moneda_compra: r[idx('moneda_compra')] ?? '',
      valor_pagado_usd: toNum(r[idx('valor_pagado_usd')]),
      ingreso_recibido_usd: toNum(r[idx('ingreso_recibido_usd')]),
      comprador_id: r[idx('comprador_id')] ?? '',
      producto_principal: r[idx('producto_principal')] ?? '',
      tipo_item: r[idx('tipo_item')] ?? '',
      combinacion: r[idx('combinacion')] ?? '',
    };
  });
}

export async function loadAnalyticsDataset(): Promise<AnalyticsDataset> {
  const [campanasRes, resumenRes, ventasRes] = await Promise.all([
    fetch('/assets/aistudio/campanas_unificadas_49c5b135.csv'),
    fetch('/assets/aistudio/resumen_por_combinacion_b58ecaea.csv'),
    fetch('/assets/aistudio/ventas_unificadas_daf786c0.csv'),
  ]);

  if (!campanasRes.ok || !resumenRes.ok || !ventasRes.ok) {
    throw new Error('No se pudieron cargar los archivos CSV de análisis.');
  }

  const [campanasText, resumenText, ventasText] = await Promise.all([
    campanasRes.text(),
    resumenRes.text(),
    ventasRes.text(),
  ]);

  return {
    campanas: parseCampanasCsv(campanasText),
    resumen: parseResumenCsv(resumenText),
    ventas: parseVentasCsv(ventasText),
  };
}
