import type { ReactNode } from 'react'
import { BarChart, DonutChart } from '../components/charts/SimpleCharts'
import { useDatabase } from '../hooks/useDatabase'
import { getDueCards, getStatistics } from '../services/selectors'

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="paper-grain rounded-md border border-paper-line bg-paper-card p-5 shadow-card">
      <h2 className="font-serif text-base font-semibold text-paper-ink">{title}</h2>
      {subtitle && <p className="mt-1 text-[11px] text-paper-muted">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

const statusColors = {
  active: '#A99C87',
  review: '#9CB5C6',
  mastered: '#A7B69A',
}

export function StatisticsPage() {
  const db = useDatabase()
  const stats = getStatistics(db)
  const dueToday = getDueCards(db).length
  const metrics = [
    { label: 'Total Words', value: stats.totalWords, note: '词库总量' },
    { label: 'Active Words', value: stats.activeWords, note: 'Desk 待处理' },
    { label: 'Review Words', value: stats.reviewWords, note: '等待复习' },
    { label: 'Due Today', value: dueToday, note: '今日到期（SRS 计划）' },
    { label: 'Mastered Words', value: stats.masteredWords, note: '已掌握' },
  ]

  return (
    <div>
      <div className="mb-6 border-b border-paper-line pb-5 sm:mb-8">
        <div className="eyebrow">Insights</div>
        <h1 className="section-title mt-1.5">Statistics</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper-muted">
          所有数字均来自本地数据库实时计算，不使用预设数据。
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((metric) => (
          <div key={metric.label} className="paper-grain rounded-md border border-paper-line bg-paper-card p-4 shadow-card sm:p-5">
            <div className="eyebrow">{metric.label}</div>
            <div className="mt-3 font-word text-[34px] leading-none text-paper-ink sm:text-[40px]">{metric.value}</div>
            <div className="mt-2 text-[11px] text-paper-muted">{metric.note}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title="Daily Added" subtitle="最近 14 天新增单词">
          <BarChart
            data={stats.dailyAdded.map((item) => ({ label: item.date, value: item.count }))}
            color="#A99C87"
          />
        </Panel>
        <Panel title="Daily Reviewed" subtitle="最近 14 天复习记录">
          <BarChart
            data={stats.dailyReviewed.map((item) => ({ label: item.date, value: item.count }))}
            color="#9CB5C6"
          />
        </Panel>
        <Panel title="Mastered Ratio" subtitle="掌握比例">
          <DonutChart
            segments={[
              {
                label: 'Mastered',
                value: stats.masteredWords,
                color: statusColors.mastered,
              },
              { label: 'Review', value: stats.reviewWords, color: statusColors.review },
              { label: 'Active', value: stats.activeWords, color: statusColors.active },
            ]}
          />
        </Panel>
        <Panel title="Status Distribution" subtitle="卡片状态分布">
          <div className="space-y-5">
            {stats.statusDistribution.map((item) => {
              const total = Math.max(1, stats.activeWords + stats.reviewWords + stats.masteredWords)
              const percent = Math.round((item.count / total) * 100)
              const labels = { active: 'Active', review: 'Review', mastered: 'Mastered' }
              return (
                <div key={item.status}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#6B6456]">{labels[item.status]}</span>
                    <span className="font-word text-base text-paper-ink">
                      {item.count} <span className="text-[11px] text-paper-muted">({percent}%)</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EAE3D6]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%`, backgroundColor: statusColors[item.status] }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-7 border-t border-paper-line pt-4 text-[11px] leading-relaxed text-paper-muted">
            学习不是不断增加背诵任务，而是逐渐减少尚未掌握的单词。
          </div>
        </Panel>
      </div>
    </div>
  )
}
