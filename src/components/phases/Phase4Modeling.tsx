import React, { useMemo, useState } from 'react';
import { AnalyticsDataset, ModelingSubTab } from '../../types/analytics';
import {
  buildPurchaseCampaignPoints,
  evaluateDepth1RegressionTree,
  formatCurrencyUsd,
  formatIntEs,
  formatNumberEs,
  runOlsModels,
} from '../../lib/statistics';
import { ScatterCpcChart } from '../charts/ScatterCpcChart';
import { DecisionTreeViz } from '../charts/DecisionTreeViz';

interface Phase4ModelingProps {
  dataset: AnalyticsDataset;
}

export const Phase4Modeling: React.FC<Phase4ModelingProps> = ({ dataset }) => {
  const { resumen, campanas } = dataset;
  const [subTab, setSubTab] = useState<ModelingSubTab>('descriptivo');
  const [selectedModelId, setSelectedModelId] = useState<string>('m1');

  const purchasePoints = useMemo(
    () => buildPurchaseCampaignPoints(campanas, resumen),
    [campanas, resumen]
  );

  const olsModels = useMemo(() => runOlsModels(purchasePoints), [purchasePoints]);
  const treeEvaluations = useMemo(
    () => evaluateDepth1RegressionTree(purchasePoints),
    [purchasePoints]
  );

  const selectedModel =
    olsModels.find((m) => m.id === selectedModelId) ?? olsModels[0];

  const sortedResumen = useMemo(
    () => [...resumen].sort((a, b) => a.ranking - b.ranking),
    [resumen]
  );

  const purchaseCampaignsSortedByCost = useMemo(
    () =>
      [...campanas]
        .filter((c) => c.costo_por_compra_meta_usd !== null)
        .sort(
          (a, b) =>
            (a.costo_por_compra_meta_usd ?? 999) -
            (b.costo_por_compra_meta_usd ?? 999)
        ),
    [campanas]
  );

  const maxCostPerPurchase = useMemo(
    () =>
      Math.max(
        ...purchaseCampaignsSortedByCost.map(
          (c) => c.costo_por_compra_meta_usd ?? 0
        ),
        1
      ),
    [purchaseCampaignsSortedByCost]
  );

  const tecnicasEvaluadas = [
    {
      tecnica: 'Análisis descriptivo comparativo',
      estado: 'Adoptada',
      unidad: 'Combinaciones (n = 2) y campañas (n = 8)',
      razon:
        'Ordena directamente las combinaciones por retorno de la pauta y descompone la rentabilidad mediante la identidad ticket promedio ÷ costo por venta.',
    },
    {
      tecnica: 'Regresión lineal / múltiple (OLS)',
      estado: 'Adoptada',
      unidad: 'Campañas de compra (n = 6)',
      razon:
        'Cuantifica en qué magnitud cambia el retorno por campaña ante la estrategia, el CPC de enlace y la frecuencia publicitaria.',
    },
    {
      tecnica: 'Árbol de regresión (profundidad 1)',
      estado: 'Adoptada',
      unidad: 'Campañas de compra (n = 6)',
      razon:
        'Traduce los predictores en una regla binaria interpretable y compara el porcentaje de variación del retorno explicado por cada variable.',
    },
    {
      tecnica: 'Clustering (K-Means / jerárquico)',
      estado: 'Descartada',
      unidad: 'n = 6 campañas de compra',
      razon:
        'Con solo 6 campañas de compra y 2 combinaciones claramente separadas por estrategia, los conglomerados serían inestables y no aportarían segmentación adicional útil.',
    },
    {
      tecnica: 'Regresión logística',
      estado: 'Descartada',
      unidad: 'n = 6 campañas de compra',
      razon:
        'La variable objetivo (retorno de la pauta) es continua, no binaria. Binarizarla en 6 observaciones destruiría la diferencia de escala entre 9,34 y 1,33 y causaría separación perfecta.',
    },
  ];

  return (
    <section className="space-y-8">
      {/* Encabezado de fase + línea explicativa obligatoria */}
      <header className="bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/60 border border-slate-200 rounded-xl p-6 space-y-2">
        <p className="text-xs font-semibold text-indigo-700">
          Fase 4 · Modelado
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Análisis descriptivo, regresión OLS y árbol de decisión
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          En esta fase se aplican técnicas estadísticas y de aprendizaje supervisado sobre los datos preparados para ordenar, cuantificar y explicar el retorno de la pauta.
        </p>
      </header>

      {/* Sub-pestañas 4.1, 4.2, 4.3 */}
      <div
        role="tablist"
        aria-label="Técnicas de modelado"
        className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"
      >
        {[
          { id: 'descriptivo' as const, label: '4.1 Análisis descriptivo' },
          { id: 'regresion' as const, label: '4.2 Regresión lineal / múltiple' },
          { id: 'arbol' as const, label: '4.3 Árbol de decisión' },
        ].map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4.1 ANÁLISIS DESCRIPTIVO */}
      {subTab === 'descriptivo' && (
        <div className="space-y-8">
          {/* Ranking y KPIs por combinación */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sortedResumen.map((item) => {
              const isFirst = item.ranking === 1;
              const identityCheck =
                item.ticket_promedio_usd / Math.max(item.costo_por_venta_usd, 0.01);
              return (
                <div
                  key={item.combinacion}
                  className={`rounded-xl overflow-hidden border shadow-xs ${
                    isFirst
                      ? 'border-indigo-300 bg-white'
                      : 'border-teal-200 bg-white'
                  }`}
                >
                  {/* Encabezado cromático por combinación */}
                  <div
                    className={`px-6 py-5 flex items-start justify-between gap-4 ${
                      isFirst
                        ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 text-white'
                        : 'bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white'
                    }`}
                  >
                    <div>
                      <p
                        className={`text-xs font-semibold ${
                          isFirst ? 'text-indigo-200' : 'text-teal-200'
                        }`}
                      >
                        Ranking #{item.ranking} · {item.estrategia}
                      </p>
                      <h2 className="text-xl font-bold text-white mt-0.5">
                        {item.combinacion}
                      </h2>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`text-xs ${
                          isFirst ? 'text-indigo-200' : 'text-teal-200'
                        }`}
                      >
                        Retorno de pauta
                      </p>
                      <p className="font-mono-tabular text-3xl font-bold text-white">
                        {formatNumberEs(item.retorno_pauta, 2)}
                      </p>
                    </div>
                  </div>

                  <div className="p-6">
                    {/* Identidad retorno = ticket / costo por venta */}
                    <div
                      className={`border rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
                        isFirst
                          ? 'bg-indigo-50/70 border-indigo-200'
                          : 'bg-teal-50/70 border-teal-200'
                      }`}
                    >
                      <span className="text-slate-700 font-medium">
                        Identidad: Retorno = Ticket ÷ Costo por venta
                      </span>
                      <span
                        className={`font-mono-tabular font-bold ${
                          isFirst ? 'text-indigo-800' : 'text-teal-800'
                        }`}
                      >
                        {formatNumberEs(item.ticket_promedio_usd, 2)} ÷{' '}
                        {formatNumberEs(item.costo_por_venta_usd, 2)} ={' '}
                        {formatNumberEs(identityCheck, 2)}
                      </span>
                    </div>

                    {/* Grid de KPIs */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-5">
                      <div>
                        <p className="text-xs text-slate-500">Ventas («Completo»)</p>
                        <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                          {formatIntEs(item.ventas)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Compradores únicos</p>
                        <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                          {formatIntEs(item.compradores)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Ingreso recibido</p>
                        <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                          {formatCurrencyUsd(item.ingreso_recibido_usd)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Pauta invertida (Meta)</p>
                        <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                          {formatCurrencyUsd(item.pauta_usd)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Ticket promedio</p>
                        <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                          {formatCurrencyUsd(item.ticket_promedio_usd)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Costo por venta</p>
                        <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                          {formatCurrencyUsd(item.costo_por_venta_usd)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Costo por compra por campaña */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Costo por compra atribuida en Meta por campaña
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Comparativa entre las 6 campañas con objetivo Compra (las 2 campañas de captación de leads de Lanzamiento sumaron 661,61 USD y 2.952 leads sin compras atribuidas directas).
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-md shrink-0">
                6 campañas de compra
              </span>
            </div>

            <div className="space-y-3.5">
              {purchaseCampaignsSortedByCost.map((c) => {
                const cost = c.costo_por_compra_meta_usd ?? 0;
                const pct = (cost / maxCostPerPurchase) * 100;
                const isLanz = c.estrategia === 'Lanzamiento';
                const isHighCost = cost > 7 && !isLanz;
                return (
                  <div key={c.campana} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-slate-900 truncate">
                          {c.campana}
                        </span>
                        <span className="text-xs text-slate-500 shrink-0">
                          · {c.estrategia} · {formatIntEs(c.compras_meta)} compras Meta
                        </span>
                      </div>
                      <span
                        className={`font-mono-tabular font-bold shrink-0 ${
                          isHighCost ? 'text-red-700' : 'text-slate-900'
                        }`}
                      >
                        {formatCurrencyUsd(cost)}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isLanz
                            ? 'bg-gradient-to-r from-indigo-500 to-indigo-700'
                            : isHighCost
                              ? 'bg-gradient-to-r from-red-500 to-red-700'
                              : 'bg-gradient-to-r from-teal-500 to-teal-700'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tabla completa de las 8 campañas */}
            <div className="pt-4 border-t border-slate-100 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Campaña</th>
                    <th className="py-2.5 px-3">Estrategia</th>
                    <th className="py-2.5 px-3">Objetivo</th>
                    <th className="py-2.5 px-3 text-right">Gasto</th>
                    <th className="py-2.5 px-3 text-right">Compras Meta</th>
                    <th className="py-2.5 px-3 text-right">Leads</th>
                    <th className="py-2.5 px-4 text-right">Costo / compra Meta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {campanas.map((c) => {
                    const isLanz = c.estrategia === 'Lanzamiento';
                    return (
                      <tr key={c.campana} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                          {c.campana}
                        </td>
                        <td
                          className={`py-2.5 px-3 font-medium ${
                            isLanz ? 'text-indigo-700' : 'text-teal-700'
                          }`}
                        >
                          {c.estrategia}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{c.objetivo}</td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-900">
                          {formatCurrencyUsd(c.gasto_usd)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-900">
                          {formatIntEs(c.compras_meta)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-600">
                          {formatIntEs(c.leads)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular font-semibold text-slate-900">
                          {c.costo_por_compra_meta_usd !== null
                            ? formatCurrencyUsd(c.costo_por_compra_meta_usd)
                            : 'N/A (Leads)'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4.2 REGRESIÓN LINEAL / MÚLTIPLE */}
      {subTab === 'regresion' && (
        <div className="space-y-8">
          {/* Unidad de análisis y cálculo por campaña */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Base de modelado: 6 campañas con objetivo Compra
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Variable dependiente: <span className="font-mono-tabular font-semibold text-indigo-800">retorno_campana = compras_meta × ticket ÷ gasto_usd</span> (ticket de 24,48 USD para Mujer Metabólica y 5,81 USD para AirFryer).
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-md shrink-0">
                n = {purchasePoints.length} observaciones
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-6">Campaña</th>
                    <th className="py-2.5 px-3">Estrategia</th>
                    <th className="py-2.5 px-3 text-right">Compras Meta</th>
                    <th className="py-2.5 px-3 text-right">Ticket</th>
                    <th className="py-2.5 px-3 text-right">Gasto</th>
                    <th className="py-2.5 px-3 text-right">CPC enlace</th>
                    <th className="py-2.5 px-3 text-right">Frecuencia</th>
                    <th className="py-2.5 px-6 text-right">Retorno calculado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {purchasePoints.map((pt) => {
                    const isLanz = pt.estrategia === 'Lanzamiento';
                    const isLoss = pt.retorno_campana < 1;
                    return (
                      <tr key={pt.campana} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-6 font-medium text-slate-900 whitespace-nowrap">
                          {pt.campana}
                        </td>
                        <td
                          className={`py-2.5 px-3 font-medium ${
                            isLanz ? 'text-indigo-700' : 'text-teal-700'
                          }`}
                        >
                          {pt.estrategia}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-800">
                          {pt.compras_meta}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-800">
                          {formatCurrencyUsd(pt.ticket_usado_usd)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-800">
                          {formatCurrencyUsd(pt.gasto_usd)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-800">
                          {formatCurrencyUsd(pt.cpc_enlace_usd, 3)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-800">
                          {formatNumberEs(pt.frecuencia, 2)}
                        </td>
                        <td
                          className={`py-2.5 px-6 text-right font-mono-tabular font-bold ${
                            isLoss
                              ? 'text-red-700 bg-red-50/60'
                              : isLanz
                                ? 'text-indigo-700'
                                : 'text-teal-800'
                          }`}
                        >
                          {formatNumberEs(pt.retorno_campana, 2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tabla de 4 modelos OLS en TypeScript */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">
                Comparativa de los 4 modelos OLS estimados en TypeScript
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Haga clic en un modelo para inspeccionar los valores observados, predichos y residuos de cada campaña.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Modelo</th>
                    <th className="py-3 px-4">Especificación</th>
                    <th className="py-3 px-4">Coeficientes estimados (β)</th>
                    <th className="py-3 px-4 text-right">R²</th>
                    <th className="py-3 px-6 text-right">R² ajustado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {olsModels.map((model) => {
                    const isSelected = model.id === selectedModel?.id;
                    const isBest = model.id === 'm1';
                    return (
                      <tr
                        key={model.id}
                        onClick={() => setSelectedModelId(model.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-indigo-50/80' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className="py-3.5 px-6 font-semibold text-slate-900 whitespace-nowrap">
                          <span>{model.nombre}</span>
                          {isBest && (
                            <span className="ml-2 text-xs font-semibold text-indigo-700">
                              · Mayor ajuste
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                          {model.formula}
                        </td>
                        <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-800 space-y-1">
                          {model.coefficients.map((coef) => (
                            <div key={coef.term}>
                              <span className="text-slate-500">{coef.label}:</span>{' '}
                              <strong className="text-slate-900">
                                {coef.estimate >= 0 ? '+' : ''}
                                {formatNumberEs(coef.estimate, 3)}
                              </strong>
                            </div>
                          ))}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono-tabular font-bold ${
                            isBest ? 'text-indigo-700' : 'text-slate-900'
                          }`}
                        >
                          {formatNumberEs(model.rSquared, 4)}
                        </td>
                        <td
                          className={`py-3.5 px-6 text-right font-mono-tabular font-bold ${
                            isBest ? 'text-indigo-700' : 'text-slate-600'
                          }`}
                        >
                          {formatNumberEs(model.adjRSquared, 4)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {selectedModel && (
              <div className="px-6 py-4 bg-slate-900 text-white border-t border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-xs font-semibold text-indigo-200">
                    Detalle de ajuste · {selectedModel.nombre} (RMSE ={' '}
                    <span className="font-mono-tabular text-white">
                      {formatNumberEs(selectedModel.rmse, 3)}
                    </span>
                    )
                  </p>
                  <span className="text-xs text-slate-400">
                    n = {selectedModel.n} · k = {selectedModel.k} regresor(es)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {selectedModel.predictions.map((pred) => (
                    <div
                      key={pred.campana}
                      className="bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-2 text-xs flex items-center justify-between gap-2"
                    >
                      <span className="truncate font-medium text-slate-200" title={pred.campana}>
                        {pred.campana}
                      </span>
                      <span className="font-mono-tabular text-slate-300 shrink-0">
                        Obs: <strong className="text-white">{formatNumberEs(pred.observado, 2)}</strong> · Pred:{' '}
                        <span className="text-teal-300">{formatNumberEs(pred.predicho, 2)}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dispersión Retorno vs CPC de enlace */}
          <ScatterCpcChart
            points={purchasePoints}
            cpcModel={olsModels.find((m) => m.id === 'm2')}
          />
        </div>
      )}

      {/* 4.3 ÁRBOL DE DECISIÓN */}
      {subTab === 'arbol' && (
        <DecisionTreeViz
          points={purchasePoints}
          evaluations={treeEvaluations}
        />
      )}

      {/* Tabla de técnicas evaluadas (al final de la Fase 4) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">
            Registro de técnicas de modelado evaluadas
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            3 técnicas adoptadas en el flujo analítico y 2 descartadas por las restricciones estructurales de la muestra.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Técnica</th>
                <th className="py-3 px-4">Decisión</th>
                <th className="py-3 px-4">Unidad</th>
                <th className="py-3 px-6">Justificación metodológica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {tecnicasEvaluadas.map((t) => {
                const isAdopted = t.estado === 'Adoptada';
                return (
                  <tr key={t.tecnica} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-semibold text-slate-900 whitespace-nowrap">
                      {t.tecnica}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-semibold whitespace-nowrap ${
                        isAdopted ? 'text-teal-700' : 'text-amber-700'
                      }`}
                    >
                      {t.estado}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {t.unidad}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">{t.razon}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
