import React, { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AnalyticsDataset } from '../../types/analytics';
import {
  buildPurchaseCampaignPoints,
  formatCurrencyUsd,
  formatIntEs,
  formatNumberEs,
  runOlsModels,
} from '../../lib/statistics';

interface Phase5EvaluationProps {
  dataset: AnalyticsDataset;
}

export const Phase5Evaluation: React.FC<Phase5EvaluationProps> = ({ dataset }) => {
  const { resumen, campanas, ventas } = dataset;

  const evalMetrics = useMemo(() => {
    const lanz = resumen.find((r) => r.estrategia === 'Lanzamiento');
    const ever = resumen.find((r) => r.estrategia === 'Evergreen');

    const purchasePoints = buildPurchaseCampaignPoints(campanas, resumen);
    const olsModels = runOlsModels(purchasePoints);
    const estrategiaModel = olsModels.find((m) => m.id === 'm1');
    const estrategiaCoef = estrategiaModel?.coefficients[1]?.estimate ?? 3.0;
    const estrategiaR2 = estrategiaModel?.rSquared ?? 0.8901;

    const novCampaigns = campanas.filter((c) => c.campana.includes('09-11-2026'));
    const novSpend = novCampaigns.reduce((acc, c) => acc + c.gasto_usd, 0);

    const novHotmartVentas = ventas.filter(
      (v) =>
        v.estrategia === 'Evergreen' &&
        v.estatus === 'Completo' &&
        v.fecha_dia >= '2026-11-09'
    );
    const novHotmartIngreso = novHotmartVentas.reduce(
      (acc, v) => acc + v.ingreso_recibido_usd,
      0
    );
    const novRetornoHotmart = novSpend > 0 ? novHotmartIngreso / novSpend : 0;

    return {
      lanz,
      ever,
      estrategiaCoef,
      estrategiaR2,
      novSpend,
      novHotmartCount: novHotmartVentas.length,
      novHotmartIngreso,
      novRetornoHotmart,
      novCampaigns,
    };
  }, [resumen, campanas, ventas]);

  return (
    <section className="space-y-8">
      {/* Encabezado de fase + línea explicativa obligatoria */}
      <header className="bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/60 border border-slate-200 rounded-xl p-6 space-y-2">
        <p className="text-xs font-semibold text-indigo-700">
          Fase 5 · Evaluación
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Respuesta al negocio, aporte por modelo, alerta y límites
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          En esta fase se contrastan los resultados del modelado frente al criterio de éxito del negocio, se detectan focos de pérdida y se documentan los supuestos y límites del análisis.
        </p>
      </header>

      {/* Respuesta directa a la pregunta de negocio sobre bloque ejecutivo oscuro */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-slate-800 rounded-xl p-6 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold text-indigo-300">
              Respuesta a la pregunta de negocio
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              Mujer Metabólica × Lanzamiento es la combinación más rentable (9,34 frente a 1,33)
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Por cada dólar invertido en Meta, el lanzamiento de Mujer Metabólica generó{' '}
              <strong className="font-mono-tabular text-white">
                {formatNumberEs(evalMetrics.lanz?.retorno_pauta ?? 9.34, 2)} USD
              </strong>{' '}
              de ingreso recibido en Hotmart, es decir,{' '}
              <strong className="font-mono-tabular text-indigo-200">7,0 veces</strong> el retorno del producto evergreen 50 Recetas AirFryer (
              <strong className="font-mono-tabular text-teal-300">
                {formatNumberEs(evalMetrics.ever?.retorno_pauta ?? 1.33, 2)}
              </strong>
              ). La ventaja proviene tanto de un ticket promedio mayor (24,48 vs 5,81 USD) como de un menor costo por venta (2,62 vs 4,39 USD).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 shrink-0">
            <div className="border border-indigo-500/50 bg-indigo-900/50 rounded-xl px-5 py-4 text-center">
              <p className="text-xs font-medium text-indigo-200">Mujer Metabólica × Lanzamiento</p>
              <p className="font-mono-tabular text-3xl font-bold text-white mt-1">
                {formatNumberEs(evalMetrics.lanz?.retorno_pauta ?? 9.34, 2)}
              </p>
              <p className="text-xs font-mono-tabular text-indigo-200/80 mt-1">
                {formatCurrencyUsd(evalMetrics.lanz?.ingreso_recibido_usd ?? 7074.67)} /{' '}
                {formatCurrencyUsd(evalMetrics.lanz?.pauta_usd ?? 757.62)}
              </p>
            </div>
            <div className="border border-teal-500/40 bg-teal-950/60 rounded-xl px-5 py-4 text-center">
              <p className="text-xs font-medium text-teal-200">50 Recetas AirFryer × Evergreen</p>
              <p className="font-mono-tabular text-3xl font-bold text-teal-300 mt-1">
                {formatNumberEs(evalMetrics.ever?.retorno_pauta ?? 1.33, 2)}
              </p>
              <p className="text-xs font-mono-tabular text-teal-200/80 mt-1">
                {formatCurrencyUsd(evalMetrics.ever?.ingreso_recibido_usd ?? 1493.77)} /{' '}
                {formatCurrencyUsd(evalMetrics.ever?.pauta_usd ?? 1127.16)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cuadro de cómo aporta cada modelo */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Cómo aporta cada modelo a la decisión
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Complementariedad de las tres técnicas adoptadas en la Fase 4.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-indigo-200 rounded-xl p-5 bg-gradient-to-b from-indigo-50/70 to-white space-y-2">
            <p className="text-xs font-semibold text-indigo-700">1. Análisis descriptivo</p>
            <h3 className="text-base font-bold text-slate-900">Ordena</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Establece el ranking oficial de combinaciones (9,34 vs 1,33) y demuestra exactamente por qué difieren mediante la identidad ticket ÷ costo por venta.
            </p>
          </div>

          <div className="border border-teal-200 rounded-xl p-5 bg-gradient-to-b from-teal-50/70 to-white space-y-2">
            <p className="text-xs font-semibold text-teal-700">2. Regresión OLS</p>
            <h3 className="text-base font-bold text-slate-900">Cuantifica</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Mide el efecto marginal en las 6 campañas de compra: la estrategia Lanzamiento suma{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                +{formatNumberEs(evalMetrics.estrategiaCoef, 2)}
              </span>{' '}
              puntos de retorno (R² ={' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                {formatNumberEs(evalMetrics.estrategiaR2, 4)}
              </span>
              ), superando ampliamente al CPC o la frecuencia por sí solos.
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-b from-slate-100/80 to-white space-y-2">
            <p className="text-xs font-semibold text-slate-700">3. Árbol de decisión</p>
            <h3 className="text-base font-bold text-slate-900">Convierte en regla</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Resume el criterio en una regla operativa directa: si la estrategia es Lanzamiento, el retorno medio esperado por campaña de compra es 4,04; si es Evergreen, cae a 1,04.
            </p>
          </div>
        </div>
      </div>

      {/* Alerta destacada: campañas AirFryer 09-11-2026 */}
      <div className="bg-gradient-to-b from-red-50/90 to-red-50/40 border border-red-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-red-800">
              Alerta de rentabilidad negativa en cohorte reciente
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              Las campañas de AirFryer fechadas 09-11-2026 tienen retorno {formatNumberEs(evalMetrics.novRetornoHotmart, 2)} ({formatCurrencyUsd(evalMetrics.novHotmartIngreso)} de ingreso frente a {formatCurrencyUsd(evalMetrics.novSpend)} de pauta)
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Aunque el acumulado histórico de AirFryer cierra en 1,33, la cohorte lanzada el 09-11-2026 opera por debajo del punto de equilibrio (1,00): entre el 09-11-2026 y el cierre de ventas completas se registraron{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">{formatIntEs(evalMetrics.novHotmartCount)}</span> ventas por{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">{formatCurrencyUsd(evalMetrics.novHotmartIngreso)}</span> contra{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">{formatCurrencyUsd(evalMetrics.novSpend)}</span> invertidos en Cold y Warm.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {evalMetrics.novCampaigns.map((c) => {
            const metaRet = (c.compras_meta * 5.81) / Math.max(c.gasto_usd, 1);
            return (
              <div
                key={c.campana}
                className="bg-white border border-red-200 rounded-lg px-4 py-3.5 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{c.campana}</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Gasto {formatCurrencyUsd(c.gasto_usd)} · {c.compras_meta} compras Meta · Costo/Compra{' '}
                    {formatCurrencyUsd(c.costo_por_compra_meta_usd ?? 0)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-slate-500">Retorno Meta</p>
                  <p
                    className={`font-mono-tabular text-lg font-bold ${
                      metaRet < 1 ? 'text-red-700' : 'text-teal-700'
                    }`}
                  >
                    {formatNumberEs(metaRet, 2)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Supuestos y límites */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          Supuestos y límites del análisis
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-600">
          <div className="border border-amber-200/80 bg-amber-50/40 rounded-lg p-4 space-y-1.5">
            <h3 className="font-semibold text-slate-900">
              1. Fechas tomadas del nombre de campaña
            </h3>
            <p className="leading-relaxed">
              Las exportaciones de Meta consolidan el rango completo del informe (2026-05-15 a 2026-11-28), por lo que las fechas de corte (09-11-2026 y 26-08-2026) se leen directamente del nombre de cada campaña.
            </p>
          </div>
          <div className="border border-amber-200/80 bg-amber-50/40 rounded-lg p-4 space-y-1.5">
            <h3 className="font-semibold text-slate-900">
              2. Pauta de leads atribuida al lanzamiento
            </h3>
            <p className="leading-relaxed">
              La totalidad del gasto en captación de leads (661,61 USD en tráfico frío y tibio) se asigna a Mujer Metabólica × Lanzamiento dentro del denominador global (757,62 USD), ya que alimenta ese ciclo de venta.
            </p>
          </div>
          <div className="border border-amber-200/80 bg-amber-50/40 rounded-lg p-4 space-y-1.5">
            <h3 className="font-semibold text-slate-900">
              3. Modelado exploratorio con n = 6
            </h3>
            <p className="leading-relaxed">
              Las regresiones OLS y el árbol de profundidad 1 se estiman sobre 6 campañas de compra. Los resultados son exploratorios y direccionales, no pruebas de inferencia causal confirmatoria.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
