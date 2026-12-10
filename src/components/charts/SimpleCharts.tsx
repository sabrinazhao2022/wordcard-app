import { formatShortDate } from '../../lib/utils'

interface Datum {
  label: string
  value: number
}

export function BarChart({ data, color = '#A7B69A', height = 130 }: { data: Datum[]; color?: string; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div>
      <div className="flex items-end gap-1" style={{ height }}>
        {data.map((datum) => (
          <div
            key={datum.label}
            title={`${datum.label}: ${datum.value}`}
            className="group relative flex h-full flex-1 items-end"
          >
            <div
              className="w-full min-h-[2px] rounded-t-[2px] opacity-70 transition-all duration-300 group-hover:opacity-100"
              style={{ height: `${(datum.value / max) * 100}%`, backgroundColor: color }}
            />
            <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded bg-paper-ink px-1.5 py-0.5 text-[10px] text-paper-card group-hover:block">
              {datum.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1 text-[9px] text-paper-muted">
        {data.map((datum, index) => (
          <span key={datum.label} className="flex-1 text-center">
            {index % 3 === 0 || index === data.length - 1 ? formatShortDate(datum.label) : ''}
          </span>
        ))}
      </div>
    </div>
  )
}

export interface DonutSegment {
  label: string
  value: number
  color: string
}

export function DonutChart({ segments, centerLabel }: { segments: DonutSegment[]; centerLabel?: string }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const radius = 52
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
      <svg viewBox="0 0 140 140" className="h-[140px] w-[140px] shrink-0">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#DDD5C8" strokeWidth="14" />
        {segments.map((segment) => {
          const length = total === 0 ? 0 : (segment.value / total) * circumference
          const dashOffset = offset
          offset += length
          if (length === 0) return null
          return (
            <circle
              key={segment.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="14"
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={-dashOffset}
              transform="rotate(-90 70 70)"
            />
          )
        })}
        <text x="70" y="68" textAnchor="middle" className="font-word text-[26px] font-semibold" fill="#29271F">
          {total === 0 ? 0 : Math.round(((segments.find((s) => s.label === 'Mastered')?.value ?? 0) / total) * 100)}%
        </text>
        <text x="70" y="84" textAnchor="middle" className="text-[9px]" fill="#A99C87">
          {centerLabel ?? 'mastered'}
        </text>
      </svg>
      <div className="space-y-2">
        {segments.map((segment) => (
          <div key={segment.label} className="flex items-center gap-2 text-xs text-[#6B6456]">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: segment.color }} />
            <span className="min-w-[62px]">{segment.label}</span>
            <span className="font-word text-base text-paper-ink">{segment.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
