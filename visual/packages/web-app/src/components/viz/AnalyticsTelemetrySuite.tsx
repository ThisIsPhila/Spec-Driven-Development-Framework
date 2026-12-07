import React, { useMemo, useState } from 'react';
import type { EChartsCoreOption } from 'echarts/core';
import type { PhaseRecord, ProjectSnapshot } from '@sdd/contracts';
import { EChartCard, type ChartThemeTokens } from './EChartCard';

interface PillarScores {
  definition: number;
  governance: number;
  execution: number;
  verification: number;
}

function derivePhasePillars(phase: PhaseRecord): PillarScores {
  if (phase.metrics?.pillars) {
    return phase.metrics.pillars;
  }

  let definition = 0;
  if ((phase.requirements?.length || 0) > 0) definition += 10;
  if (phase.artifacts?.design?.content) definition += 10;
  if ((phase.tasks?.length || 0) > 0) definition += 5;

  let governance = 0;
  if (/^approved\b/i.test(phase.artifacts?.requirements?.status || '')) governance += 10;
  if (/^approved\b/i.test(phase.artifacts?.design?.status || '')) governance += 10;
  if (/^(?:ready|approved)\b/i.test(phase.artifacts?.tasks?.status || '')) governance += 5;

  const total = phase.taskCounts?.total || 0;
  const completed = phase.taskCounts?.completed || 0;
  const execution = total > 0 ? Math.round((completed / total) * 25) : 0;

  const evidence = phase.artifacts?.evidence || [];
  let verification = 0;
  if (evidence.length > 0) verification += 10;
  const passRate = phase.metrics?.verificationAssurance?.passRate;
  if (evidence.length > 0 && (passRate === 100 || passRate === undefined)) verification += 5;
  const freshness = phase.metrics?.verificationAssurance?.freshness;
  if (freshness === 'FRESH') verification += 10;
  else if (evidence.length > 0) verification += 5;

  return { definition, governance, execution, verification };
}

function formatCompactTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

export function AnalyticsTelemetrySuite({ snapshot }: { snapshot: ProjectSnapshot }) {
  const [hierarchyMode, setHierarchyMode] = useState<'sunburst' | 'treemap'>('sunburst');
  const [radarPhaseId, setRadarPhaseId] = useState<string>(
    snapshot.activePhaseId || snapshot.phases[0]?.id || '',
  );

  const telemetry = snapshot.telemetry;
  const rollups = telemetry?.rollups || {
    totalUsd: 0,
    totalTokens: { input: 0, output: 0, cache_read: 0, cache_write: 0 },
    byModel: [],
    byHarness: [],
  };
  const attribution = telemetry?.attribution || [];

  // 1. Spend Hierarchy Tree: Harness -> Model -> Token Category
  const hierarchyData = useMemo(() => {
    if (!rollups.byModel.length) return [];

    const modelToHarness = new Map<string, string>();
    for (const ev of attribution) {
      if (ev.model && ev.harness && ev.harness !== 'unknown') {
        modelToHarness.set(ev.model, ev.harness);
      }
    }
    const fallbackHarness = rollups.byHarness[0]?.harness || 'local';

    const byHarnessMap = new Map<
      string,
      Array<{
        model: string;
        usd: number;
        input: number;
        output: number;
        cacheRead: number;
        cacheWrite: number;
      }>
    >();

    for (const m of rollups.byModel) {
      const harness = modelToHarness.get(m.model) || m.provider || fallbackHarness;
      const list = byHarnessMap.get(harness) || [];
      list.push({
        model: m.model,
        usd: m.usd,
        input: m.tokens_in,
        output: m.tokens_out,
        cacheRead: m.tokens_cache_read,
        cacheWrite: m.tokens_cache_write,
      });
      byHarnessMap.set(harness, list);
    }

    return Array.from(byHarnessMap.entries()).map(([harness, models]) => ({
      name: harness.toUpperCase(),
      children: models.map((m) => {
        const categories = [
          { name: 'Input', value: m.input, category: 'input', usd: m.usd },
          { name: 'Output', value: m.output, category: 'output', usd: m.usd },
          { name: 'Cache Read', value: m.cacheRead, category: 'cacheRead', usd: m.usd },
          { name: 'Cache Write', value: m.cacheWrite, category: 'cacheWrite', usd: m.usd },
        ].filter((c) => c.value > 0);

        return {
          name: m.model,
          usd: m.usd,
          children: categories.length > 0 ? categories : [{ name: 'Tokens', value: 1, category: 'input', usd: m.usd }],
        };
      }),
    }));
  }, [rollups.byModel, rollups.byHarness, attribution]);

  const spendHierarchyOption = useMemo(() => {
    if (hierarchyData.length === 0) return null;

    return (tokens: ChartThemeTokens): EChartsCoreOption => {
      const palette = [tokens.accent, tokens.ok, tokens.warn, tokens.danger, tokens.ink2];
      const catColor: Record<string, string> = {
        input: tokens.accent,
        output: tokens.danger,
        cacheRead: tokens.ok,
        cacheWrite: tokens.warn,
      };

      const coloredData = hierarchyData.map((h, hIdx) => ({
        name: h.name,
        itemStyle: { color: palette[hIdx % palette.length], borderColor: tokens.paperRaised, borderWidth: 1.5 },
        children: h.children.map((m) => ({
          name: m.name,
          usd: m.usd,
          itemStyle: { color: palette[(hIdx + 1) % palette.length], borderColor: tokens.paperRaised, borderWidth: 1 },
          children: m.children.map((c) => ({
            name: c.name,
            value: c.value,
            usd: c.usd,
            itemStyle: { color: catColor[c.category] || tokens.accent, borderColor: tokens.paperRaised, borderWidth: 1 },
          })),
        })),
      }));

      const tooltip = {
        trigger: 'item',
        backgroundColor: tokens.paperRaised,
        borderColor: tokens.rule,
        borderWidth: 1,
        textStyle: { color: tokens.ink, fontFamily: tokens.fontMono, fontSize: 11 },
        formatter: (params: { name: string; value?: number; treePathInfo?: Array<{ name: string }> }) => {
          const path = (params.treePathInfo || [])
            .map((p) => p.name)
            .filter(Boolean)
            .join(' → ');
          const val = typeof params.value === 'number' ? formatCompactTokens(params.value) : '—';
          return `<div style="font-weight:600;margin-bottom:2px">${path || params.name}</div><div>Tokens: ${val}</div>`;
        },
      };

      if (hierarchyMode === 'treemap') {
        return {
          tooltip,
          series: [
            {
              type: 'treemap',
              roam: false,
              nodeClick: 'zoomToNode',
              breadcrumb: {
                show: true,
                bottom: 2,
                itemStyle: { color: tokens.paper, borderColor: tokens.rule, textStyle: { color: tokens.ink, fontSize: 10 } },
              },
              label: {
                show: true,
                color: '#FFFFFF',
                fontFamily: tokens.fontMono,
                fontSize: 10,
                formatter: '{b}',
              },
              upperLabel: {
                show: true,
                height: 20,
                color: tokens.ink,
                backgroundColor: tokens.paper,
                fontFamily: tokens.fontMono,
                fontSize: 10,
              },
              levels: [
                { itemStyle: { borderColor: tokens.paperRaised, borderWidth: 2, gapWidth: 2 } },
                { itemStyle: { borderColor: tokens.paperRaised, borderWidth: 1.5, gapWidth: 1 } },
                { itemStyle: { borderColor: tokens.paperRaised, borderWidth: 1, gapWidth: 1 } },
              ],
              data: coloredData,
            },
          ],
        };
      }

      return {
        tooltip,
        series: [
          {
            type: 'sunburst',
            radius: ['16%', '92%'],
            sort: undefined,
            emphasis: { focus: 'ancestor' },
            label: {
              color: tokens.ink,
              fontFamily: tokens.fontMono,
              fontSize: 10,
              minAngle: 14,
            },
            levels: [
              {},
              {
                r0: '16%',
                r: '42%',
                label: { rotate: 'tangential', color: '#FFFFFF', fontWeight: 600 },
              },
              {
                r0: '42%',
                r: '72%',
                label: { align: 'right', color: '#FFFFFF' },
              },
              {
                r0: '72%',
                r: '92%',
                label: { position: 'outside', padding: 3, color: tokens.ink2, fontSize: 9 },
              },
            ],
            data: coloredData,
          },
        ],
      };
    };
  }, [hierarchyData, hierarchyMode]);

  // 2. Efficiency Frontier Bubble Scatter (X = Duration, Y = USD Cost, Size = Tokens, Color = Model)
  const scatterModel = useMemo(() => {
    const taskDurations = telemetry?.derived?.taskDurations || [];
    const byModelMap = new Map(rollups.byModel.map((m) => [m.model, m]));

    if (taskDurations.length > 0) {
      const grouped = new Map<
        string,
        Array<{ task: string; phase: string; agent: string; minutes: number; usd: number; tokens: number }>
      >();
      for (const td of taskDurations) {
        const mRollup = byModelMap.get(td.model);
        const modelTotalTokens = mRollup
          ? mRollup.tokens_in + mRollup.tokens_out + mRollup.tokens_cache_read + mRollup.tokens_cache_write
          : 0;
        const estTokens = td.tokens ?? Math.round(modelTotalTokens / Math.max(1, taskDurations.length));
        const minutes = Number((td.durationMs / 60000).toFixed(2));
        const list = grouped.get(td.model) || [];
        list.push({
          task: td.task,
          phase: td.phase,
          agent: td.agent,
          minutes,
          usd: Number(td.usd.toFixed(4)),
          tokens: estTokens || 1000,
        });
        grouped.set(td.model, list);
      }
      return { mode: 'tasks' as const, grouped };
    }

    if (rollups.byModel.length > 0) {
      const grouped = new Map<
        string,
        Array<{ task: string; phase: string; agent: string; minutes: number; usd: number; tokens: number }>
      >();
      for (const m of rollups.byModel) {
        const totalTok = m.tokens_in + m.tokens_out + m.tokens_cache_read + m.tokens_cache_write;
        // Estimated session duration proxy when paired task_doing->task_done timestamps are absent
        const estMinutes = Number(Math.max(0.5, (m.calls || 1) * 1.4).toFixed(1));
        grouped.set(m.model, [
          {
            task: `${m.calls} calls`,
            phase: m.provider,
            agent: m.provenance,
            minutes: estMinutes,
            usd: Number(m.usd.toFixed(4)),
            tokens: totalTok || 1000,
          },
        ]);
      }
      return { mode: 'models' as const, grouped };
    }

    return null;
  }, [telemetry?.derived?.taskDurations, rollups.byModel]);

  const scatterOption = useMemo(() => {
    if (!scatterModel || scatterModel.grouped.size === 0) return null;

    return (tokens: ChartThemeTokens): EChartsCoreOption => {
      const palette = [tokens.accent, tokens.ok, tokens.warn, tokens.danger, '#7C65F6', '#2AA198'];
      const entries = Array.from(scatterModel.grouped.entries());
      const maxTokens = Math.max(
        1,
        ...entries.flatMap(([, pts]) => pts.map((p) => p.tokens)),
      );

      return {
        tooltip: {
          trigger: 'item',
          backgroundColor: tokens.paperRaised,
          borderColor: tokens.rule,
          borderWidth: 1,
          textStyle: { color: tokens.ink, fontFamily: tokens.fontMono, fontSize: 11 },
          formatter: (params: {
            seriesName: string;
            data: [number, number, number, string, string, string];
          }) => {
            const [mins, usd, tok, task, phase, agent] = params.data;
            return [
              `<div style="font-weight:600;margin-bottom:2px">${task} · ${params.seriesName}</div>`,
              `<div>Duration: ${mins} min</div>`,
              `<div>Cost: $${usd.toFixed(4)}</div>`,
              `<div>Tokens: ${formatCompactTokens(tok)}</div>`,
              `<div style="opacity:0.75">${phase} (${agent})</div>`,
            ].join('');
          },
        },
        legend: {
          bottom: 0,
          textStyle: { color: tokens.ink2, fontFamily: tokens.fontMono, fontSize: 10 },
          itemWidth: 10,
          itemHeight: 10,
        },
        grid: { left: 54, right: 20, top: 18, bottom: 52 },
        xAxis: {
          name: scatterModel.mode === 'tasks' ? 'Duration (min)' : 'Est. Session (min)',
          nameLocation: 'middle',
          nameGap: 24,
          nameTextStyle: { color: tokens.ink3, fontFamily: tokens.fontMono, fontSize: 10 },
          axisLine: { lineStyle: { color: tokens.rule } },
          axisLabel: { color: tokens.ink2, fontFamily: tokens.fontMono, fontSize: 10 },
          splitLine: { lineStyle: { color: tokens.rule, type: 'dashed', opacity: 0.45 } },
        },
        yAxis: {
          name: 'Cost (USD)',
          nameTextStyle: { color: tokens.ink3, fontFamily: tokens.fontMono, fontSize: 10 },
          axisLine: { lineStyle: { color: tokens.rule } },
          axisLabel: {
            color: tokens.ink2,
            fontFamily: tokens.fontMono,
            fontSize: 10,
            formatter: (v: number) => `$${v}`,
          },
          splitLine: { lineStyle: { color: tokens.rule, type: 'dashed', opacity: 0.45 } },
        },
        series: entries.map(([model, pts], idx) => ({
          name: model,
          type: 'scatter',
          data: pts.map((p) => [p.minutes, p.usd, p.tokens, p.task, p.phase, p.agent]),
          symbolSize: (val: number[]) => {
            const ratio = Math.sqrt((val[2] || 1) / maxTokens);
            return Math.max(12, Math.min(40, Math.round(12 + ratio * 28)));
          },
          itemStyle: {
            color: palette[idx % palette.length],
            opacity: 0.82,
            borderColor: tokens.paperRaised,
            borderWidth: 1.5,
          },
        })),
      };
    };
  }, [scatterModel]);

  // 3. Cache Hit-Rate Radial Gauge
  const cacheStats = useMemo(() => {
    const tt = rollups.totalTokens;
    const denom = tt.input + tt.cache_read + tt.cache_write;
    const computedPct = denom > 0 ? Number(((tt.cache_read / denom) * 100).toFixed(1)) : 0;
    const pct =
      typeof telemetry?.derived?.cacheHitRatePct === 'number' && denom > 0
        ? telemetry.derived.cacheHitRatePct
        : computedPct;
    return { pct, denom, cacheRead: tt.cache_read, input: tt.input, cacheWrite: tt.cache_write };
  }, [rollups.totalTokens, telemetry?.derived?.cacheHitRatePct]);

  const cacheGaugeOption = useMemo(() => {
    return (tokens: ChartThemeTokens): EChartsCoreOption => {
      const valueColor =
        cacheStats.pct >= 60 ? tokens.ok : cacheStats.pct >= 25 ? tokens.warn : tokens.danger;

      return {
        series: [
          {
            type: 'gauge',
            startAngle: 205,
            endAngle: -25,
            min: 0,
            max: 100,
            center: ['50%', '62%'],
            radius: '92%',
            progress: {
              show: true,
              width: 14,
              itemStyle: { color: valueColor },
            },
            axisLine: {
              lineStyle: {
                width: 14,
                color: [[1, tokens.neutralData]],
              },
            },
            pointer: {
              show: true,
              length: '56%',
              width: 4,
              itemStyle: { color: tokens.ink },
            },
            anchor: {
              show: true,
              size: 10,
              itemStyle: { color: tokens.paperRaised, borderColor: tokens.ink, borderWidth: 2 },
            },
            axisTick: {
              distance: -20,
              length: 4,
              lineStyle: { color: tokens.rule, width: 1 },
            },
            splitLine: {
              distance: -24,
              length: 8,
              lineStyle: { color: tokens.ink3, width: 1.5 },
            },
            axisLabel: {
              distance: -36,
              color: tokens.ink3,
              fontFamily: tokens.fontMono,
              fontSize: 9,
              formatter: (v: number) => (v === 0 || v === 50 || v === 100 ? `${v}%` : ''),
            },
            title: {
              offsetCenter: [0, '26%'],
              color: tokens.ink3,
              fontFamily: tokens.fontMono,
              fontSize: 10,
            },
            detail: {
              valueAnimation: true,
              offsetCenter: [0, '52%'],
              fontSize: 24,
              fontWeight: 700,
              fontFamily: tokens.fontMono,
              color: valueColor,
              formatter: (v: number) => `${v.toFixed(1)}%`,
            },
            data: [{ value: cacheStats.pct, name: 'PROMPT CACHE HIT' }],
          },
        ],
      };
    };
  }, [cacheStats.pct]);

  // 4. Quality Pillars 4-Axis Radar (Active Phase vs Project Average)
  const selectedRadarPhase = useMemo(() => {
    return (
      snapshot.phases.find((p) => p.id === radarPhaseId) ||
      snapshot.phases.find((p) => p.id === snapshot.activePhaseId) ||
      snapshot.phases[0] ||
      null
    );
  }, [snapshot.phases, snapshot.activePhaseId, radarPhaseId]);

  const radarSummary = useMemo(() => {
    if (snapshot.phases.length === 0 || !selectedRadarPhase) return null;
    const allPillars = snapshot.phases.map(derivePhasePillars);
    const count = allPillars.length;
    const avg: PillarScores = {
      definition: Number((allPillars.reduce((s, p) => s + p.definition, 0) / count).toFixed(1)),
      governance: Number((allPillars.reduce((s, p) => s + p.governance, 0) / count).toFixed(1)),
      execution: Number((allPillars.reduce((s, p) => s + p.execution, 0) / count).toFixed(1)),
      verification: Number((allPillars.reduce((s, p) => s + p.verification, 0) / count).toFixed(1)),
    };
    const active = derivePhasePillars(selectedRadarPhase);
    return { active, avg, phaseName: selectedRadarPhase.name };
  }, [snapshot.phases, selectedRadarPhase]);

  const radarOption = useMemo(() => {
    if (!radarSummary) return null;

    return (tokens: ChartThemeTokens): EChartsCoreOption => ({
      tooltip: {
        trigger: 'item',
        backgroundColor: tokens.paperRaised,
        borderColor: tokens.rule,
        borderWidth: 1,
        textStyle: { color: tokens.ink, fontFamily: tokens.fontMono, fontSize: 11 },
      },
      legend: {
        bottom: 0,
        textStyle: { color: tokens.ink2, fontFamily: tokens.fontMono, fontSize: 10 },
        itemWidth: 12,
        itemHeight: 8,
      },
      radar: {
        radius: '62%',
        center: ['50%', '46%'],
        indicator: [
          { name: 'Definition (/25)', max: 25 },
          { name: 'Governance (/25)', max: 25 },
          { name: 'Execution (/25)', max: 25 },
          { name: 'Verification (/25)', max: 25 },
        ],
        axisName: {
          color: tokens.ink2,
          fontFamily: tokens.fontMono,
          fontSize: 10,
        },
        splitLine: { lineStyle: { color: tokens.rule, opacity: 0.7 } },
        splitArea: { areaStyle: { color: [tokens.paperRaised, tokens.paper] } },
        axisLine: { lineStyle: { color: tokens.rule } },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [
                radarSummary.active.definition,
                radarSummary.active.governance,
                radarSummary.active.execution,
                radarSummary.active.verification,
              ],
              name: radarSummary.phaseName.slice(0, 26),
              lineStyle: { color: tokens.accent, width: 2 },
              itemStyle: { color: tokens.accent },
              areaStyle: { color: tokens.accent, opacity: 0.2 },
            },
            {
              value: [
                radarSummary.avg.definition,
                radarSummary.avg.governance,
                radarSummary.avg.execution,
                radarSummary.avg.verification,
              ],
              name: 'Project Average',
              lineStyle: { color: tokens.ink2, width: 1.5, type: 'dashed' },
              itemStyle: { color: tokens.ink2 },
              areaStyle: { color: tokens.ink2, opacity: 0.08 },
            },
          ],
        },
      ],
    });
  }, [radarSummary]);

  return (
    <section className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 1. Spend Hierarchy Sunburst / Treemap */}
        <EChartCard
          className="lg:col-span-7"
          eyebrow="FIG. 04 · Spend Hierarchy"
          title="Harness → Model → Token Composition"
          subtitle="Click any slice to drill down across harness adapters, models, and prompt/cache classes."
          height={300}
          option={spendHierarchyOption}
          emptyMessage="No model token rollups recorded yet. Run metrics report to inspect spend hierarchy."
          headerRight={
            <div className="inline-flex sdd-rule-all" role="group" aria-label="Hierarchy chart mode">
              {(['sunburst', 'treemap'] as const).map((mode) => {
                const active = hierarchyMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setHierarchyMode(mode)}
                    className="px-2.5 py-1 font-mono-sdd text-[10px] uppercase cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--paper)' : 'var(--ink-2)',
                    }}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          }
        />

        {/* 3. Cache Hit-Rate Radial Gauge */}
        <EChartCard
          className="lg:col-span-5"
          eyebrow="FIG. 05 · Context Efficiency"
          title="Prompt Cache Hit Rate"
          subtitle="Ratio of cached prompt reads over total prompt input + cache volume."
          height={300}
          option={cacheGaugeOption}
          footer={
            <div className="grid grid-cols-3 gap-2 font-mono-sdd text-[11px]">
              <div>
                <div style={{ color: 'var(--ink-3)' }}>CACHE READ</div>
                <div className="font-semibold">{formatCompactTokens(cacheStats.cacheRead)}</div>
              </div>
              <div>
                <div style={{ color: 'var(--ink-3)' }}>FRESH INPUT</div>
                <div className="font-semibold">{formatCompactTokens(cacheStats.input)}</div>
              </div>
              <div>
                <div style={{ color: 'var(--ink-3)' }}>CACHE WRITE</div>
                <div className="font-semibold">{formatCompactTokens(cacheStats.cacheWrite)}</div>
              </div>
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 2. Efficiency Frontier Bubble Scatter */}
        <EChartCard
          className="lg:col-span-7"
          eyebrow="FIG. 06 · Efficiency Frontier"
          title="Duration vs. USD Cost Frontier"
          subtitle={
            scatterModel?.mode === 'tasks'
              ? 'Paired task_doing → task_done durations plotted against USD spend (bubble size = tokens).'
              : 'Model call rollup cost frontier (pair task_doing → task_done events for per-task timing).'
          }
          height={290}
          option={scatterOption}
          emptyMessage="No timed task transitions or model usage rollups available yet."
        />

        {/* 4. Quality Pillars 4-Axis Radar */}
        <EChartCard
          className="lg:col-span-5"
          eyebrow="FIG. 07 · Quality Pillars"
          title="Active Phase vs. Project Average"
          subtitle="Four SDD readiness axes scored out of 25 points each."
          height={290}
          option={radarOption}
          emptyMessage="Add at least one phase under .sdd/specs/ to compute quality pillars."
          headerRight={
            snapshot.phases.length > 1 ? (
              <select
                aria-label="Select phase for quality radar"
                value={selectedRadarPhase?.id || ''}
                onChange={(e) => setRadarPhaseId(e.target.value)}
                className="font-mono-sdd text-[11px] px-2 py-1 sdd-rule-all max-w-[165px] truncate cursor-pointer"
                style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
              >
                {snapshot.phases.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id}
                  </option>
                ))}
              </select>
            ) : null
          }
        />
      </div>
    </section>
  );
}
