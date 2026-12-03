import React, { useMemo, useState } from 'react';
import { DailySalesPoint, VentaRow } from '../../types/analytics';
import {
  buildDailySalesSeries,
  formatCurrencyUsd,
  formatIntEs,
} from '../../lib/statistics';

interface DailySalesChartProps {
  ventas: VentaRow[];
}

function buildCalendarDays(startIso: string, endIso: string): string[] {
  const days: string[] = [];
  const current = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  while (current <= end) {
    days.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return days;
}

const MONTH_LABELS: { date: string; label: string }[] = [
  { date: '2026-04-23', label: 'Abr' },
  { date: '2026-05-01', label: 'May' },
  { date: '2026-06-01', label: 'Jun' },
  { date: '2026-07-01', label: 'Jul' },
  { date: '2026-08-01', label: 'Ago' },
  { date: '2026-09-01', label: 'Sep' },
  { date: '2026-10-01', label: 'Oct' },
  { date: '2026-11-01', label: 'Nov' },
];

export const DailySalesChart: React.FC<DailySalesChartProps> = ({ ventas }) => {
  const [metric, setMetric] = useState<'ventas' | 'ingreso'>('ventas');
  const [includeAprobado, setIncludeAprobado] = useState<boolean>(true);
  const [hoveredDay, setHoveredDay] = useState<DailySalesPoint | null>(null);

  const activeSeries = useMemo(
    () => buildDailySalesSeries(ventas, includeAprobado),
    [ventas, includeAprobado]
  );

  const calendarPoints = useMemo(() => {
    const byDate = new Map(activeSeries.map((d) => [d.date, d]));
    const allDays = buildCalendarDays('2026-04-23', '2026-11-28');
    return allDays.map(
      (date): DailySalesPoint =>
        byDate.get(date) ?? {
          date,
          lanzamientoVentas: 0,
          evergreenVentas: 0,
          lanzamientoIngreso: 0,
          evergreenIngreso: 0,
          totalVentas: 0,
          totalIngreso: 0,
          aprobadoVentas: 0,
        }
    );
  }, [activeSeries]);

  const maxValue = useMemo(() => {
    const vals = calendarPoints.map((d) =>
      metric === 'ventas' ? d.totalVentas : d.totalIngreso
    );
    return Math.max(...vals, 1);
  }, [calendarPoints, metric]);

  const chartWidth = 980;
  const chartHeight = 320;
  const padLeft = 58;
  const padRight = 22;
  const padTop = 32;
  const padBottom = 46;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;
  const barStep = plotW / calendarPoints.length;
  const barW = Math.max(barStep * 0.82, 2.8);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
    frac,
    value: maxValue * frac,
    y: padTop + plotH * (1 - frac),
  }));

  const dateToX = (iso: string) => {
    const idx = calendarPoints.findIndex((p) => p.date >= iso);
    return padLeft + (idx >= 0 ? idx : 0) * barStep;
  };

  const lanzamientoDaysCount = activeSeries.filter((d) => d.lanzamientoVentas > 0).length;
  const evergreenDaysCount = activeSeries.filter((d) => d.evergreenVentas > 0).length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Distribución diaria de ventas (23 abr – 28 nov 2026)
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Lanzamiento concentra sus ventas en{' '}
            <strong className="text-indigo-700">{lanzamientoDaysCount} días</strong> de abril; Evergreen se reparte a lo largo de{' '}
            <strong className="text-teal-700">{evergreenDaysCount} días activos</strong> entre agosto y noviembre.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMetric('ventas')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metric === 'ventas'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cantidad de ventas
            </button>
            <button
              type="button"
              onClick={() => setMetric('ingreso')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metric === 'ingreso'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ingreso recibido (USD)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIncludeAprobado((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              includeAprobado
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {includeAprobado ? 'Incluye 9 «Aprobado» (555 filas)' : 'Solo estatus «Completo» (546 filas)'}
          </button>
        </div>
      </div>

      {/* Legend + Hovered Inspection */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-5">
          <span className="inline-flex items-center gap-2 font-medium text-slate-800">
            <span className="w-3 h-3 rounded-sm bg-indigo-600 inline-block" />
            Mujer Metabólica × Lanzamiento (1 semana)
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-slate-800">
            <span className="w-3 h-3 rounded-sm bg-teal-600 inline-block" />
            50 Recetas AirFryer × Evergreen (4 meses)
          </span>
          {includeAprobado && (
            <span className="inline-flex items-center gap-2 text-amber-800 font-medium">
              <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" />
              Estatus «Aprobado» (24–28 nov)
            </span>
          )}
        </div>

        <div className="font-mono-tabular text-xs text-slate-700 min-h-[20px]">
          {hoveredDay ? (
            <span className="bg-slate-100 px-2.5 py-1 rounded-md text-slate-900">
              <strong>{hoveredDay.date}</strong> · {formatIntEs(hoveredDay.totalVentas)} ventas ·{' '}
              {formatCurrencyUsd(hoveredDay.totalIngreso)}
              {hoveredDay.aprobadoVentas > 0
                ? ` (${hoveredDay.aprobadoVentas} Aprobado)`
                : ''}
            </span>
          ) : (
            <span className="text-slate-400">
              Pase el cursor sobre una barra para ver el detalle diario
            </span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full min-w-[680px] h-auto select-none"
          role="img"
          aria-label="Gráfico de ventas diarias entre abril y noviembre de 2026"
        >
          <defs>
            <linearGradient id="gradLanz" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#3730A3" />
            </linearGradient>
            <linearGradient id="gradEver" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#115E59" />
            </linearGradient>
            <linearGradient id="gradAprob" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Period shading */}
          <rect
            x={dateToX('2026-04-23')}
            y={padTop}
            width={Math.max(7 * barStep, 20)}
            height={plotH}
            fill="#EEF2FF"
            stroke="#C7D2FE"
            strokeWidth="1"
            rx={4}
          />
          <rect
            x={dateToX('2026-08-06')}
            y={padTop}
            width={dateToX('2026-11-28') - dateToX('2026-08-06') + barStep}
            height={plotH}
            fill="#F0FDFA"
            stroke="#99F6E4"
            strokeWidth="1"
            rx={4}
          />

          {/* Period labels */}
          <text
            x={dateToX('2026-04-23') + 2}
            y={padTop - 10}
            fontSize="11"
            fontWeight="600"
            fill="#3730A3"
          >
            Lanzamiento (23–29 abr)
          </text>
          <text
            x={dateToX('2026-08-06') + 6}
            y={padTop - 10}
            fontSize="11"
            fontWeight="600"
            fill="#0F766E"
          >
            Evergreen (6 ago – 28 nov)
          </text>

          {/* Y grid lines & labels */}
          {yTicks.map((tick) => (
            <g key={tick.frac}>
              <line
                x1={padLeft}
                x2={chartWidth - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke={tick.frac === 0 ? '#94A3B8' : '#E2E8F0'}
                strokeDasharray={tick.frac === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                fontSize="11"
                className="font-mono-tabular"
                fill="#64748B"
              >
                {metric === 'ventas'
                  ? Math.round(tick.value)
                  : `$${Math.round(tick.value)}`}
              </text>
            </g>
          ))}

          {/* X month markers */}
          {MONTH_LABELS.map((m) => {
            const x = dateToX(m.date);
            return (
              <g key={m.date}>
                <line
                  x1={x}
                  x2={x}
                  y1={padTop + plotH}
                  y2={padTop + plotH + 6}
                  stroke="#94A3B8"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={padTop + plotH + 22}
                  fontSize="11"
                  fontWeight="500"
                  fill="#475569"
                  textAnchor="start"
                >
                  {m.label} 2026
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {calendarPoints.map((pt, index) => {
            const x = padLeft + index * barStep;
            const total = metric === 'ventas' ? pt.totalVentas : pt.totalIngreso;
            const lanzVal =
              metric === 'ventas' ? pt.lanzamientoVentas : pt.lanzamientoIngreso;
            const everVal =
              metric === 'ventas' ? pt.evergreenVentas : pt.evergreenIngreso;

            const barH = total > 0 ? Math.max((total / maxValue) * plotH, 4) : 0;
            const y = padTop + plotH - barH;

            let fill = 'url(#gradEver)';
            if (lanzVal > 0 && everVal === 0) {
              fill = 'url(#gradLanz)';
            } else if (pt.aprobadoVentas > 0 && pt.aprobadoVentas === pt.totalVentas) {
              fill = 'url(#gradAprob)';
            }

            const isHovered = hoveredDay?.date === pt.date;

            return (
              <g
                key={pt.date}
                onMouseEnter={() => {
                  if (pt.totalVentas > 0) setHoveredDay(pt);
                }}
                onMouseLeave={() => setHoveredDay(null)}
                className={pt.totalVentas > 0 ? 'cursor-pointer' : ''}
              >
                <rect
                  x={x}
                  y={padTop}
                  width={Math.max(barStep, 4)}
                  height={plotH}
                  fill="transparent"
                />
                {isHovered && (
                  <line
                    x1={x + barW / 2}
                    x2={x + barW / 2}
                    y1={padTop}
                    y2={padTop + plotH}
                    stroke="#475569"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}
                {barH > 0 && (
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx={1.5}
                    fill={fill}
                    opacity={hoveredDay && !isHovered ? 0.45 : 1}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
