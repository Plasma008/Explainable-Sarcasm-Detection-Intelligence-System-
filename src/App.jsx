import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import {
  Home, Zap, BarChart2, LayoutDashboard, FlaskConical,
  AlertTriangle, BookOpen, Menu, X, Brain, ChevronRight
} from 'lucide-react'

import HomePage from './pages/Home'
import LivePrediction from './pages/LivePrediction'
import ModelComparison from './pages/ModelComparison'
import Analytics from './pages/Analytics'
import NovelFeatures from './pages/NovelFeatures'
import ErrorAnalysis from './pages/ErrorAnalysis'

import './index.css'

const NAV_ITEMS = [
  { path: '/',            label: 'Home',             icon: Home,            desc: 'Overview & Dataset' },
  { path: '/predict',     label: 'Live Prediction',  icon: Zap,             desc: 'Analyze Text' },
  { path: '/models',      label: 'Model Comparison', icon: BarChart2,       desc: 'Metrics & Rankings' },
  { path: '/analytics',   label: 'Analytics',        icon: LayoutDashboard, desc: 'Charts & Curves' },
  { path: '/lab',         label: 'Novel Features',   icon: FlaskConical,    desc: 'Research Lab' },
  { path: '/errors',      label: 'Error Analysis',   icon: AlertTriangle,   desc: 'FP / FN Study' },
]

function Sidebar({ collapsed, setCollapsed }) {
  return (
    <aside
      className="sidebar flex flex-col h-screen sticky top-0 z-20 transition-all duration-300"
      style={{ width: collapsed ? 72 : 260, minWidth: collapsed ? 72 : 260 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-100">
        <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#2563EB,#0D9488)' }}>
          <Brain size={18} color="white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-800 text-slate-800 leading-tight font-bold">SarcasmAI</p>
            <p className="text-xs text-slate-400">Detection System</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-slate-400 hover:text-slate-600 flex-shrink-0 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <X size={16} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map(({ path, label, icon: Icon, desc }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
               ${isActive ? 'nav-active font-semibold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm leading-tight">{label}</p>
                <p className="text-xs text-slate-400 group-[.nav-active]:text-blue-400">{desc}</p>
              </div>
            )}
          </NavLink>
        ))}
      </nav>


    </aside>
  )
}

function PageWrapper({ children }) {
  const loc = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={loc.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="min-h-screen"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

        <main className="flex-1 min-w-0 overflow-x-hidden">
          <PageWrapper>
            <Routes>
              <Route path="/"         element={<HomePage />} />
              <Route path="/predict"  element={<LivePrediction />} />
              <Route path="/models"   element={<ModelComparison />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/lab"      element={<NovelFeatures />} />
              <Route path="/errors"   element={<ErrorAnalysis />} />
            </Routes>
          </PageWrapper>
        </main>
      </div>
    </BrowserRouter>
  )
}
