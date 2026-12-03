import React, { useMemo, useState } from 'react';
import { AnalyticsDataset } from '../../types/analytics';
import { DataFlowDiagram } from '../charts/DataFlowDiagram';
import { formatCurrencyUsd, formatNumberEs } from '../../lib/statistics';

interface Phase3PreparationProps {
  dataset: AnalyticsDataset;
}

export const Phase3Preparation: React.FC<Phase3PreparationProps> = ({ dataset }) => {
  const { ventas, resumen } = dataset;
  const [sampleFilter, setSampleFilter] = useState<'todas' | 'Lanzamiento' | 'Evergreen'>('todas');

  const uniqueBuyers = useMemo(
    () => new Set(ventas.map((v) => v.comprador_id)).size,
    [ventas]
  );

  const sampleRows = useMemo(() => {
    const filtered =
      sampleFilter === 'todas'
        ? ventas
        : ventas.filter((v) => v.estrategia === sampleFilter);
    return filtered.slice(0, 6);
  }, [ventas, sampleFilter]);

  const indicadores = [
    {
      nombre: 'Retorno de la pauta',
      formula: 'ingreso_recibido_usd ÷ pauta_usd',
      nivel: 'Combinación / Campaña',
      proposito: 'Métrica principal de éxito: mide USD recibidos por cada dólar invertido en Meta.',
      ejemplo: `Mujer Metabólica: ${formatNumberEs(resumen[0]?.retorno_pauta ?? 9.34, 2)} · AirFryer: ${formatNumberEs(resumen[1]?.retorno_pauta ?? 1.33, 2)}`,
    },
    {
      nombre: 'Ticket promedio',
      formula: 'ingreso_recibido_usd ÷ ventas',
      nivel: 'Combinación',
      proposito: 'Captura el ingreso neto promedio recibido por transacción (incluyendo complementos).',
      ejemplo: `Mujer Metabólica: ${formatCurrencyUsd(resumen[0]?.ticket_promedio_usd ?? 24.48)} · AirFryer: ${formatCurrencyUsd(resumen[1]?.ticket_promedio_usd ?? 5.81)}`,
    },
    {
      nombre: 'Costo por venta',
      formula: 'pauta_usd ÷ ventas',
      nivel: 'Combinación',
      proposito: 'Inversión publicitaria promedio necesaria para generar una transacción completada.',
      ejemplo: `Mujer Metabólica: ${formatCurrencyUsd(resumen[0]?.costo_por_venta_usd ?? 2.62)} · AirFryer: ${formatCurrencyUsd(resumen[1]?.costo_por_venta_usd ?? 4.39)}`,
    },
    {
      nombre: 'CPC de enlace',
      formula: 'gasto_usd ÷ clics_enlace',
      nivel: 'Campaña Meta',
      proposito: 'Mide el costo por cada clic hacia la página de destino y se usa como predictor en regresión.',
      ejemplo: 'Rango en campañas de compra: 0,148 USD – 0,182 USD',
    },
  ];

  return (
    <section className="space-y-8">
      {/* Encabezado de fase + línea explicativa obligatoria */}
      <header className="bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/60 border border-slate-200 rounded-xl p-6 space-y-2">
        <p className="text-xs font-semibold text-indigo-700">
          Fase 3 · Preparación de los datos
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Unificación por producto, anonimización e ingeniería de indicadores
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          En esta fase se limpian e integran las fuentes originales en bases analíticas consistentes, se suprimen los datos personales y se calculan los indicadores necesarios para el modelado.
        </p>
      </header>

      {/* Diagrama de unificación */}
      <DataFlowDiagram />

      {/* Anonimización y muestra real */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Privacidad y anonimización de compradores
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Todos los datos personales (nombres, correos electrónicos, teléfonos y documentos) fueron eliminados. Los compradores se representan exclusivamente con un código anónimo (<span className="font-mono-tabular font-semibold text-indigo-700">C0001</span> – <span className="font-mono-tabular font-semibold text-indigo-700">C0492</span>, {uniqueBuyers} códigos únicos).
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            {(['todas', 'Lanzamiento', 'Evergreen'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSampleFilter(opt)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sampleFilter === opt
                    ? 'bg-indigo-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt === 'todas' ? 'Todas' : opt}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">id_venta</th>
                <th className="py-2.5 px-4">comprador_id</th>
                <th className="py-2.5 px-4">fecha_venta</th>
                <th className="py-2.5 px-4">producto</th>
                <th className="py-2.5 px-4">producto_principal (llave)</th>
                <th className="py-2.5 px-4">tipo_item</th>
                <th className="py-2.5 px-4 text-right">ingreso_recibido_usd</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {sampleRows.map((row) => {
                const isLanz = row.estrategia === 'Lanzamiento';
                return (
                  <tr key={row.id_venta} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4 font-mono-tabular text-slate-700">{row.id_venta}</td>
                    <td className="py-2.5 px-4 font-mono-tabular font-semibold text-indigo-700">
                      {row.comprador_id}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-slate-600">{row.fecha_venta}</td>
                    <td className="py-2.5 px-4 text-slate-900">{row.producto}</td>
                    <td
                      className={`py-2.5 px-4 font-semibold ${
                        isLanz ? 'text-indigo-800' : 'text-teal-800'
                      }`}
                    >
                      {row.producto_principal}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{row.tipo_item}</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular font-semibold text-slate-900">
                      {formatCurrencyUsd(row.ingreso_recibido_usd)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabla de indicadores construidos */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">
            Tabla de indicadores construidos
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Variables derivadas para ordenar combinaciones y alimentar los modelos descriptivo y predictivo.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Indicador</th>
                <th className="py-3 px-4">Fórmula</th>
                <th className="py-3 px-4">Nivel</th>
                <th className="py-3 px-4">Propósito analítico</th>
                <th className="py-3 px-6">Valores de referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {indicadores.map((ind) => (
                <tr key={ind.nombre} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-semibold text-slate-900 whitespace-nowrap">
                    {ind.nombre}
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular text-xs font-medium text-indigo-800 whitespace-nowrap">
                    {ind.formula}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{ind.nivel}</td>
                  <td className="py-3.5 px-4 text-slate-600">{ind.proposito}</td>
                  <td className="py-3.5 px-6 font-mono-tabular text-xs text-slate-800">
                    {ind.ejemplo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
