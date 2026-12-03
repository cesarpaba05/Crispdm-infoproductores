import React, { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';

interface TargetBaseInfo {
  id: 'ventas' | 'campanas' | 'resumen';
  nombre: string;
  filas: string;
  descripcion: string;
  accentBorder: string;
  accentBg: string;
  accentText: string;
  columnas: string[];
}

const TARGET_BASES: TargetBaseInfo[] = [
  {
    id: 'ventas',
    nombre: 'ventas_unificadas',
    filas: '555 filas',
    descripcion:
      'Consolidación de las 2 exportaciones de Hotmart (289 de Lanzamiento y 266 de Evergreen), sin PII y con identificador anónimo de comprador.',
    accentBorder: 'border-indigo-500',
    accentBg: 'bg-indigo-50/70',
    accentText: 'text-indigo-700',
    columnas: [
      'id_venta',
      'fecha_venta',
      'producto',
      'estrategia',
      'estatus',
      'pais',
      'forma_pago',
      'moneda_compra',
      'valor_pagado_usd',
      'ingreso_recibido_usd',
      'comprador_id (C0001–C0492)',
      'producto_principal (llave)',
      'tipo_item (Principal / Complemento)',
      'combinacion',
    ],
  },
  {
    id: 'campanas',
    nombre: 'campanas_unificadas',
    filas: '8 filas',
    descripcion:
      'Consolidación de los 2 reportes de Meta Ads: 4 campañas de Lanzamiento (2 de compra + 2 de leads) y 4 campañas Evergreen de compra.',
    accentBorder: 'border-teal-600',
    accentBg: 'bg-teal-50/70',
    accentText: 'text-teal-700',
    columnas: [
      'campana',
      'producto_principal (llave)',
      'estrategia',
      'objetivo',
      'temperatura',
      'gasto_usd',
      'compras_meta',
      'leads',
      'impresiones',
      'alcance',
      'frecuencia',
      'clics_enlace',
      'visitas_destino',
      'cpc_enlace_usd',
      'costo_por_compra_meta_usd',
      'ctr_enlace_pct',
    ],
  },
  {
    id: 'resumen',
    nombre: 'resumen_por_combinacion',
    filas: '2 filas',
    descripcion:
      'Cruce agregado por producto_principal y estrategia (solo ventas «Completo»: 546 transacciones) con los indicadores finales de ranking.',
    accentBorder: 'border-slate-900',
    accentBg: 'bg-slate-900 text-white',
    accentText: 'text-indigo-300',
    columnas: [
      'ranking',
      'combinacion',
      'producto_principal (llave)',
      'estrategia',
      'ventas',
      'compradores',
      'ingreso_recibido_usd',
      'valor_pagado_usd',
      'pauta_usd',
      'retorno_pauta',
      'ticket_promedio_usd',
      'costo_por_venta_usd',
    ],
  },
];

export const DataFlowDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState<'ventas' | 'campanas' | 'resumen'>('resumen');
  const selectedBase = TARGET_BASES.find((b) => b.id === selectedId) ?? TARGET_BASES[2];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Arquitectura de unificación: 5 fuentes → 3 bases analíticas
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Haga clic en cualquiera de las 3 bases resultantes para inspeccionar su estructura de columnas.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-900 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg shrink-0">
          <KeyRound className="w-3.5 h-3.5 text-indigo-700" aria-hidden="true" />
          <span>Llave de unión: producto_principal</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-6">
        {/* Column 1: 5 Raw Sources */}
        <div className="lg:col-span-4 space-y-2.5">
          <p className="text-xs font-semibold text-slate-500 tracking-wide">
            Fuentes originales (5)
          </p>
          <div className="border border-indigo-200 rounded-lg px-3.5 py-2.5 bg-indigo-50/40">
            <p className="text-sm font-semibold text-slate-900">1. Hotmart · Ventas Lanzamiento</p>
            <p className="text-xs text-slate-600">Mujer Metabólica + 3 complementos (289 filas)</p>
          </div>
          <div className="border border-indigo-200 rounded-lg px-3.5 py-2.5 bg-indigo-50/40">
            <p className="text-sm font-semibold text-slate-900">2. Hotmart · Ventas Evergreen</p>
            <p className="text-xs text-slate-600">50 Recetas AirFryer (266 filas totales)</p>
          </div>
          <div className="border border-teal-200 rounded-lg px-3.5 py-2.5 bg-teal-50/40">
            <p className="text-sm font-semibold text-slate-900">3. Meta Ads · Pauta Lanzamiento</p>
            <p className="text-xs text-slate-600">2 campañas de compra + 2 de leads (4 filas)</p>
          </div>
          <div className="border border-teal-200 rounded-lg px-3.5 py-2.5 bg-teal-50/40">
            <p className="text-sm font-semibold text-slate-900">4. Meta Ads · Pauta Evergreen</p>
            <p className="text-xs text-slate-600">4 campañas de compra AirFryer (4 filas)</p>
          </div>
          <div className="border border-dashed border-slate-300 rounded-lg px-3.5 py-2.5 bg-slate-50">
            <p className="text-sm font-medium text-slate-600">5. Costos operativos</p>
            <p className="text-xs text-slate-500">Excluido de las 3 bases · Solo contexto de negocio</p>
          </div>
        </div>

        {/* Column 2: Join & Anonymization Gate */}
        <div className="lg:col-span-3 flex flex-col items-center justify-center gap-4 py-2">
          <div className="hidden lg:flex items-center justify-center text-indigo-400">
            <ArrowRight className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="w-full border border-indigo-800 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-xl p-5 text-center space-y-2.5 shadow-sm">
            <KeyRound className="w-5 h-5 text-indigo-300 mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold">Unión por producto</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Mapeo de productos principales y complementos bajo{' '}
              <span className="font-mono-tabular font-semibold text-indigo-200">
                producto_principal
              </span>
              .
            </p>
            <div className="pt-2.5 border-t border-slate-700/80 flex items-center justify-center gap-1.5 text-xs text-teal-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Sin PII · Códigos C0001–C0492</span>
            </div>
          </div>
          <div className="hidden lg:flex items-center justify-center text-teal-600">
            <ArrowRight className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>

        {/* Column 3: 3 Unified Tables */}
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-semibold text-slate-500 tracking-wide">
            Bases unificadas (3)
          </p>
          {TARGET_BASES.map((base) => {
            const isSelected = base.id === selectedId;
            const isDarkSelected = isSelected && base.id === 'resumen';
            return (
              <button
                key={base.id}
                type="button"
                onClick={() => setSelectedId(base.id)}
                className={`w-full text-left rounded-lg border px-4 py-3.5 transition-all cursor-pointer ${
                  isSelected
                    ? `${base.accentBorder} ${base.accentBg}`
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-tabular text-sm font-semibold ${
                      isDarkSelected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {base.nombre}
                  </span>
                  <span
                    className={`font-mono-tabular text-xs font-semibold ${
                      isSelected ? base.accentText : 'text-indigo-700'
                    }`}
                  >
                    {base.filas}
                  </span>
                </div>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    isDarkSelected ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {base.descripcion}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Schema Inspector */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <p className="text-sm font-semibold text-slate-900">
            Columnas de{' '}
            <span className="font-mono-tabular text-indigo-700">{selectedBase.nombre}</span>{' '}
            ({selectedBase.filas})
          </p>
          <span className="text-xs text-slate-500">
            {selectedBase.columnas.length} variables disponibles
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {selectedBase.columnas.map((col) => {
            const isKey = col.includes('llave');
            return (
              <div
                key={col}
                className={`font-mono-tabular text-xs rounded-md px-2.5 py-1.5 truncate border ${
                  isKey
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
                title={col}
              >
                {col}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
