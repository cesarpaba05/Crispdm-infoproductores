export type CrispPhaseId =
  | 'fase1'
  | 'fase2'
  | 'fase3'
  | 'fase4'
  | 'fase5'
  | 'fase6';

export type ModelingSubTab = 'descriptivo' | 'regresion' | 'arbol';

export interface CampanaRow {
  campana: string;
  producto_principal: string;
  estrategia: 'Lanzamiento' | 'Evergreen' | string;
  objetivo: 'Compra' | 'Captación de leads' | string;
  temperatura: string;
  gasto_usd: number;
  compras_meta: number;
  leads: number;
  impresiones: number;
  alcance: number;
  frecuencia: number;
  clics_enlace: number;
  visitas_destino: number;
  inicio_informe: string;
  fin_informe: string;
  cpc_enlace_usd: number;
  costo_por_compra_meta_usd: number | null;
  ctr_enlace_pct: number;
}

export interface ResumenCombinacionRow {
  ranking: number;
  combinacion: string;
  producto_principal: string;
  estrategia: string;
  ventas: number;
  compradores: number;
  ingreso_recibido_usd: number;
  valor_pagado_usd: number;
  pauta_usd: number;
  retorno_pauta: number;
  ticket_promedio_usd: number;
  costo_por_venta_usd: number;
}

export interface VentaRow {
  id_venta: string;
  fecha_venta: string;
  fecha_dia: string;
  producto: string;
  estrategia: string;
  estatus: string;
  pais: string;
  forma_pago: string;
  moneda_compra: string;
  valor_pagado_usd: number;
  ingreso_recibido_usd: number;
  comprador_id: string;
  producto_principal: string;
  tipo_item: string;
  combinacion: string;
}

export interface PurchaseCampaignPoint extends CampanaRow {
  ticket_usado_usd: number;
  ingreso_estimado_usd: number;
  retorno_campana: number;
  cpm_usd: number;
}

export interface OlsCoefficient {
  term: string;
  label: string;
  estimate: number;
  stdError: number;
  tStat: number;
}

export interface OlsModelResult {
  id: string;
  nombre: string;
  formula: string;
  n: number;
  k: number;
  rSquared: number;
  adjRSquared: number;
  rmse: number;
  coefficients: OlsCoefficient[];
  predictions: {
    campana: string;
    estrategia: string;
    observado: number;
    predicho: number;
    residuo: number;
  }[];
}

export type TreeSplitVariable =
  | 'estrategia'
  | 'cpc_enlace_usd'
  | 'frecuencia'
  | 'ctr_enlace_pct'
  | 'cpm_usd';

export interface TreeLeafStats {
  label: string;
  condition: string;
  n: number;
  mean: number;
  min: number;
  max: number;
  sse: number;
  campaigns: PurchaseCampaignPoint[];
}

export interface TreeVariableEvaluation {
  variable: TreeSplitVariable;
  label: string;
  isCategorical: boolean;
  splitDescription: string;
  threshold: number | null;
  sst: number;
  sseSplit: number;
  varianceExplainedPct: number;
  leftLeaf: TreeLeafStats;
  rightLeaf: TreeLeafStats;
}

export interface DailySalesPoint {
  date: string;
  lanzamientoVentas: number;
  evergreenVentas: number;
  lanzamientoIngreso: number;
  evergreenIngreso: number;
  totalVentas: number;
  totalIngreso: number;
  aprobadoVentas: number;
}

export interface AnalyticsDataset {
  campanas: CampanaRow[];
  resumen: ResumenCombinacionRow[];
  ventas: VentaRow[];
}
