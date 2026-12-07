import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import {
  BarChart,
  LineChart,
  ScatterChart,
  RadarChart,
  GaugeChart,
  SunburstChart,
  TreemapChart,
  SankeyChart,
  HeatmapChart,
} from 'echarts/charts';
import {
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  RadarComponent,
  VisualMapComponent,
  TitleComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsCoreOption, EChartsType } from 'echarts/core';

echarts.use([
  BarChart,
  LineChart,
  ScatterChart,
  RadarChart,
  GaugeChart,
  SunburstChart,
  TreemapChart,
  SankeyChart,
  HeatmapChart,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  RadarComponent,
  VisualMapComponent,
  TitleComponent,
  CanvasRenderer,
]);

export interface ChartThemeTokens {
  theme: string;
  paper: string;
  paperRaised: string;
  ink: string;
  ink2: string;
  ink3: string;
  rule: string;
  accent: string;
  accentSoft: string;
  ok: string;
  warn: string;
  danger: string;
  neutralData: string;
  fontSans: string;
  fontMono: string;
}

function readThemeTokens(): ChartThemeTokens {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      theme: 'lavender-press',
      paper: '#E8E6EF',
      paperRaised: '#F4F3F8',
      ink: '#121116',
      ink2: '#4A4752',
      ink3: '#625F6B',
      rule: '#B8B4C4',
      accent: '#5A3BE6',
      accentSoft: '#E4DFFC',
      ok: '#1D6E42',
      warn: '#8F5B06',
      danger: '#B5321A',
      neutralData: '#CFCBD9',
      fontSans: 'Inter, system-ui, sans-serif',
      fontMono: 'ui-monospace, Menlo, monospace',
    };
  }

  const root = document.documentElement;
  const styles = window.getComputedStyle(root);
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;

  return {
    theme: root.getAttribute('data-theme') || 'lavender-press',
    paper: read('--paper', '#E8E6EF'),
    paperRaised: read('--paper-raised', '#F4F3F8'),
    ink: read('--ink', '#121116'),
    ink2: read('--ink-2', '#4A4752'),
    ink3: read('--ink-3', '#625F6B'),
    rule: read('--rule', '#B8B4C4'),
    accent: read('--accent', '#5A3BE6'),
    accentSoft: read('--accent-soft', '#E4DFFC'),
    ok: read('--ok', '#1D6E42'),
    warn: read('--warn', '#8F5B06'),
    danger: read('--danger', '#B5321A'),
    neutralData: read('--neutral-data', '#CFCBD9'),
    fontSans: read('--font-sans', 'Inter, system-ui, sans-serif'),
    fontMono: read('--font-mono', 'ui-monospace, Menlo, monospace'),
  };
}

export function useChartThemeTokens(): ChartThemeTokens {
  const [tokens, setTokens] = useState<ChartThemeTokens>(() => readThemeTokens());

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    setTokens(readThemeTokens());

    const observer = new MutationObserver(() => {
      setTokens(readThemeTokens());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'style'],
    });
    return () => observer.disconnect();
  }, []);

  return tokens;
}

export interface EChartCardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  option: EChartsCoreOption | ((tokens: ChartThemeTokens) => EChartsCoreOption | null) | null;
  height?: number;
  emptyMessage?: string;
  footer?: React.ReactNode;
  className?: string;
}

export function EChartCard({
  eyebrow,
  title,
  subtitle,
  headerRight,
  option,
  height = 280,
  emptyMessage = 'No data available for this visualization yet.',
  footer,
  className = '',
}: EChartCardProps) {
  const tokens = useChartThemeTokens();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<EChartsType | null>(null);

  const resolvedOption = useMemo(() => {
    if (!option) return null;
    return typeof option === 'function' ? option(tokens) : option;
  }, [option, tokens]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !resolvedOption) {
      if (chartRef.current) {
        chartRef.current.dispose();
        chartRef.current = null;
      }
      return;
    }

    let instance = chartRef.current;
    if (!instance || instance.isDisposed()) {
      instance = echarts.init(el, undefined, { renderer: 'canvas' });
      chartRef.current = instance;
    }

    const baseOption: EChartsCoreOption = {
      backgroundColor: 'transparent',
      textStyle: {
        fontFamily: tokens.fontSans,
        color: tokens.ink,
      },
      ...resolvedOption,
    };

    instance.setOption(baseOption, { notMerge: true, lazyUpdate: true });
  }, [resolvedOption, tokens]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.resize();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [resolvedOption]);

  useEffect(() => {
    return () => {
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.dispose();
      }
      chartRef.current = null;
    };
  }, []);

  return (
    <div className={`p-5 sdd-surface flex flex-col gap-3 min-w-0 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && (
            <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
              {eyebrow}
            </div>
          )}
          <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
          {subtitle && (
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--ink-2)' }}>
              {subtitle}
            </p>
          )}
        </div>
        {headerRight && <div className="shrink-0 flex items-center gap-1.5">{headerRight}</div>}
      </div>

      {resolvedOption ? (
        <div
          ref={containerRef}
          className="w-full min-w-0"
          style={{ height: `${height}px` }}
          role="img"
          aria-label={title}
        />
      ) : (
        <div
          className="w-full flex items-center justify-center text-center px-4 text-[13px] sdd-rule-all"
          style={{ height: `${Math.min(height, 180)}px`, color: 'var(--ink-3)', backgroundColor: 'var(--paper)' }}
        >
          {emptyMessage}
        </div>
      )}

      {footer && <div className="pt-2 sdd-rule-t">{footer}</div>}
    </div>
  );
}
