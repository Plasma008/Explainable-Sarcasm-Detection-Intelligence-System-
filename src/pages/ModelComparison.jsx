import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart2, Award, ChevronUp, ChevronDown } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer
} from 'recharts'
import metricsData from '../data/metrics.json'

const METRIC_KEYS = ['accuracy', 'precision', 'recall', 'f1']
const METRIC_LABELS = { accuracy: 'Accuracy', precision: 'Precision', recall: 'Recall', f1: 'F1 Score' }

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="card px-4 py-3 text-xs">
        <p className="font-bold text-slate-700 mb-2">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }}></span>
            <span className="text-slate-500">{p.name}:</span>
            <span className="font-semibold text-slate-700">{(p.value * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

function ModelCard({ model, rank, isTop }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.07 }}
      className={`card p-6 relative overflow-hidden ${isTop ? 'ring-2 ring-blue-200' : ''}`}
    >
      {isTop && (
        <div className="absolute top-3 right-3">
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-200">
            <Award size={10} /> Best
          </span>
        </div>
      )}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm"
          style={{ background: model.color }}>
          #{rank}
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">{model.name}</p>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ background: `${model.color}18`, color: model.color }}>
            {model.type}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {METRIC_KEYS.map(k => (
          <div key={k} className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-400 capitalize">{METRIC_LABELS[k]}</p>
            <p className="text-lg font-black" style={{ color: model.color }}>
              {(model[k] * 100).toFixed(1)}%
            </p>
            <div className="h-1 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${model[k] * 100}%` }}
                transition={{ delay: rank * 0.07 + 0.3, duration: 0.7 }}
                className="h-full rounded-full"
                style={{ background: model.color }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400">
        <span>⏱ {model.trainingTime}</span>
        <span>📦 {model.parameters} params</span>
        <span>AUC: {(model.auc * 100).toFixed(1)}%</span>
      </div>
    </motion.div>
  )
}

export default function ModelComparison() {
  const [sortKey, setSortKey] = useState('f1')
  const [sortDir, setSortDir] = useState('desc')
  const [activeChart, setActiveChart] = useState('bar')

  const sorted = [...metricsData.models].sort((a, b) =>
    sortDir === 'desc' ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]
  )

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortKey(key); setSortDir('desc') }
  }

  // Bar chart data
  const barData = metricsData.models.map(m => ({
    name: m.shortName,
    Accuracy: m.accuracy,
    Precision: m.precision,
    Recall: m.recall,
    'F1 Score': m.f1,
  }))

  // Radar data
  const radarData = METRIC_KEYS.map(k => {
    const entry = { metric: METRIC_LABELS[k] }
    metricsData.models.forEach(m => { entry[m.shortName] = m[k] })
    return entry
  })
  radarData.push({ metric: 'AUC', ...Object.fromEntries(metricsData.models.map(m => [m.shortName, m.auc])) })

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
            <BarChart2 size={18} className="text-purple-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">Model Comparison</h1>
        </div>
        <p className="text-slate-400 text-sm mb-8 ml-12">Benchmarking 5 models across Accuracy, Precision, Recall & F1</p>

        {/* Chart toggle */}
        <div className="flex items-center gap-2 mb-6">
          {['bar', 'radar'].map(t => (
            <button key={t} onClick={() => setActiveChart(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize
                ${activeChart === t ? 'btn-primary' : 'btn-secondary'}`}>
              {t === 'bar' ? '📊 Bar Chart' : '🕸 Radar Chart'}
            </button>
          ))}
        </div>

        {/* Charts */}
        <div className="card p-6 mb-8">
          {activeChart === 'bar' ? (
            <>
              <h2 className="text-base font-bold text-slate-700 mb-5">Performance Metrics — All Models</h2>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={barData} barCategoryGap="25%" barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <YAxis domain={[0.8, 1]} tickFormatter={v => `${(v*100).toFixed(0)}%`}
                    tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
                  <Bar dataKey="Accuracy" fill="#3B82F6" radius={[4,4,0,0]} />
                  <Bar dataKey="Precision" fill="#8B5CF6" radius={[4,4,0,0]} />
                  <Bar dataKey="Recall" fill="#10B981" radius={[4,4,0,0]} />
                  <Bar dataKey="F1 Score" fill="#F59E0B" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </>
          ) : (
            <>
              <h2 className="text-base font-bold text-slate-700 mb-5">Radar Chart — Multi-Metric Model Profile</h2>
              <ResponsiveContainer width="100%" height={360}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#F1F5F9" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#64748B' }} />
                  {metricsData.models.map(m => (
                    <Radar key={m.id} name={m.shortName} dataKey={m.shortName}
                      stroke={m.color} fill={m.color} fillOpacity={0.08} strokeWidth={2} />
                  ))}
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => `${(v*100).toFixed(1)}%`} />
                </RadarChart>
              </ResponsiveContainer>
            </>
          )}
        </div>

        {/* Leaderboard table */}
        <div className="card overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-700">🏆 Model Leaderboard</h2>
            <p className="text-xs text-slate-400">Click column headers to sort</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400">Rank</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">Model</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400">Type</th>
                  {METRIC_KEYS.map(k => (
                    <th key={k} onClick={() => handleSort(k)}
                      className="px-4 py-3 text-right text-xs font-semibold text-slate-400 cursor-pointer hover:text-blue-600 select-none">
                      <span className="flex items-center justify-end gap-1">
                        {METRIC_LABELS[k]}
                        {sortKey === k
                          ? sortDir === 'desc' ? <ChevronDown size={12} /> : <ChevronUp size={12} />
                          : null}
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400">AUC</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400">Params</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((m, i) => (
                  <motion.tr key={m.id}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-t border-slate-50 hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-6 py-3">
                      <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white"
                        style={{ background: m.color }}>{i + 1}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{m.shortName}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ background: `${m.color}18`, color: m.color }}>{m.type}</span>
                    </td>
                    {METRIC_KEYS.map(k => (
                      <td key={k} className="px-4 py-3 text-right font-bold"
                        style={{ color: sortKey === k ? m.color : '#0F172A' }}>
                        {(m[k] * 100).toFixed(1)}%
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right text-slate-600 font-semibold">{(m.auc * 100).toFixed(1)}%</td>
                    <td className="px-4 py-3 text-right text-xs text-slate-400">{m.parameters}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Model cards */}
        <h2 className="text-base font-bold text-slate-700 mb-5">Model Detail Cards</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sorted.map((m, i) => (
            <ModelCard key={m.id} model={m} rank={i + 1} isTop={i === 0} />
          ))}
        </div>
      </motion.div>
    </div>
  )
}
