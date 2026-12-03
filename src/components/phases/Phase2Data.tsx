import React, { useMemo } from 'react';
import { AnalyticsDataset } from '../../types/analytics';
import { formatIntEs } from '../../lib/statistics';
import { DailySalesChart } from '../charts/DailySalesChart';

interface Phase2DataProps {
  dataset: AnalyticsDataset;
}

export const Phase2Data: React.FC<Phase2DataProps> = ({ dataset }) => {
  const { ventas, campanas, resumen } = dataset;

  const stats = useMemo(() => {
    const completoCount = ventas.filter((v) => v.estatus === 'Completo').length;
    const aprobadoCount = ventas.filter((v) => v.estatus === 'Aprobado').length;

    const lanzHotmart = ventas.filter((v) => v.estrategia === 'Lanzamiento').length;
    const lanzBuyers = new Set(
      ventas
        .filter((v) => v.estrategia === 'Lanzamiento')
        .map((v) => v.comprador_id)
    ).size;

    const everHotmartTotal = ventas.filter((v) => v.estrategia === 'Evergreen').length;
    const everHotmartCompleto = ventas.filter(
      (v) => v.estrategia === 'Evergreen' && v.estatus === 'Completo'
    ).length;

    const metaLanzCompras = campanas
      .filter((c) => c.estrategia === 'Lanzamiento')
      .reduce((acc, c) => acc + c.compras_meta, 0);
    const metaEverCompras = campanas
      .filter((c) => c.estrategia === 'Evergreen')
      .reduce((acc, c) => acc + c.compras_meta, 0);

    return {
      totalRows: ventas.length,
      completoCount,
      aprobadoCount,
      lanzHotmart,
      lanzBuyers,
      everHotmartTotal,
      everHotmartCompleto,
      metaLanzCompras,
      metaEverCompras,
      resumenRows: resumen.length,
    };
  }, [ventas, campanas, resumen]);

  const fuentes = [
    {
      fuente: '1. Ventas Hotmart — Lanzamiento',
      origen: 'Hotmart',
      rol: 'Transacciones de Mujer Metabólica y 3 complementos (23–29 abr 2026)',
      registros: `${formatIntEs(stats.lanzHotmart)} filas`,
      uso: 'Base de ingresos reales y conteo de ventas/compradores',
      origenColor: 'text-indigo-700 font-semibold',
    },
    {
      fuente: '2. Ventas Hotmart — Evergreen',
      origen: 'Hotmart',
      rol: 'Transacciones de 50 Recetas AirFryer (6 ago – 28 nov 2026)',
      registros: `${formatIntEs(stats.everHotmartTotal)} filas`,
      uso: 'Base de ingresos reales y control de estatus Completo vs Aprobado',
      origenColor: 'text-indigo-700 font-semibold',
    },
    {
      fuente: '3. Pauta Meta — Lanzamiento',
      origen: 'Meta Ads',
      rol: '2 campañas de Compra + 2 campañas de Captación de leads (abr 2026)',
      registros: '4 campañas',
      uso: 'Gasto publicitario total (757,62 USD), leads, clics e impresiones',
      origenColor: 'text-teal-700 font-semibold',
    },
    {
      fuente: '4. Pauta Meta — Evergreen',
      origen: 'Meta Ads',
      rol: '4 campañas de Compra AirFryer (ago y nov 2026)',
      registros: '4 campañas',
      uso: 'Gasto publicitario (1.127,16 USD), compras atribuidas, CPC y frecuencia',
      origenColor: 'text-teal-700 font-semibold',
    },
    {
      fuente: '5. Costos operativos',
      origen: 'Registro interno',
      rol: 'Gastos fijos y operativos del negocio fuera de la pauta',
      registros: 'Solo contexto',
      uso: 'Referencia de negocio; excluido del retorno de la pauta y de las 3 bases',
      origenColor: 'text-slate-500 font-medium',
    },
  ];

  return (
    <section className="space-y-8">
      {/* Encabezado de fase + línea explicativa obligatoria */}
      <header className="bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/60 border border-slate-200 rounded-xl p-6 space-y-2">
        <p className="text-xs font-semibold text-indigo-700">
          Fase 2 · Entendimiento de los datos
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Inventario de fuentes, calidad de registros y patrón temporal
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          En esta fase se recopilan e inventarían las fuentes disponibles, se verifica su calidad y se describe el comportamiento temporal de las ventas.
        </p>
      </header>

      {/* Tabla de las 5 fuentes */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Inventario de las 5 fuentes de datos
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              4 fuentes transaccionales/publicitarias unificadas + 1 fuente de costos operativos solo como contexto.
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-md">
            5 fuentes evaluadas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Fuente</th>
                <th className="py-3 px-4">Plataforma</th>
                <th className="py-3 px-4">Contenido</th>
                <th className="py-3 px-4 text-right">Volumen</th>
                <th className="py-3 px-6">Rol en el análisis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {fuentes.map((row) => (
                <tr key={row.fuente} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-medium text-slate-900 whitespace-nowrap">
                    {row.fuente}
                  </td>
                  <td className={`py-3.5 px-4 whitespace-nowrap ${row.origenColor}`}>
                    {row.origen}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{row.rol}</td>
                  <td className="py-3.5 px-4 text-right font-mono-tabular font-medium text-slate-800 whitespace-nowrap">
                    {row.registros}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600">{row.uso}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hallazgos de calidad */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Hallazgos clave de calidad de los datos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-b from-amber-50/80 to-white border border-amber-200 rounded-xl p-5 space-y-2.5">
            <p className="text-xs font-semibold text-amber-800">
              1. Estatus «Completo» frente a «Aprobado»
            </p>
            <h3 className="text-base font-bold text-slate-900">
              {formatIntEs(stats.completoCount)} completas vs {formatIntEs(stats.aprobadoCount)} aprobadas
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              De las <span className="font-mono-tabular font-semibold text-slate-900">{stats.totalRows}</span> filas en Hotmart, las últimas <span className="font-mono-tabular font-semibold text-amber-900">{stats.aprobadoCount}</span> ventas de AirFryer (24–28 nov 2026) figuran como «Aprobado» y aún no como «Completo», por lo que el resumen oficial por combinación solo contabiliza las <span className="font-mono-tabular font-semibold text-slate-900">{stats.completoCount}</span> ventas con estatus «Completo».
            </p>
          </div>

          <div className="bg-gradient-to-b from-indigo-50/70 to-white border border-indigo-200 rounded-xl p-5 space-y-2.5">
            <p className="text-xs font-semibold text-indigo-700">
              2. Ausencia de trazabilidad por campaña
            </p>
            <h3 className="text-base font-bold text-slate-900">
              Hotmart no trae la campaña de origen
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Los registros de venta de Hotmart carecen de identificador de campaña o parámetros UTM por transacción. Esto impide asignar cada venta individual a un anuncio específico y obliga a unir ventas y pauta a nivel agregado de producto y estrategia.
            </p>
          </div>

          <div className="bg-gradient-to-b from-teal-50/70 to-white border border-teal-200 rounded-xl p-5 space-y-2.5">
            <p className="text-xs font-semibold text-teal-800">
              3. Brecha de atribución en plataforma
            </p>
            <h3 className="text-base font-bold text-slate-900">
              Meta atribuye menos compras que Hotmart
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              En Lanzamiento, Meta registra <span className="font-mono-tabular font-semibold text-slate-900">{stats.metaLanzCompras}</span> compras frente a <span className="font-mono-tabular font-semibold text-slate-900">{stats.lanzBuyers}</span> compradores (<span className="font-mono-tabular font-semibold text-slate-900">{stats.lanzHotmart}</span> ítems) en Hotmart. En Evergreen, Meta atribuye <span className="font-mono-tabular font-semibold text-slate-900">{stats.metaEverCompras}</span> compras frente a <span className="font-mono-tabular font-semibold text-slate-900">{stats.everHotmartCompleto}</span> completas (<span className="font-mono-tabular font-semibold text-slate-900">{stats.everHotmartTotal}</span> totales).
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico de ventas por día */}
      <DailySalesChart ventas={ventas} />
    </section>
  );
};
