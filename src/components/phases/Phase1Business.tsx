import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AnalyticsDataset, CrispPhaseId } from '../../types/analytics';
import { formatCurrencyUsd, formatIntEs } from '../../lib/statistics';

interface Phase1BusinessProps {
  dataset: AnalyticsDataset;
  onNavigatePhase: (phase: CrispPhaseId) => void;
}

export const Phase1Business: React.FC<Phase1BusinessProps> = ({
  dataset,
  onNavigatePhase,
}) => {
  const { resumen, campanas, ventas } = dataset;
  const totalIngreso = resumen.reduce((acc, r) => acc + r.ingreso_recibido_usd, 0);
  const totalPauta = resumen.reduce((acc, r) => acc + r.pauta_usd, 0);
  const totalVentasCompletas = resumen.reduce((acc, r) => acc + r.ventas, 0);

  return (
    <section className="space-y-8">
      {/* Encabezado de fase + línea explicativa obligatoria */}
      <header className="bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/60 border border-slate-200 rounded-xl p-6 space-y-2">
        <p className="text-xs font-semibold text-indigo-700">
          Fase 1 · Entendimiento del negocio
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Contexto comercial, pregunta clave y criterio de éxito
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          En esta fase se define el contexto del negocio, se formula la pregunta analítica principal y se establece la métrica con la que se evaluará el éxito del proyecto antes de explorar los datos.
        </p>
      </header>

      {/* Contexto + Pregunta de negocio + Criterio de éxito */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between shadow-xs">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Contexto del negocio
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Un infoproductor en etapa de escala vende productos digitales (cursos, guías, recetarios) a través de plataformas como <strong className="text-slate-900">Hotmart</strong> y campañas de publicidad pagada en <strong className="text-slate-900">Meta</strong>. A diferencia de un emprendedor que recién empieza, ya cuenta con varios productos activos y varias estrategias de venta corriendo en paralelo —lanzamientos puntuales y ventas permanentes (evergreen)— y con un equipo que opera con costos mensuales fijos.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              El problema de decisión no es la falta de datos: las plataformas registran cada venta y cada dólar invertido en pauta. El problema es que esos datos viven dispersos en archivos separados (una base de ventas por producto, un informe de campañas por producto) y no están unificados en una vista que permita comparar, de manera directa, qué combinación de producto y estrategia rinde más por cada dólar invertido. Sin esa vista, las decisiones de dónde poner el presupuesto se toman por intuición.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center gap-2">
            <span>Plataforma de cobro: Hotmart</span>
            <span aria-hidden="true">·</span>
            <span>Adquisición: Meta</span>
            <span aria-hidden="true">·</span>
            <span>Estrategias: Lanzamiento y Evergreen</span>
            <span aria-hidden="true">·</span>
            <span>Moneda base: USD</span>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Ancla focal oscura para la pregunta de negocio */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-slate-800 rounded-xl p-6 flex-1 flex flex-col justify-between shadow-sm">
            <div>
              <h2 className="text-xs font-semibold text-indigo-300">
                Pregunta de negocio y objetivo
              </h2>
              <p className="text-lg font-bold text-white mt-2.5 leading-snug">
                ¿Qué combinación de producto y estrategia de venta es más rentable para mi negocio?
              </p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                El objetivo es <strong className="text-white">ordenar las combinaciones</strong> según su retorno por cada dólar invertido en pauta para respaldar la asignación de presupuesto con datos unificados y no por intuición.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/80 text-xs text-indigo-200/90">
              Alcance explícito: evaluar rendimiento sobre inversión en pauta, sin calcular margen neto real.
            </div>
          </div>

          <div className="bg-white border border-teal-200 rounded-xl p-6 flex-1 flex flex-col justify-between shadow-xs">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Criterio de éxito
              </h2>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Ordenar ambas combinaciones utilizando el indicador <strong className="text-slate-900">retorno de la pauta</strong>, sin descontar los costos mensuales fijos del equipo ni otros gastos operativos.
              </p>
              <div className="mt-3 bg-teal-50/70 border border-teal-200 rounded-lg px-4 py-2.5 font-mono-tabular text-sm font-semibold text-teal-950">
                Retorno de la pauta = Ingreso recibido ÷ Pauta
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
              Umbral mínimo de sostenibilidad publicitaria: retorno &gt; 1,00.
            </div>
          </div>
        </div>
      </div>

      {/* Las 2 combinaciones bajo análisis */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Las 2 combinaciones producto × estrategia evaluadas
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Resumen de alcance operativo observado en los registros consolidados ({formatIntEs(ventas.length)} transacciones brutas y {campanas.length} campañas de Meta).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePhase('fase2')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Explorar Fase 2: Datos</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
          <div className="border border-indigo-200 rounded-xl p-5 bg-gradient-to-br from-indigo-50/70 to-white space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                1. Mujer Metabólica × Lanzamiento
              </h3>
              <span className="text-xs font-semibold text-indigo-700">
                Ventana concentrada
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Producto principal de ticket medio acompañado de tres complementos opcionales (<em>Cenas Antiinflamatorias</em>, <em>Restauración Intestinal</em> e <em>Infusiones Liberadoras</em>). Adquisición en dos etapas durante abril 2026: captación de leads (tráfico frío y tibio) y cierre concentrado en una semana.
            </p>
            <div className="pt-2 border-t border-indigo-100 grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500 block">Campañas Meta</span>
                <span className="font-mono-tabular font-semibold text-indigo-950">
                  4 (2 leads + 2 compra)
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Período de ventas</span>
                <span className="font-mono-tabular font-semibold text-indigo-950">
                  23 – 29 abr 2026
                </span>
              </div>
            </div>
          </div>

          <div className="border border-teal-200 rounded-xl p-5 bg-gradient-to-br from-teal-50/70 to-white space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                2. 50 Recetas AirFryer × Evergreen
              </h3>
              <span className="text-xs font-semibold text-teal-700">
                Flujo continuo
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Recetario digital de bajo ticket operado en modalidad continua (siempre activo) sin etapa previa de captación de leads. Tráfico directo a compra con audiencias frías y templadas distribuidas a lo largo de cuatro meses entre agosto y noviembre de 2026.
            </p>
            <div className="pt-2 border-t border-teal-100 grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500 block">Campañas Meta</span>
                <span className="font-mono-tabular font-semibold text-teal-950">
                  4 (todas objetivo Compra)
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Período de ventas</span>
                <span className="font-mono-tabular font-semibold text-teal-950">
                  6 ago – 28 nov 2026
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Línea base global */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 rounded-lg px-4 py-3">
            <p className="text-xs text-slate-500">Ingreso recibido total (Hotmart)</p>
            <p className="font-mono-tabular text-lg font-bold text-slate-900 mt-0.5">
              {formatCurrencyUsd(totalIngreso)}
            </p>
          </div>
          <div className="bg-slate-50 rounded-lg px-4 py-3">
            <p className="text-xs text-slate-500">Inversión total en pauta (Meta)</p>
            <p className="font-mono-tabular text-lg font-bold text-slate-900 mt-0.5">
              {formatCurrencyUsd(totalPauta)}
            </p>
          </div>
          <div className="bg-slate-50 rounded-lg px-4 py-3">
            <p className="text-xs text-slate-500">Ventas «Completo» consolidadas</p>
            <p className="font-mono-tabular text-lg font-bold text-slate-900 mt-0.5">
              {formatIntEs(totalVentasCompletas)}
            </p>
          </div>
          <div className="bg-indigo-50/80 border border-indigo-100 rounded-lg px-4 py-3">
            <p className="text-xs text-indigo-800">Retorno agregado global</p>
            <p className="font-mono-tabular text-lg font-bold text-indigo-700 mt-0.5">
              {(totalIngreso / Math.max(totalPauta, 1)).toFixed(2).replace('.', ',')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
