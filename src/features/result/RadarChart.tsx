import { createEffect, onCleanup } from 'solid-js';
import type { Dimension, DimensionKey } from '../../types/abti';

type EChartsCore = typeof import('echarts/core');
type EChartsInstance = import('echarts/core').ECharts;

let echartsLoader: Promise<EChartsCore> | undefined;

async function loadEcharts() {
  echartsLoader ??= Promise.all([
    import('echarts/core'),
    import('echarts/charts'),
    import('echarts/components'),
    import('echarts/renderers'),
  ]).then(([core, charts, components, renderers]) => {
    core.use([
      charts.RadarChart,
      components.TooltipComponent,
      components.LegendComponent,
      components.GridComponent,
      renderers.CanvasRenderer,
    ]);
    return core;
  });
  return echartsLoader;
}

export function createEncouragedScores(
  scores: Record<DimensionKey, number>,
  dimensions: Dimension[],
  floor = 3.6,
) {
  return dimensions.map((dimension) => {
    const raw = scores[dimension.id] ?? floor;
    return Number(Math.max(floor, Math.min(10, raw)).toFixed(1));
  });
}

export function RadarChart(props: {
  scores: Record<DimensionKey, number>;
  dimensions: Dimension[];
  limit?: number;
}) {
  let host!: HTMLDivElement;
  let chart: EChartsInstance | undefined;
  let disposed = false;

  const selectedDimensions = () => props.dimensions.slice(0, props.limit ?? props.dimensions.length);

  createEffect(() => {
    if (!host) {
      return;
    }

    const dimensions = selectedDimensions();
    const values = createEncouragedScores(props.scores, dimensions);

    void loadEcharts().then((echarts) => {
      if (disposed || !host) {
        return;
      }
      chart ??= echarts.init(host, 'dark', { renderer: 'canvas' });
      chart.setOption({
        backgroundColor: 'transparent',
        color: ['#b6ff3b'],
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(10, 12, 18, 0.94)',
          borderColor: 'rgba(182, 255, 59, 0.35)',
          textStyle: { color: '#f5f7fb' },
        },
        radar: {
          center: ['50%', '52%'],
          radius: '66%',
          splitNumber: 5,
          indicator: dimensions.map((dimension) => ({
            name: dimension.name,
            max: 10,
          })),
          axisName: {
            color: '#d8c9ff',
            fontSize: 12,
          },
          splitArea: {
            areaStyle: {
              color: ['rgba(138, 99, 246, 0.05)', 'rgba(138, 99, 246, 0.1)'],
            },
          },
          splitLine: {
            lineStyle: { color: 'rgba(255, 255, 255, 0.16)' },
          },
          axisLine: {
            lineStyle: { color: 'rgba(255, 255, 255, 0.18)' },
          },
        },
        series: [
          {
            type: 'radar',
            name: 'ABTI 能力谱',
            symbol: 'circle',
            symbolSize: 5,
            data: [
              {
                value: values,
                name: '能力分',
                areaStyle: { color: 'rgba(138, 99, 246, 0.46)' },
                lineStyle: { color: '#b6ff3b', width: 2 },
                itemStyle: { color: '#b6ff3b' },
              },
            ],
          },
        ],
      });
    });
  });

  const resize = () => chart?.resize();

  createEffect(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', resize);
    }
  });

  onCleanup(() => {
    disposed = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', resize);
    }
    chart?.dispose();
  });

  return (
    <div ref={host} class="radar-card interactive-radar" aria-label="能力雷达图">
      <div class="radar-loading">能力雷达加载中</div>
    </div>
  );
}
