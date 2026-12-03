import React, { useState } from 'react';
import { PurchaseCampaignPoint, TreeVariableEvaluation } from '../../types/analytics';
import { formatNumberEs } from '../../lib/statistics';

interface DecisionTreeVizProps {
  points: PurchaseCampaignPoint[];
  evaluations: TreeVariableEvaluation[];
}

export const DecisionTreeViz: React.FC<DecisionTreeVizProps> = ({
  points,
  evaluations,
}) => {
  const bestSplit = evaluations[0];
  const [selectedVar, setSelectedVar] = useState<string>(
    bestSplit?.variable ?? 'estrategia'
  );

  const activeTree =
    evaluations.find((e) => e.variable === selectedVar) ?? bestSplit;

  if (!activeTree) return null;

  const globalMean =
    points.reduce((acc, p) => acc + p.retorno_campana, 0) / Math.max(points.length, 1);

  return (
    <div className="space-y-6">
      {/* Variance Explained Comparison Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h4 className="text-base font-semibold text-slate-900">
              % de variación del retorno explicado por el mejor corte de cada variable
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              Árbol de regresión de profundidad 1 (CART, minimización de SSE). Seleccione una variable para inspeccionar su partición en el árbol.
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-md shrink-0">
            SST total = {formatNumberEs(activeTree.sst, 2)} (n = {points.length})
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {evaluations.map((ev, idx) => {
            const isSelected = ev.variable === activeTree.variable;
            const isBest = idx === 0;
            const widthPct = Math.max(ev.varianceExplainedPct, 1);

            return (
              <button
                key={ev.variable}
                type="button"
                onClick={() => setSelectedVar(ev.variable)}
                className={`w-full text-left rounded-lg border px-4 py-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {ev.label}
                    </span>
                    <span className="text-xs text-slate-500">
                      · Corte: <span className="font-mono-tabular">{ev.splitDescription}</span>
                    </span>
                    {isBest && (
                      <span className="text-xs font-semibold text-indigo-700">
                        · Mejor corte
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-mono-tabular text-sm font-bold ${
                      isBest ? 'text-indigo-700' : 'text-slate-900'
                    }`}
                  >
                    {formatNumberEs(ev.varianceExplainedPct, 1)}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isBest
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-800'
                        : 'bg-gradient-to-r from-teal-500 to-teal-700'
                    }`}
                    style={{ width: `${Math.min(widthPct, 100)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Depth-1 Tree Diagram */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h4 className="text-base font-semibold text-slate-900">
              Árbol de decisión (profundidad 1) · Variable de corte: {activeTree.label}
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              Varianza explicada:{' '}
              <strong className="text-indigo-700">
                {formatNumberEs(activeTree.varianceExplainedPct, 2)}%
              </strong>{' '}
              · SSE tras corte: {formatNumberEs(activeTree.sseSplit, 2)} (desde SST{' '}
              {formatNumberEs(activeTree.sst, 2)})
            </p>
          </div>
        </div>

        <div className="mt-6">
          {/* Root Node */}
          <div className="max-w-md mx-auto bg-slate-900 text-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-xs font-medium text-indigo-300">
              Nodo raíz · Todas las campañas de compra
            </p>
            <p className="text-base font-semibold mt-1">
              Corte por: <span className="text-white">{activeTree.label}</span>
            </p>
            <div className="mt-2.5 pt-2 border-t border-slate-700/80 flex items-center justify-center gap-4 text-xs font-mono-tabular text-slate-300">
              <span>n = {points.length}</span>
              <span>Media = {formatNumberEs(globalMean, 2)}</span>
              <span>SST = {formatNumberEs(activeTree.sst, 2)}</span>
            </div>
          </div>

          {/* Connector Lines SVG */}
          <div className="w-full max-w-3xl mx-auto h-14">
            <svg viewBox="0 0 600 56" className="w-full h-full" aria-hidden="true">
              <path
                d="M 300 0 L 300 22 L 150 22 L 150 56"
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2"
              />
              <path
                d="M 300 22 L 450 22 L 450 56"
                fill="none"
                stroke="#0D9488"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Leaf Nodes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[activeTree.leftLeaf, activeTree.rightLeaf].map((leaf, i) => {
              const isHigh = leaf.mean >= 2;
              return (
                <div
                  key={leaf.label}
                  className={`rounded-xl border p-5 ${
                    isHigh
                      ? 'border-indigo-300 bg-gradient-to-b from-indigo-50/70 to-white'
                      : 'border-teal-200 bg-gradient-to-b from-teal-50/60 to-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                    <div>
                      <p
                        className={`text-xs font-semibold ${
                          isHigh ? 'text-indigo-700' : 'text-teal-700'
                        }`}
                      >
                        Rama {i === 0 ? 'izquierda' : 'derecha'}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {leaf.condition}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Retorno medio</p>
                      <p
                        className={`font-mono-tabular text-2xl font-bold ${
                          isHigh ? 'text-indigo-700' : 'text-teal-800'
                        }`}
                      >
                        {formatNumberEs(leaf.mean, 2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-600 py-2.5">
                    <span>n = {leaf.n} campañas</span>
                    <span>
                      Rango: {formatNumberEs(leaf.min, 2)} – {formatNumberEs(leaf.max, 2)}
                    </span>
                    <span>SSE = {formatNumberEs(leaf.sse, 2)}</span>
                  </div>

                  <ul className="mt-2 space-y-1.5 border-t border-slate-200/60 pt-3">
                    {leaf.campaigns.map((c) => (
                      <li
                        key={c.campana}
                        className="flex items-center justify-between gap-2 text-xs text-slate-700"
                      >
                        <span className="truncate">{c.campana}</span>
                        <span
                          className={`font-mono-tabular font-semibold shrink-0 ${
                            c.retorno_campana < 1 ? 'text-red-700' : 'text-slate-900'
                          }`}
                        >
                          {formatNumberEs(c.retorno_campana, 2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
