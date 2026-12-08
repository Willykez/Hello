'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CalibrationBucket, CalibrationMetrics } from '@/lib/types';

interface CalibrationChartProps {
  metrics: CalibrationMetrics;
}

export function CalibrationChart({ metrics }: CalibrationChartProps) {
  const [hoveredBucket, setHoveredBucket] = useState<CalibrationBucket | null>(null);

  const populatedBuckets = useMemo(
    () => metrics.buckets.filter((b) => b.count > 0),
    [metrics.buckets]
  );

  // SVG viewport & plot geometry
  const width = 620;
  const height = 320;
  const pad = { top: 24, right: 28, bottom: 44, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // X: Stated confidence [50..100], Y: Actual outcome rate [0..100]
  const xScale = (conf: number) => pad.left + ((conf - 50) / 50) * plotW;
  const yScale = (rate: number) => pad.top + plotH - (rate / 100) * plotH;

  const xTicks = [50, 60, 70, 80, 90, 100];
  const yTicks = [0, 25, 50, 75, 100];

  const polylinePoints = populatedBuckets
    .map((b) => `${xScale(b.avgConfidence)},${yScale(b.actualRate)}`)
    .join(' ');

  // Colors that work in both light and dark mode
  const underconfidentColor = 'rgba(99, 102, 241, 0.12)';   // indigo
  const overconfidentColor = 'rgba(245, 158, 11, 0.12)';    // amber
  const gridColor = 'rgba(148, 163, 184, 0.3)';             // slate-400
  const axisColor = 'rgba(148, 163, 184, 0.5)';             // slate-400
  const lineColor = 'rgb(79, 70, 229)';                     // indigo-600
  const pointColor = 'rgb(79, 70, 229)';                    // indigo-600
  const textColor = 'rgba(100, 116, 139, 0.9)';             // slate-500
  const axisTitleColor = 'rgba(100, 116, 139, 0.8)';        // slate-500
  const watermarkUnderColor = 'rgba(99, 102, 241, 0.4)';    // indigo
  const watermarkOverColor = 'rgba(245, 158, 11, 0.4)';     // amber
  const perfectLineColor = 'rgba(148, 163, 184, 0.6)';      // slate-400

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Calibration Curve</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Stated confidence vs. empirical hit rate across {metrics.resolvedCount} resolved decisions
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed" style={{ borderColor: perfectLineColor }} />
            Perfect calibration
          </span>
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: pointColor }} />
            Your track record
          </span>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 border-b border-slate-100 dark:border-slate-700 py-4 sm:grid-cols-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Brier Score</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {metrics.brierScore !== null ? metrics.brierScore.toFixed(3) : '—'}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                metrics.brierRating === 'Sharp'
                  ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400'
                  : metrics.brierRating === 'Calibrated'
                  ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400'
                  : metrics.brierRating === 'Noisy'
                  ? 'bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {metrics.brierRating}
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Avg Confidence</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.resolvedCount > 0 ? `${metrics.avgConfidence}%` : '—'}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Actual Hit Rate</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.resolvedCount > 0 ? `${metrics.actualHitRate}%` : '—'}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Calibration Bias</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.resolvedCount === 0
              ? '—'
              : metrics.biasDelta > 0
              ? `+${metrics.biasDelta}%`
              : `${metrics.biasDelta}%`}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {metrics.resolvedCount === 0
              ? 'Grade a decision to measure'
              : Math.abs(metrics.biasDelta) <= 4
              ? 'Well calibrated'
              : metrics.biasDelta > 0
              ? 'Slightly overconfident'
              : 'Slightly underconfident'}
          </p>
        </div>
      </div>

      {/* SVG Visualization */}
      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="Calibration curve chart"
        >
          {/* Underconfident zone (above diagonal) */}
          <polygon
            points={`${xScale(50)},${yScale(50)} ${xScale(100)},${yScale(100)} ${xScale(50)},${yScale(100)}`}
            fill={underconfidentColor}
          />
          {/* Overconfident zone (below diagonal) */}
          <polygon
            points={`${xScale(50)},${yScale(50)} ${xScale(100)},${yScale(100)} ${xScale(100)},${yScale(0)} ${xScale(50)},${yScale(0)}`}
            fill={overconfidentColor}
          />

          {/* Horizontal gridlines & Y labels */}
          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={pad.left}
                y1={yScale(tick)}
                x2={width - pad.right}
                y2={yScale(tick)}
                stroke={gridColor}
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={yScale(tick) + 4}
                textAnchor="end"
                className="font-mono text-[11px]"
                fill={textColor}
              >
                {tick}%
              </text>
            </g>
          ))}

          {/* Vertical gridlines & X labels */}
          {xTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={xScale(tick)}
                y1={pad.top}
                x2={xScale(tick)}
                y2={height - pad.bottom}
                stroke={gridColor}
                strokeWidth="1"
              />
              <text
                x={xScale(tick)}
                y={height - pad.bottom + 18}
                textAnchor="middle"
                className="font-mono text-[11px]"
                fill={textColor}
              >
                {tick}%
              </text>
            </g>
          ))}

          {/* Zone Watermarks */}
          <text
            x={xScale(54)}
            y={yScale(88)}
            className="text-[10px] font-medium uppercase tracking-wider"
            fill={watermarkUnderColor}
          >
            Underconfident
          </text>
          <text
            x={xScale(96)}
            y={yScale(14)}
            textAnchor="end"
            className="text-[10px] font-medium uppercase tracking-wider"
            fill={watermarkOverColor}
          >
            Overconfident
          </text>

          {/* Perfect 45-degree Calibration Line */}
          <line
            x1={xScale(50)}
            y1={yScale(50)}
            x2={xScale(100)}
            y2={yScale(100)}
            stroke={perfectLineColor}
            strokeWidth="2"
            strokeDasharray="5 5"
          />

          {/* User Calibration Polyline */}
          {populatedBuckets.length > 1 && (
            <motion.path
              d={`M${polylinePoints.replace(/ /g, ' L')}`}
              fill="none"
              stroke={lineColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: 1 }}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
            />
          )}

          {/* Data Points */}
          {populatedBuckets.map((bucket) => {
            const cx = xScale(bucket.avgConfidence);
            const cy = yScale(bucket.actualRate);
            const radius = Math.min(12, 5 + bucket.count * 1.5);
            const isHovered = hoveredBucket?.label === bucket.label;

            return (
              <g
                key={bucket.label}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredBucket(bucket)}
                onMouseLeave={() => setHoveredBucket(null)}
              >
                {isHovered && (
                  <motion.circle
                    cx={cx}
                    cy={cy}
                    r={radius + 5}
                    fill={pointColor}
                    opacity={0.18}
                    style={{ r: radius + 5 }}
                    initial={{ r: radius, opacity: 0 }}
                    animate={{ r: radius + 5, opacity: 0.18 }}
                  />
                )}
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill={pointColor}
                  stroke="white"
                  strokeWidth="2.5"
                  style={{ r: radius }}
                  initial={{ r: 0 }}
                  animate={{ r: radius }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.3 }}
                />
              </g>
            );
          })}

          {/* Axis Titles */}
          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            className="text-xs font-medium"
            fill={axisTitleColor}
          >
            Stated Confidence (%)
          </text>
          <text
            x={14}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90, 14, ${pad.top + plotH / 2})`}
            className="text-xs font-medium"
            fill={axisTitleColor}
          >
            Actual Hit Rate (%)
          </text>
        </svg>

        {/* Hover Tooltip Pill */}
        {hoveredBucket && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 flex items-center justify-between rounded-lg border border-indigo-100 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-900/30 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-300"
          >
            <span className="font-semibold text-indigo-950 dark:text-indigo-100">Bucket {hoveredBucket.label}</span>
            <div className="flex gap-4 font-mono tabular-nums">
              <span>Mean Stated: {hoveredBucket.avgConfidence}%</span>
              <span>Actual Rate: {hoveredBucket.actualRate}%</span>
              <span>Sample: n={hoveredBucket.count}</span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}