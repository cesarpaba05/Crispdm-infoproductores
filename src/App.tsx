import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AnalyticsDataset, CrispPhaseId } from './types/analytics';
import { loadAnalyticsDataset } from './lib/csvLoader';
import { formatNumberEs } from './lib/statistics';
import { Phase1Business } from './components/phases/Phase1Business';
import { Phase2Data } from './components/phases/Phase2Data';
import { Phase3Preparation } from './components/phases/Phase3Preparation';
import { Phase4Modeling } from './components/phases/Phase4Modeling';
import { Phase5Evaluation } from './components/phases/Phase5Evaluation';
import { Phase6Deployment } from './components/phases/Phase6Deployment';

const CRISP_PHASES: { id: CrispPhaseId; shortLabel: string; fullTitle: string }[] = [
  { id: 'fase1', shortLabel: '1. Negocio', fullTitle: 'Fase 1 — Entendimiento del negocio' },
  { id: 'fase2', shortLabel: '2. Datos', fullTitle: 'Fase 2 — Entendimiento de los datos' },
  { id: 'fase3', shortLabel: '3. Preparación', fullTitle: 'Fase 3 — Preparación de los datos' },
  { id: 'fase4', shortLabel: '4. Modelado', fullTitle: 'Fase 4 — Modelado' },
  { id: 'fase5', shortLabel: '5. Evaluación', fullTitle: 'Fase 5 — Evaluación' },
  { id: 'fase6', shortLabel: '6. Despliegue', fullTitle: 'Fase 6 — Despliegue' },
];

export default function App() {
  const [activePhase, setActivePhase] = useState<CrispPhaseId>('fase1');
  const [dataset, setDataset] = useState<AnalyticsDataset | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadAnalyticsDataset()
      .then((data) => {
        if (active) setDataset(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Error inesperado al cargar los datos.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleExportSummary = () => {
    if (!dataset) return;
    const headers = [
      'ranking',
      'combinacion',
      'ventas',
      'compradores',
      'ingreso_recibido_usd',
      'pauta_usd',
      'retorno_pauta',
      'ticket_promedio_usd',
      'costo_por_venta_usd',
    ];
    const rows = dataset.resumen.map((r) =>
      [
        r.ranking,
        `"${r.combinacion}"`,
        r.ventas,
        r.compradores,
        r.ingreso_recibido_usd.toFixed(2),
        r.pauta_usd.toFixed(2),
        r.retorno_pauta.toFixed(2),
        r.ticket_promedio_usd.toFixed(2),
        r.costo_por_venta_usd.toFixed(2),
      ].join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resumen_crisp_dm_pauta_ventas.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSelectPhase = (phase: CrispPhaseId) => {
    setActivePhase(phase);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar: 3 zonas estrictas sobre superficie oscura ejecutiva */}
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800 shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Marca (1 línea) */}
          <button
            type="button"
            onClick={() => handleSelectPhase('fase1')}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-white hover:text-indigo-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            CRISP-DM · Infoproductores
          </button>

          {/* Zona 2: Pestañas por fase en orden */}
          <nav
            aria-label="Fases de la metodología CRISP-DM"
            className="flex items-center gap-1 sm:gap-4 overflow-x-auto no-scrollbar"
          >
            {CRISP_PHASES.map((phase) => {
              const isActive = activePhase === phase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => handleSelectPhase(phase.id)}
                  title={phase.fullTitle}
                  className={`relative py-2 px-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {phase.shortLabel}
                  {isActive && (
                    <motion.span
                      layoutId="activePhaseBar"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      aria-hidden="true"
                      className="absolute inset-x-1 -bottom-[11px] h-0.5 bg-gradient-to-r from-indigo-400 to-teal-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: 1 acción principal */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportSummary}
              disabled={!dataset}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-white hover:bg-indigo-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-indigo-700" aria-hidden="true" />
              <span>Exportar resumen</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 pb-24">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-sm text-red-900">
            <p className="font-semibold">No se pudieron cargar las bases CSV</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {!dataset && !error && (
          <div className="space-y-6 animate-pulse">
            <div className="h-28 bg-white border border-slate-200 rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-48 bg-white border border-slate-200 rounded-xl" />
              <div className="h-48 bg-white border border-slate-200 rounded-xl" />
              <div className="h-48 bg-white border border-slate-200 rounded-xl" />
            </div>
          </div>
        )}

        {dataset && (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={activePhase}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {activePhase === 'fase1' && (
                  <Phase1Business
                    dataset={dataset}
                    onNavigatePhase={handleSelectPhase}
                  />
                )}
                {activePhase === 'fase2' && <Phase2Data dataset={dataset} />}
                {activePhase === 'fase3' && <Phase3Preparation dataset={dataset} />}
                {activePhase === 'fase4' && <Phase4Modeling dataset={dataset} />}
                {activePhase === 'fase5' && <Phase5Evaluation dataset={dataset} />}
                {activePhase === 'fase6' && <Phase6Deployment dataset={dataset} />}
              </motion.div>
            </AnimatePresence>

            {/* Navegación secuencial entre fases al pie del contenido */}
            <div className="mt-10 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
              {(() => {
                const idx = CRISP_PHASES.findIndex((p) => p.id === activePhase);
                const prev = idx > 0 ? CRISP_PHASES[idx - 1] : null;
                const next =
                  idx < CRISP_PHASES.length - 1 ? CRISP_PHASES[idx + 1] : null;
                return (
                  <>
                    <div>
                      {prev && (
                        <button
                          type="button"
                          onClick={() => handleSelectPhase(prev.id)}
                          className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          ← Anterior: {prev.shortLabel}
                        </button>
                      )}
                    </div>
                    <div className="hidden sm:flex items-center gap-3 font-mono-tabular text-xs text-slate-500">
                      <span className="text-indigo-700 font-semibold">
                        Lanzamiento: {formatNumberEs(dataset.resumen[0]?.retorno_pauta ?? 9.34, 2)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-teal-700 font-semibold">
                        Evergreen: {formatNumberEs(dataset.resumen[1]?.retorno_pauta ?? 1.33, 2)}
                      </span>
                    </div>
                    <div>
                      {next && (
                        <button
                          type="button"
                          onClick={() => handleSelectPhase(next.id)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Siguiente: {next.shortLabel} →
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </>
        )}
      </main>

      {/* Pie de página fijo: Manejo responsable de los datos */}
      <footer className="fixed bottom-0 inset-x-0 z-20 bg-slate-950/95 backdrop-blur border-t border-slate-800 py-2.5 px-4">
        <div className="max-w-[1280px] mx-auto text-center text-xs text-slate-300">
          Datos anonimizados. Sin datos personales de compradores (Ley 1581 de 2012 y Ley 8968 de Costa Rica).
        </div>
      </footer>
    </div>
  );
}
