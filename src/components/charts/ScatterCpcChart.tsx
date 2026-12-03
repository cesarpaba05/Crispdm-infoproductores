import React, { useMemo, useState } from 'react';
import { OlsModelResult, PurchaseCampaignPoint } from '../../types/analytics';
import { formatCurrencyUsd, formatNumberEs } from '../../lib/statistics';

interface ScatterCpcChartProps {
  points: PurchaseCampaignPoint[];
  cpcModel?: OlsModelResult;
}

export const ScatterCpcChart: React.FC<ScatterCpcChartProps> = ({
  points,
  cpcModel,
}) => {
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [showTrendLine, setShowTrendLine] = useState<boolean>(true);

  const width = 680;
  const height = 350;
  const padLeft = 58;
  const padRight = 28;
  const padTop = 28;
  const padBottom = 50;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    const cpcs = points.map((p) => p.cpc_enlace_usd);
    const rets = points.map((p) => p.retorno_campana);
    const minC = Math.min(...cpcs, 0.14);
    const maxC = Math.max(...cpcs, 0.19);
    const maxR = Math.max(...rets, 5.2);
    return {
      xMin: Math.floor(minC * 100) / 100 - 0.005,
      xMax: Math.ceil(maxC * 100) / 100 + 0.005,
      yMin: 0,
      yMax: Math.ceil(maxR * 2) / 2 + 0.5,
    };
  }, [points]);

  const scaleX = (cpc: number) =>
    padLeft + ((cpc - xMin) / (xMax - xMin)) * plotW;
  const scaleY = (ret: number) =>
    padTop + plotH - ((ret - yMin) / (yMax - yMin)) * plotH;

  const xTicks = [0.14, 0.15, 0.16, 0.17, 0.18, 0.19].filter(
    (v) => v >= xMin && v <= xMax
  );
  const yTicks = [0, 1, 2, 3, 4, 5].filter((v) => v <= yMax);

  const hoveredPoint = points.find((p) => p.campana === hoveredName) ?? null;

  const trendCoords = useMemo(() => {
    if (!cpcModel || cpcModel.coefficients.length < 2) return null;
    const b0 = cpcModel.coefficients[0].estimate;
    const b1 = cpcModel.coefficients[1].estimate;
    const y1 = b0 + b1 * xMin;
    const y2 = b0 + b1 * xMax;
    return {
      x1: scaleX(xMin),
      y1: Math.min(Math.max(scaleY(y1), padTop), padTop + plotH),
      x2: scaleX(xMax),
      y2: Math.min(Math.max(scaleY(y2), padTop), padTop + plotH),
    };
  }, [cpcModel, xMin, xMax]);

  const breakevenY = scaleY(1);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            Dispersión: Retorno estimado vs CPC de enlace (n = 6 campañas de compra)
          </h4>
          <p className="text-xs text-slate-600 mt-0.5">
            Coloreado por estrategia. La zona inferior sombreada en rojo indica retorno inferior al equilibrio (&lt; 1,00).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTrendLine((v) => !v)}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showTrendLine
              ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          {showTrendLine ? 'Ocultar recta OLS (CPC)' : 'Mostrar recta OLS (CPC)'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2 font-medium text-slate-800">
            <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" />
            Lanzamiento (ticket 24,48 USD)
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-slate-800">
            <span className="w-3 h-3 rounded-full bg-teal-600 inline-block" />
            Evergreen (ticket 5,81 USD)
          </span>
        </div>

        <div className="font-mono-tabular text-slate-700 min-h-[20px]">
          {hoveredPoint ? (
            <span className="bg-slate-100 px-2.5 py-1 rounded-md text-slate-900">
              <strong>{hoveredPoint.campana}</strong> · CPC{' '}
              {formatCurrencyUsd(hoveredPoint.cpc_enlace_usd, 3)} · Retorno{' '}
              <strong>{formatNumberEs(hoveredPoint.retorno_campana, 2)}</strong>
            </span>
          ) : (
            <span className="text-slate-400">Pase el cursor sobre cada punto</span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[520px] h-auto select-none"
          role="img"
          aria-label="Gráfico de dispersión entre retorno y CPC de enlace por campaña"
        >
          {/* Profitable zone subtle tint */}
          <rect
            x={padLeft}
            y={padTop}
            width={plotW}
            height={Math.max(breakevenY - padTop, 0)}
            fill="#F8FAFC"
          />
          {/* Loss zone (< 1.00) tint */}
          <rect
            x={padLeft}
            y={breakevenY}
            width={plotW}
            height={Math.max(padTop + plotH - breakevenY, 0)}
            fill="#FEF2F2"
          />

          {/* Y Grid */}
          {yTicks.map((t) => (
            <g key={t}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={scaleY(t)}
                y2={scaleY(t)}
                stroke={t === 1 ? '#DC2626' : '#E2E8F0'}
                strokeWidth={t === 1 ? '1.5' : '1'}
                strokeDasharray={t === 1 ? '5 4' : '2 2'}
              />
              <text
                x={padLeft - 10}
                y={scaleY(t) + 4}
                textAnchor="end"
                fontSize="11"
                className="font-mono-tabular"
                fill={t === 1 ? '#B91C1C' : '#64748B'}
              >
                {formatNumberEs(t, 1)}
              </text>
            </g>
          ))}

          {/* Equilibrio annotation */}
          <text
            x={width - padRight - 6}
            y={breakevenY - 7}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="600"
            fill="#B91C1C"
          >
            Línea de equilibrio (1,00)
          </text>

          {/* X Grid & Ticks */}
          {xTicks.map((t) => (
            <g key={t}>
              <line
                x1={scaleX(t)}
                x2={scaleX(t)}
                y1={padTop}
                y2={padTop + plotH}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <text
                x={scaleX(t)}
                y={padTop + plotH + 18}
                textAnchor="middle"
                fontSize="11"
                className="font-mono-tabular"
                fill="#64748B"
              >
                ${t.toFixed(2)}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={padTop + plotH}
            y2={padTop + plotH}
            stroke="#94A3B8"
            strokeWidth="1"
          />
          <line
            x1={padLeft}
            x2={padLeft}
            y1={padTop}
            y2={padTop + plotH}
            stroke="#94A3B8"
            strokeWidth="1"
          />

          {/* Axis Labels */}
          <text
            x={padLeft + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#334155"
          >
            CPC de enlace (USD)
          </text>
          <text
            x={16}
            y={padTop + plotH / 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#334155"
            transform={`rotate(-90, 16, ${padTop + plotH / 2})`}
          >
            Retorno por campaña
          </text>

          {/* OLS Trend line for CPC */}
          {showTrendLine && trendCoords && (
            <line
              x1={trendCoords.x1}
              y1={trendCoords.y1}
              x2={trendCoords.x2}
              y2={trendCoords.y2}
              stroke="#475569"
              strokeWidth="1.75"
              strokeDasharray="6 4"
            />
          )}

          {/* Data Points */}
          {points.map((pt) => {
            const cx = scaleX(pt.cpc_enlace_usd);
            const cy = scaleY(pt.retorno_campana);
            const isLanz = pt.estrategia === 'Lanzamiento';
            const isLoss = pt.retorno_campana < 1;
            const fill = isLanz ? '#4338CA' : isLoss ? '#DC2626' : '#0D9488';
            const isHovered = hoveredName === pt.campana;
            const shortLabel = pt.campana.split('·')[0].trim();

            return (
              <g
                key={pt.campana}
                onMouseEnter={() => setHoveredName(pt.campana)}
                onMouseLeave={() => setHoveredName(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <circle cx={cx} cy={cy} r={14} fill={fill} opacity={0.16} />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 8.5 : 6.5}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy - 12}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isHovered ? '700' : '600'}
                  fill={isLoss ? '#991B1B' : '#0F172A'}
                >
                  {shortLabel} ({formatNumberEs(pt.retorno_campana, 2)})
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
