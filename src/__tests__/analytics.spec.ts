import { describe, expect, it } from 'vitest'
import {
  buildMonthlyChart,
  poissonCurvePoints,
  positiveMax,
  scalePercent,
} from '@/utils/analytics'

describe('analytics chart helpers', () => {
  it('keeps zero/tiny data proportional without dividing by zero', () => {
    expect(positiveMax([0, 0])).toBe(1)
    expect(positiveMax([])).toBe(1)
    expect(positiveMax([0, 4, 2])).toBe(4)
    expect(scalePercent(0, 0)).toBe(0)
    expect(scalePercent(2, 4)).toBe(50)
    expect(scalePercent(10, 4)).toBe(100)
    expect(scalePercent(-1, 4)).toBe(0)
  })

  it('builds a Poisson curve even when all probabilities are zero', () => {
    expect(poissonCurvePoints([])).toBe('')
    expect(
      poissonCurvePoints([
        { k: 0, probability: 0 },
        { k: 1, probability: 0 },
      ]),
    ).toBe('0.00,96.00 300.00,96.00')
    expect(
      poissonCurvePoints([
        { k: 0, probability: 0.5 },
        { k: 1, probability: 0 },
      ]),
    ).toBe('0.00,4.00 300.00,96.00')
  })

  it('builds a monthly line/band chart with proportional zero-safe scale', () => {
    const padding = { top: 12, right: 12, bottom: 24, left: 30 }
    const empty = buildMonthlyChart([], 360, 150, padding)
    expect(empty.max).toBe(1)
    expect(empty.linePoints).toBe('')
    expect(empty.bandPoints).toBe('')
    expect(empty.gridLines.map((line) => line.value)).toEqual([0, 0.5, 1])

    const zeroData = buildMonthlyChart(
      [
        { month: 1, visits: 0, normal_min: 0, normal_max: 0 },
        { month: 2, visits: 0, normal_min: 0, normal_max: 0 },
      ],
      360,
      150,
      padding,
    )
    expect(zeroData.max).toBe(1)
    expect(zeroData.linePoints).toBe('30.00,126.00 58.91,126.00')
    expect(zeroData.points).toHaveLength(2)

    const chart = buildMonthlyChart(
      [
        { month: 2, visits: 5, normal_min: 2, normal_max: 4 },
        { month: 1, visits: 0, normal_min: 1, normal_max: 3 },
      ],
      360,
      150,
      padding,
    )
    expect(chart.max).toBe(5)
    expect(chart.points.map((point) => point.month)).toEqual([1, 2])
    expect(chart.linePoints).toContain('30.00,126.00')
    expect(chart.bandPoints.split(' ')).toHaveLength(4)
  })
})
