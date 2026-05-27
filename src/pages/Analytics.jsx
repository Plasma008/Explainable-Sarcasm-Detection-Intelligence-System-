import { useState } from 'react'
import { motion } from 'framer-motion'
import { LayoutDashboard } from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area
} from 'recharts'
import analyticsData from '../data/analytics.json'
import metricsData from '../data/metrics.json'

const COLORS = ['#EF4444', '#3B82F6']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card px-4 py-3 text-xs">
      <p className="font-bold text-slate-600 mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.stroke }}></span>
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-bold text-slate-700">
            {typeof p.value === 'number' && p.value < 2 ? (p.value * 100).toFixed(1) + '%' : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// Confusion Matrix Heatmap
function ConfusionMatrix({ data }) {
  const total = data.tp + data.tn + data.fp + data.fn
  const cells = [
    { label: 'TN', value: data.tn, bg: '#DBEAFE', text: '#1E40AF', desc: 'True Negative' },
    { label: 'FP', value: data.fp, bg: '#FEE2E2', text: '#B91C1C', desc: 'False Positive' },
    { label: 'FN', value: data.fn, bg: '#FFF3CD', text: '#92400E', desc: 'False Negative' },
    { label: 'TP', value: data.tp, bg: '#D1FAE5', text: '#065F46', desc: 'True Positive' },
  ]
  return (
    <div>
      <div className="flex text-xs font-semibold text-slate-400 mb-1">
        <div className="w-20"></div>
        <div className="flex-1 text-center">Predicted: Not Sarcastic</div>
        <div className="flex-1 text-center">Predicted: Sarcastic</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {cells.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-2xl text-center"
            style={{ background: c.bg }}>
            <p className="text-xs font-bold mb-1" style={{ color: c.text }}>{c.label}</p>
            <p className="text-3xl font-black" style={{ color: c.text }}>{c.value.toLocaleString()}</p>
            <p className="text-xs mt-1" style={{ color: c.text + 'aa' }}>{c.desc}</p>
            <p className="text-xs font-semibold mt-0.5" style={{ color: c.text }}>
              {((c.value / total) * 100).toFixed(1)}%
            </p>
          </motion.div>
        ))}
      </div>
      <div className="flex text-xs text-slate-400 mt-2 justify-end gap-4">
        <span>Actual: Not Sarcastic (rows 1)</span>
        <span>Actual: Sarcastic (rows 2)</span>
      </div>
    </div>
  )
}

export default function Analytics() {
  const [selectedModel, setSelectedModel] = useState('distilbert')
  const [curveModel, setCurveModel] = useState('distilbert')

  const cm = analyticsData.confusion_matrices[selectedModel]
  const curves = analyticsData.training_curves[curveModel]

  // ROC data
  const rocData = analyticsData.roc_curves[selectedModel].map(p => ({
    fpr: p.fpr, tpr: p.tpr, baseline: p.fpr
  }))

  // Training curve data
  const curveData = curves.epochs.map((e, i) => ({
    epoch: `Ep ${e}`,
    'Train Loss': curves.train_loss[i],
    'Val Loss': curves.val_loss[i],
  }))
  const accData = curves.epochs.map((e, i) => ({
    epoch: `Ep ${e}`,
    'Train Acc': curves.train_acc[i],
    'Val Acc': curves.val_acc[i],
  }))

  // Dataset pie
  const pieData = [
    { name: 'Sarcastic', value: metricsData.dataset.sarcastic },
    { name: 'Not Sarcastic', value: metricsData.dataset.notSarcastic },
  ]

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center">
            <LayoutDashboard size={18} className="text-teal-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">Analytics Dashboard</h1>
        </div>
        <p className="text-slate-400 text-sm mb-8 ml-12">Deep-dive charts — Confusion Matrix, ROC, Training Curves & Distributions</p>

        {/* Model selector */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          <span className="text-xs font-semibold text-slate-500">Select Model:</span>
          {metricsData.models.map(m => (
            <button key={m.id} onClick={() => setSelectedModel(m.id)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-all
                ${selectedModel === m.id
                  ? 'text-white border-transparent'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}
              style={selectedModel === m.id ? { background: m.color, borderColor: m.color } : {}}>
              {m.shortName}
            </button>
          ))}
        </div>

        {/* Row 1: Confusion Matrix + ROC */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-700 mb-4">Confusion Matrix</h2>
            <ConfusionMatrix data={cm} />
          </div>
          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-700 mb-4">ROC Curve</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={rocData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="fpr" tickFormatter={v => v.toFixed(1)} label={{ value: 'FPR', position: 'insideBottom', offset: -2, fontSize: 11 }}
                  tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis domain={[0, 1]} tickFormatter={v => v.toFixed(1)} label={{ value: 'TPR', angle: -90, position: 'insideLeft', fontSize: 11 }}
                  tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="tpr" name="ROC Curve" stroke="#2563EB" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="baseline" name="Random (baseline)" stroke="#CBD5E1" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-xs text-slate-400 mt-3 text-center">
              AUC = {(metricsData.models.find(m => m.id === selectedModel)?.auc * 100).toFixed(1)}% for {metricsData.models.find(m => m.id === selectedModel)?.shortName}
            </p>
          </div>
        </div>

        {/* Training curves */}
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h2 className="text-base font-bold text-slate-700">Training Curves</h2>
            <div className="flex gap-2">
              {['distilbert', 'lstm'].map(m => (
                <button key={m} onClick={() => setCurveModel(m)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-all
                    ${curveModel === m ? 'btn-primary' : 'btn-secondary'}`}>
                  {m === 'distilbert' ? 'DistilBERT' : 'Bi-LSTM'}
                </button>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-3">Loss per Epoch</p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={curveData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="Train Loss" stroke="#EF4444" fill="#FEE2E2" strokeWidth={2} />
                  <Area type="monotone" dataKey="Val Loss" stroke="#F59E0B" fill="#FEF3C7" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-3">Accuracy per Epoch</p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={accData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis domain={[0.5, 1]} tickFormatter={v => `${(v*100).toFixed(0)}%`}
                    tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="Train Acc" stroke="#2563EB" fill="#DBEAFE" strokeWidth={2} />
                  <Area type="monotone" dataKey="Val Acc" stroke="#10B981" fill="#D1FAE5" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 3: Class distribution + Text length */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-700 mb-4">Class Distribution</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} innerRadius={48}
                  paddingAngle={4} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => v.toLocaleString()} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="p-3 rounded-xl bg-red-50">
                <p className="text-xs text-red-400">Sarcastic</p>
                <p className="text-lg font-black text-red-600">13,634</p>
                <p className="text-xs text-red-400">51.0%</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50">
                <p className="text-xs text-blue-400">Not Sarcastic</p>
                <p className="text-lg font-black text-blue-600">13,075</p>
                <p className="text-xs text-blue-400">49.0%</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-700 mb-4">Text Length Distribution</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={analyticsData.text_length_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#94A3B8' }}
                  label={{ value: 'Word Count Range', position: 'insideBottom', offset: -2, fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip formatter={(v) => v.toLocaleString()} />
                <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} name="Headlines" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
