import React from 'react';
import { CalendarClock, CheckCircle2, PauseCircle, Tag, TrendingUp } from 'lucide-react';
import { AnalyticsDataset } from '../../types/analytics';
import { formatCurrencyUsd, formatNumberEs } from '../../lib/statistics';

interface Phase6DeploymentProps {
  dataset: AnalyticsDataset;
}

export const Phase6Deployment: React.FC<Phase6DeploymentProps> = ({ dataset }) => {
  const warmNov = dataset.campanas.find((c) => c.campana.includes('Warm · AirFryer (09-11-2026)'));
  const warmMetaReturn = warmNov
    ? (warmNov.compras_meta * 5.81) / warmNov.gasto_usd
    : 0.69;

  const acciones = [
    {
      numero: 'Acción 1',
      titulo: 'Impulsar el lanzamiento de Mujer Metabólica',
      prioridad: 'Escalar',
      icono: TrendingUp,
      accentClass: 'text-indigo-700',
      surfaceClass: 'bg-gradient-to-b from-indigo-50/80 to-white border-indigo-200',
      footerClass: 'text-indigo-800 border-indigo-100',
      detalle:
        'Concentrar el presupuesto prioritario de adquisición en nuevos ciclos de lanzamiento de Mujer Metabólica (retorno histórico de 9,34 y ticket promedio de 24,48 USD con complementos).',
      meta: 'Retorno de referencia: 9,34 · Costo por venta: 2,62 USD',
    },
    {
      numero: 'Acción 2',
      titulo: 'Mantener AirFryer como producto de entrada solo si su retorno sigue por encima de 1',
      prioridad: 'Condicional',
      icono: CheckCircle2,
      accentClass: 'text-teal-700',
      surfaceClass: 'bg-gradient-to-b from-teal-50/80 to-white border-teal-200',
      footerClass: 'text-teal-800 border-teal-100',
      detalle:
        'Conservar 50 Recetas AirFryer únicamente como puerta de entrada de audiencia fría mientras el retorno agregado supere el umbral de equilibrio (1,00). Si cae por debajo de 1,00 tras ajustar creativos y segmentación, reasignar ese presupuesto a lanzamientos.',
      meta: 'Retorno acumulado actual: 1,33 · Cohorte 09-11-2026: 0,81',
    },
    {
      numero: 'Acción 3',
      titulo: `Pausar la campaña Warm 09-11-2026 (retorno ${formatNumberEs(warmMetaReturn, 2)})`,
      prioridad: 'Ejecución inmediata',
      icono: PauseCircle,
      accentClass: 'text-red-700',
      surfaceClass: 'bg-gradient-to-b from-red-50/80 to-white border-red-200',
      footerClass: 'text-red-800 border-red-100',
      detalle: `Detener de inmediato la campaña Warm · AirFryer (09-11-2026), que consumió ${formatCurrencyUsd(warmNov?.gasto_usd ?? 193.67)} con solo ${warmNov?.compras_meta ?? 23} compras atribuidas en Meta y un costo por compra de ${formatCurrencyUsd(warmNov?.costo_por_compra_meta_usd ?? 8.42)}.`,
      meta: `Retorno Meta estimado: ${formatNumberEs(warmMetaReturn, 2)} (pérdida directa de pauta)`,
    },
  ];

  return (
    <section className="space-y-8">
      {/* Encabezado de fase + línea explicativa obligatoria */}
      <header className="bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/60 border border-slate-200 rounded-xl p-6 space-y-2">
        <p className="text-xs font-semibold text-indigo-700">
          Fase 6 · Despliegue (Estrategia)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Plan de acción y protocolo de monitoreo mensual
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          En esta fase se convierten los hallazgos validados en decisiones concretas de pauta y se definen las rutinas de seguimiento para sostener la rentabilidad en el tiempo.
        </p>
      </header>

      {/* Tres acciones estratégicas */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Tres acciones priorizadas de despliegue
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {acciones.map((accion) => {
            const Icon = accion.icono;
            return (
              <div
                key={accion.numero}
                className={`border rounded-xl p-6 flex flex-col justify-between shadow-xs ${accion.surfaceClass}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold ${accion.accentClass}`}>
                      {accion.numero} · {accion.prioridad}
                    </span>
                    <Icon className={`w-4 h-4 ${accion.accentClass}`} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {accion.titulo}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {accion.detalle}
                  </p>
                </div>

                <div className={`mt-5 pt-4 border-t font-mono-tabular text-xs font-medium ${accion.footerClass}`}>
                  {accion.meta}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monitoreo continuo */}
      <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-6 space-y-5 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Protocolo de monitoreo continuo
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Dos prácticas operativas para corregir la brecha de atribución detectada en la Fase 2 y mantener actualizado el tablero.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-slate-700/80 rounded-xl p-5 bg-slate-800/60 space-y-2.5">
            <div className="flex items-center gap-2 text-indigo-300">
              <CalendarClock className="w-4 h-4" aria-hidden="true" />
              <span className="text-xs font-semibold">Cadencia de actualización</span>
            </div>
            <h3 className="text-base font-semibold text-white">
              Actualizar cada mes con nuevas exportaciones
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Incorporar mensualmente los archivos exportados de Hotmart y Meta bajo la misma llave <span className="font-mono-tabular font-semibold text-indigo-200">producto_principal</span>, verificando el paso de transacciones «Aprobado» a «Completo» y vigilando que el retorno de AirFryer permanezca por encima de 1,00.
            </p>
          </div>

          <div className="border border-slate-700/80 rounded-xl p-5 bg-slate-800/60 space-y-2.5">
            <div className="flex items-center gap-2 text-teal-300">
              <Tag className="w-4 h-4" aria-hidden="true" />
              <span className="text-xs font-semibold">Trazabilidad de origen</span>
            </div>
            <h3 className="text-base font-semibold text-white">
              Etiquetar las campañas con UTM
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Estandarizar parámetros <span className="font-mono-tabular font-semibold text-teal-200">utm_source</span>, <span className="font-mono-tabular font-semibold text-teal-200">utm_campaign</span> y <span className="font-mono-tabular font-semibold text-teal-200">utm_content</span> en todos los enlaces de Meta para capturar la campaña exacta en cada compra de Hotmart y superar la limitación de atribución actual.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
