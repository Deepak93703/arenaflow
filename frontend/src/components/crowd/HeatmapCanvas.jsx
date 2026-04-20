import { useRef, useEffect, useState, useCallback } from 'react'
import { useCrowd } from '../../hooks/useCrowd'
import { useTranslation } from 'react-i18next'
import { RefreshCw } from 'lucide-react'

// Venue layout zones — positioned as a fraction of canvas size
const ZONE_LAYOUT = [
  { id: 1,  key: 'north-stand',   label: 'North Stand',     x: 0.35, y: 0.05, w: 0.30, h: 0.14, type: 'seating' },
  { id: 2,  key: 'south-stand',   label: 'South Stand',     x: 0.35, y: 0.81, w: 0.30, h: 0.14, type: 'seating' },
  { id: 3,  key: 'east-stand',    label: 'East Stand',      x: 0.72, y: 0.28, w: 0.22, h: 0.44, type: 'seating' },
  { id: 4,  key: 'west-stand',    label: 'West Stand',      x: 0.06, y: 0.28, w: 0.22, h: 0.44, type: 'seating' },
  { id: 5,  key: 'north-entry',   label: 'North Entry',     x: 0.43, y: 0.0,  w: 0.14, h: 0.06, type: 'entry' },
  { id: 6,  key: 'south-entry',   label: 'South Entry',     x: 0.43, y: 0.94, w: 0.14, h: 0.06, type: 'entry' },
  { id: 7,  key: 'east-food-a',   label: 'Food Court A',    x: 0.79, y: 0.15, w: 0.20, h: 0.14, type: 'food' },
  { id: 8,  key: 'west-food-b',   label: 'Food Court B',    x: 0.01, y: 0.15, w: 0.20, h: 0.14, type: 'food' },
  { id: 9,  key: 'restroom-ne',   label: 'Restroom NE',     x: 0.79, y: 0.32, w: 0.10, h: 0.10, type: 'restroom' },
  { id: 10, key: 'restroom-nw',   label: 'Restroom NW',     x: 0.01, y: 0.32, w: 0.10, h: 0.10, type: 'restroom' },
  { id: 11, key: 'restroom-se',   label: 'Restroom SE',     x: 0.79, y: 0.58, w: 0.10, h: 0.10, type: 'restroom' },
  { id: 12, key: 'restroom-sw',   label: 'Restroom SW',     x: 0.01, y: 0.58, w: 0.10, h: 0.10, type: 'restroom' },
  { id: 13, key: 'pitch',         label: 'Pitch / Field',   x: 0.28, y: 0.19, w: 0.44, h: 0.62, type: 'field' },
]

const TYPE_ICONS = { seating: '🪑', food: '🍔', restroom: '🚻', entry: '🚪', field: '⚽' }

function densityToColor(density, alpha = 0.7) {
  if (density === null || density === undefined) return `rgba(30,45,69,${alpha})`
  if (density < 0.4) {
    const g = Math.round(180 + (1 - density / 0.4) * 17)
    return `rgba(34,${g},94,${alpha})`
  }
  if (density < 0.7) {
    const t = (density - 0.4) / 0.3
    const r = Math.round(34 + t * 211)
    const g = Math.round(197 - t * 39)
    return `rgba(${r},${g},11,${alpha})`
  }
  const t = (density - 0.7) / 0.3
  const r = Math.round(245 - t * 6)
  return `rgba(${r},68,68,${alpha})`
}

export default function HeatmapCanvas({ onZoneSelect, selectedZoneId }) {
  const canvasRef = useRef(null)
  const { zones, isLoading, refetch, getDensityLevel, lastUpdated } = useCrowd()
  const { t } = useTranslation()
  const [tooltip, setTooltip] = useState(null)
  const [hoveredZone, setHoveredZone] = useState(null)

  // Build a density lookup from server data
  const densityMap = {}
  zones.forEach((z) => { densityMap[z.id] = z.density })

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height

    ctx.clearRect(0, 0, W, H)

    // Background
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, W, H)

    // Outer stadium oval
    ctx.beginPath()
    ctx.ellipse(W / 2, H / 2, W * 0.46, H * 0.46, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#111827'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 2
    ctx.stroke()

    ZONE_LAYOUT.forEach((zone) => {
      if (zone.type === 'field') return // draw field last

      const density = densityMap[zone.id]
      const zx = zone.x * W
      const zy = zone.y * H
      const zw = zone.w * W
      const zh = zone.h * H

      const isHovered  = hoveredZone === zone.id
      const isSelected = selectedZoneId === zone.id

      // Zone fill
      ctx.beginPath()
      ctx.roundRect(zx, zy, zw, zh, 8)
      ctx.fillStyle = densityToColor(density, isHovered || isSelected ? 0.95 : 0.75)
      ctx.fill()

      // Border
      ctx.strokeStyle = isSelected
        ? '#818cf8'
        : isHovered
        ? 'rgba(255,255,255,0.3)'
        : 'rgba(255,255,255,0.1)'
      ctx.lineWidth = isSelected ? 2.5 : 1.5
      ctx.stroke()

      // Density text
      if (density !== undefined) {
        ctx.fillStyle = '#fff'
        ctx.font = `bold ${Math.min(zw, zh) * 0.22}px Inter`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(`${Math.round(density * 100)}%`, zx + zw / 2, zy + zh / 2)
      }
    })

    // Draw field (green oval)
    const field = ZONE_LAYOUT.find((z) => z.type === 'field')
    if (field) {
      const fx = field.x * W + (field.w * W) / 2
      const fy = field.y * H + (field.h * H) / 2
      ctx.beginPath()
      ctx.ellipse(fx, fy, (field.w * W) / 2, (field.h * H) / 2, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#166534'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'
      ctx.lineWidth = 2
      ctx.stroke()
      // Center circle
      ctx.beginPath()
      ctx.ellipse(fx, fy, (field.w * W) * 0.18, (field.h * H) * 0.18, 0, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      // Center spot
      ctx.beginPath()
      ctx.arc(fx, fy, 4, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.4)'
      ctx.fill()
    }
  }, [zones, hoveredZone, selectedZoneId, densityMap])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect()
      canvas.width  = rect.width
      canvas.height = rect.width * 0.65
      draw()
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [draw])

  useEffect(() => { draw() }, [draw])

  const getZoneAt = (x, y, W, H) => {
    return ZONE_LAYOUT.find((zone) => {
      if (zone.type === 'field') return false
      const zx = zone.x * W, zy = zone.y * H
      const zw = zone.w * W, zh = zone.h * H
      return x >= zx && x <= zx + zw && y >= zy && y <= zy + zh
    })
  }

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top)  * scaleY
    const zone = getZoneAt(x, y, canvas.width, canvas.height)
    setHoveredZone(zone ? zone.id : null)
    if (zone) {
      const density = densityMap[zone.id]
      setTooltip({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top - 40,
        label: zone.label,
        density,
        type: zone.type,
        level: getDensityLevel(density ?? 0),
      })
    } else {
      setTooltip(null)
    }
  }

  const handleClick = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top)  * scaleY
    const zone = getZoneAt(x, y, canvas.width, canvas.height)
    onZoneSelect && onZoneSelect(zone || null)
  }

  return (
    <div className="heatmap-container">
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="live-indicator">
            <div className="live-dot" aria-hidden="true" />
            {t('common.live')}
          </div>
          {lastUpdated && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {t('crowd.lastUpdated')} {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={refetch}
          disabled={isLoading}
          aria-label="Refresh heatmap"
        >
          <RefreshCw size={14} className={isLoading ? 'spin' : ''} aria-hidden="true" />
          {isLoading ? t('crowd.refreshing') : t('common.refresh')}
        </button>
      </div>

      {/* Canvas */}
      <div style={{ position: 'relative', width: '100%' }}>
        <canvas
          ref={canvasRef}
          className="heatmap-canvas"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => { setTooltip(null); setHoveredZone(null) }}
          onClick={handleClick}
          role="img"
          aria-label="Venue crowd density heatmap. Click zones for route suggestions."
          tabIndex={0}
        />

        {tooltip && (
          <div
            className="heatmap-tooltip"
            style={{ left: tooltip.x + 12, top: tooltip.y }}
            aria-hidden="true"
          >
            <div style={{ fontWeight: 700, marginBottom: 4 }}>
              {TYPE_ICONS[tooltip.type]} {tooltip.label}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className={`badge density-${tooltip.level}`}>
                {tooltip.density !== undefined
                  ? `${Math.round(tooltip.density * 100)}% ${t('crowd.density')}`
                  : 'No data'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="heatmap-legend">
        <span className="heatmap-legend__label">{t('crowd.lowDensity')}</span>
        <div className="heatmap-legend__scale" aria-hidden="true" />
        <span className="heatmap-legend__label">{t('crowd.highDensity')}</span>
      </div>
    </div>
  )
}
