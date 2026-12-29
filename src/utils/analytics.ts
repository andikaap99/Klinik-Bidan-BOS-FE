export function positiveMax(values: number[]): number {
  const finite = values.filter((value) => Number.isFinite(value))
  const max = finite.length > 0 ? Math.max(...finite) : 0
  return max > 0 ? max : 1
}

export function scalePercent(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0 || value <= 0) return 0
  return Math.min(100, (value / max) * 100)
}

export function poissonCurvePoints(
  pmf: Array<{ k: number; probability: number }>,
  width = 300,
  height = 100,
): string {
  if (pmf.length === 0) return ''
  const maxProbability = positiveMax(pmf.map((point) => point.probability))
  const padding = 4
  const plotHeight = Math.max(height - padding * 2, 0)
  const minK = pmf[0]?.k ?? 0
  const maxK = pmf[pmf.length - 1]?.k ?? minK
  const kSpan = maxK - minK
  return pmf
    .map((point, index) => {
      const x =
        kSpan > 0
          ? ((point.k - minK) / kSpan) * width
          : pmf.length > 1
            ? (index / (pmf.length - 1)) * width
            : width / 2
      const probability = Number.isFinite(point.probability) ? Math.max(0, point.probability) : 0
      const y = padding + (1 - probability / maxProbability) * plotHeight
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')
}

export interface MonthlyChartMonth {
  month: number
  visits: number
  normal_min: number
  normal_max: number
}

export interface MonthlyChartGeometry {
  max: number
  linePoints: string
  bandPoints: string
  gridLines: Array<{ value: number; y: number }>
  points: Array<{ month: number; x: number; y: number }>
}

function safeValue(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

export function buildMonthlyChart(
  months: MonthlyChartMonth[],
  width: number,
  height: number,
  padding: { top: number; right: number; bottom: number; left: number },
): MonthlyChartGeometry {
  const sorted = [...months].sort((a, b) => a.month - b.month)
  const safeMonths = sorted.map((month) => ({
    month: Math.min(12, Math.max(1, month.month)),
    visits: safeValue(month.visits),
    normalMin: Math.min(safeValue(month.normal_min), safeValue(month.normal_max)),
    normalMax: Math.max(safeValue(month.normal_min), safeValue(month.normal_max)),
  }))
  const max = positiveMax(
    safeMonths.flatMap((month) => [month.visits, month.normalMin, month.normalMax]),
  )
  const plotWidth = Math.max(width - padding.left - padding.right, 0)
  const plotHeight = Math.max(height - padding.top - padding.bottom, 0)
  const xOf = (month: number) => padding.left + ((month - 1) / 11) * plotWidth
  const yOf = (value: number) => padding.top + (1 - value / max) * plotHeight

  const points = safeMonths.map((month) => ({
    month: month.month,
    x: xOf(month.month),
    y: yOf(month.visits),
  }))
  const linePoints = points.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ')
  const upper = safeMonths.map(
    (month) => `${xOf(month.month).toFixed(2)},${yOf(month.normalMax).toFixed(2)}`,
  )
  const lower = [...safeMonths]
    .reverse()
    .map((month) => `${xOf(month.month).toFixed(2)},${yOf(month.normalMin).toFixed(2)}`)
  const bandPoints = [...upper, ...lower].join(' ')
  const gridLines = [0, 0.5, 1].map((fraction) => ({
    value: max * fraction,
    y: yOf(max * fraction),
  }))

  return { max, linePoints, bandPoints, gridLines, points }
}
