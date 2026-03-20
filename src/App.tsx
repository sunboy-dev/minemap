import { useState, useEffect } from 'react'
import './index.css'

type IconType = 'star' | 'arrow' | null

interface Cell {
  icon: IconType
}

const MIN_SIZE = 1
const MAX_SIZE = 10
const GAP = 4
// Header ~120px + bottom controls ~220px + margins
const CHROME_H = 400

function StarIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  )
}

function ArrowDownIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 000-1.41l-1.06-1.06zm1.06-12.37l-1.06 1.06a.996.996 0 000 1.41c.39.39 1.03.39 1.41 0l1.06-1.06a.996.996 0 000-1.41-.996.996 0 00-1.41 0zM7.05 18.36l-1.06 1.06a.996.996 0 000 1.41c.39.39 1.03.39 1.41 0l1.06-1.06a.996.996 0 000-1.41-.96.96 0 00-1.41 0z" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 01-4.4 2.26 5.403 5.403 0 01-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
    </svg>
  )
}

/** Compute the max cell size so the rotated diamond fits in the available area */
function calcCellSize(gridSize: number, viewportW: number, viewportH: number): number {
  const availW = viewportW - 32
  const availH = viewportH - CHROME_H
  const available = Math.min(availW, availH)
  const maxCell = Math.floor((available / Math.SQRT2 - (gridSize - 1) * GAP) / gridSize)
  return Math.max(20, Math.min(72, maxCell))
}

function App() {
  const [gridSize, setGridSize] = useState(5)
  const [cells, setCells] = useState<Cell[][]>(() =>
    Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => ({ icon: null })))
  )
  const [selectedIcon, setSelectedIcon] = useState<'star' | 'arrow'>('star')
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const handleSizeChange = (delta: number) => {
    const newSize = Math.min(MAX_SIZE, Math.max(MIN_SIZE, gridSize + delta))
    if (newSize === gridSize) return
    setGridSize(newSize)
    setCells(Array.from({ length: newSize }, () =>
      Array.from({ length: newSize }, () => ({ icon: null }))
    ))
  }

  const handleCellClick = (row: number, col: number) => {
    setCells(prev => {
      const updated = prev.map(r => r.map(c => ({ ...c })))
      const current = updated[row][col].icon
      updated[row][col].icon = current === selectedIcon ? null : selectedIcon
      return updated
    })
  }

  const handleReset = () => {
    setCells(Array.from({ length: gridSize }, () =>
      Array.from({ length: gridSize }, () => ({ icon: null }))
    ))
  }

  const cellSize = calcCellSize(gridSize, viewport.w, viewport.h)
  const innerSize = gridSize * (cellSize + GAP) - GAP
  const diamondSize = Math.ceil(innerSize * Math.SQRT2)

  // ── Theme tokens ──────────────────────────────────────────────
  const t = {
    // backgrounds
    pageBg: isDark ? 'from-slate-950 via-slate-900 to-slate-950' : 'from-slate-100 via-white to-slate-100',
    // text
    title: isDark ? 'text-white' : 'text-slate-900',
    subtitle: isDark ? 'text-slate-400' : 'text-slate-500',
    sizeLabel: isDark ? 'text-slate-300' : 'text-slate-600',
    sizeSub: isDark ? 'text-slate-500' : 'text-slate-400',
    sizeNum: isDark ? 'text-white' : 'text-slate-900',
    promptLabel: isDark ? 'text-slate-400' : 'text-slate-500',
    // size +/- buttons
    sizeBtn: isDark
      ? 'bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-white border-slate-600'
      : 'bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-700 border-slate-300 shadow',
    // empty cells
    cell: isDark
      ? 'bg-slate-800 border-slate-600 text-slate-500 hover:bg-slate-700 hover:border-slate-500'
      : 'bg-white border-slate-300 text-slate-400 hover:bg-slate-50 hover:border-slate-400',
    // inactive icon button (star slot)
    btnStarOff: isDark
      ? 'bg-slate-800 border-slate-600 text-amber-400 hover:border-amber-400/50'
      : 'bg-white border-slate-300 text-amber-500 hover:border-amber-400/60 shadow',
    // inactive icon button (arrow slot)
    btnArrowOff: isDark
      ? 'bg-slate-800 border-slate-600 text-violet-400 hover:border-violet-400/50'
      : 'bg-white border-slate-300 text-violet-500 hover:border-violet-400/60 shadow',
    // reset button
    reset: isDark
      ? 'bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-slate-300 hover:text-white border-slate-600'
      : 'bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-600 hover:text-slate-900 border-slate-300 shadow',
    // theme toggle button
    themeBtn: isDark
      ? 'bg-slate-700/90 hover:bg-slate-600 border-slate-600 text-amber-300'
      : 'bg-white/90 hover:bg-slate-100 border-slate-300 text-slate-700 shadow-md',
  }

  const getCellStyle = (icon: IconType) => {
    if (icon === 'star') return 'bg-amber-400 border-amber-500 text-amber-900 shadow-amber-300'
    if (icon === 'arrow') return 'bg-violet-500 border-violet-600 text-white shadow-violet-300'
    return t.cell
  }

  return (
    <div className={`h-screen bg-linear-to-br ${t.pageBg} flex flex-col items-center py-6 px-4 overflow-hidden transition-colors duration-300`}>

      {/* ── Header & Size Control ── */}
      <div className="w-full max-w-sm">
        <h1 className={`text-center text-2xl font-bold mb-1 tracking-wide transition-colors duration-300 ${t.title}`}>MineMap</h1>
        <p className={`text-center text-sm mb-6 transition-colors duration-300 ${t.subtitle}`}>วางไอคอนบนตาราง</p>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => handleSizeChange(-1)}
            disabled={gridSize <= MIN_SIZE}
            className={`w-12 h-12 rounded-full disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-bold flex items-center justify-center transition-all duration-150 shadow-lg border ${t.sizeBtn}`}
            aria-label="ลดขนาด"
          >−</button>

          <div className="flex flex-col items-center">
            <span className={`text-xs mb-1 transition-colors duration-300 ${t.sizeLabel}`}>ขนาดตาราง</span>
            <span className={`text-3xl font-bold w-12 text-center leading-none transition-colors duration-300 ${t.sizeNum}`}>{gridSize}</span>
            <span className={`text-xs mt-1 transition-colors duration-300 ${t.sizeSub}`}>{gridSize} × {gridSize}</span>
          </div>

          <button
            onClick={() => handleSizeChange(1)}
            disabled={gridSize >= MAX_SIZE}
            className={`w-12 h-12 rounded-full disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-bold flex items-center justify-center transition-all duration-150 shadow-lg border ${t.sizeBtn}`}
            aria-label="เพิ่มขนาด"
          >+</button>
        </div>
      </div>

      {/* ── Diamond Grid ── */}
      <div className="flex flex-1 items-center justify-center w-full py-4">
        <div style={{ width: diamondSize, height: diamondSize, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <div
            style={{
              transform: 'rotate(45deg)',
              display: 'grid',
              gridTemplateColumns: `repeat(${gridSize}, ${cellSize}px)`,
              gridTemplateRows: `repeat(${gridSize}, ${cellSize}px)`,
              gap: `${GAP}px`,
            }}
          >
            {cells.map((row, ri) =>
              row.map((cell, ci) => (
                <button
                  key={`${ri}-${ci}`}
                  onClick={() => handleCellClick(ri, ci)}
                  className={`
                    flex items-center justify-center rounded-md border-2
                    transition-all duration-200 cursor-pointer
                    ${getCellStyle(cell.icon)}
                    ${cell.icon ? 'shadow-lg scale-95' : 'shadow-sm'}
                  `}
                  style={{ width: cellSize, height: cellSize }}
                  aria-label={`เซลล์ ${ri + 1}-${ci + 1}`}
                >
                  <span style={{ transform: 'rotate(-45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {cell.icon === 'star' && <StarIcon size={cellSize * 0.45} />}
                    {cell.icon === 'arrow' && <ArrowDownIcon size={cellSize * 0.45} />}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom Controls ── */}
      <div className="w-full max-w-sm">
        <p className={`text-center text-xs mb-3 transition-colors duration-300 ${t.promptLabel}`}>เลือกไอคอนที่จะวาง</p>

        <div className="flex items-stretch justify-center gap-3">
          {/* Star */}
          <button
            id="btn-icon-star"
            onClick={() => setSelectedIcon('star')}
            className={`
              flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border-2 transition-all duration-200
              ${selectedIcon === 'star'
                ? 'bg-amber-400 border-amber-400 text-amber-900 shadow-lg shadow-amber-400/30 scale-105'
                : t.btnStarOff}
            `}
            aria-label="เลือกไอคอนดาว"
          >
            <StarIcon size={26} />
            <span className="text-xs font-medium">ไอเทม</span>
          </button>

          {/* Arrow */}
          <button
            id="btn-icon-arrow"
            onClick={() => setSelectedIcon('arrow')}
            className={`
              flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border-2 transition-all duration-200
              ${selectedIcon === 'arrow'
                ? 'bg-violet-500 border-violet-500 text-white shadow-lg shadow-violet-500/30 scale-105'
                : t.btnArrowOff}
            `}
            aria-label="เลือกไอคอนลูกศรชี้ลง"
          >
            <ArrowDownIcon size={26} />
            <span className="text-xs font-medium">ทางลง</span>
          </button>

          {/* Reset — positioned relative so the theme toggle can anchor above it on mobile */}
          <div className="flex-1 relative">
            <button
              id="btn-reset"
              onClick={handleReset}
              className={`w-full h-full flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border transition-all duration-150 shadow-md ${t.reset}`}
              aria-label="รีเซ็ตตาราง"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
              </svg>
              <span className="text-xs font-medium">รีเซ็ต</span>
            </button>

            {/* Theme toggle — floats above reset on mobile, fixed bottom-right on desktop */}
            <button
              id="btn-theme-toggle"
              onClick={() => setIsDark(d => !d)}
              className={`
                sm:fixed sm:bottom-6 sm:right-6 sm:top-auto
                absolute -top-12 right-0
                w-10 h-10 rounded-full border-2 backdrop-blur-sm
                flex items-center justify-center
                transition-all duration-200 shadow-lg
                ${t.themeBtn}
              `}
              aria-label={isDark ? 'เปลี่ยนเป็น Light Mode' : 'เปลี่ยนเป็น Dark Mode'}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}

export default App
