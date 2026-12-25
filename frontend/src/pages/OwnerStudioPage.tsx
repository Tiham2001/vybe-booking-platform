import { useState, type CSSProperties } from 'react'
import PortalLayout from './PortalLayout'
import { getStudioLayout, saveStudioLayout, type StudioLayout, type StudioZone } from '../data/owner'
import { VenueCanvas } from './VenueExplorerPage'

const zoneColors = ['#a78bfa', '#60a5fa', '#34d399', '#fbbf24', '#fb7185']

export default function OwnerStudioPage() {
  const [layout, setLayout] = useState<StudioLayout>(() => getStudioLayout())
  const [savedAt, setSavedAt] = useState(layout.updatedAt)
  const [activeZone, setActiveZone] = useState(layout.zones[0]?.id ?? '')
  const totalSeats = layout.zones.reduce((sum, zone) => sum + zone.rows * zone.seatsPerRow, 0)
  const changeLayout = (next: StudioLayout) => setLayout(next)
  const updateZone = (id: string, patch: Partial<StudioZone>) => changeLayout({ ...layout, zones: layout.zones.map((zone) => zone.id === id ? { ...zone, ...patch } : zone) })
  const addZone = () => {
    const zone: StudioZone = { id: `zone-${Date.now()}`, name: `Zone ${layout.zones.length + 1}`, rows: 2, seatsPerRow: 8, color: zoneColors[layout.zones.length % zoneColors.length] }
    changeLayout({ ...layout, zones: [...layout.zones, zone] })
    setActiveZone(zone.id)
  }
  const removeZone = (id: string) => {
    const next = layout.zones.filter((zone) => zone.id !== id)
    changeLayout({ ...layout, zones: next })
    setActiveZone(next[0]?.id ?? '')
  }
  const save = () => {
    const next = saveStudioLayout(layout)
    setLayout(next)
    setSavedAt(next.updatedAt)
  }
  const selected = layout.zones.find((zone) => zone.id === activeZone)

  return (
    <PortalLayout portal="owner">
      <section className="owner-page-heading studio-page-heading">
        <div><span className="portal-eyebrow">YOUR BUSINESS / VYBE STUDIO</span><h1>Build the space<br /><span className="owner-heading-accent">before the experience.</span></h1><p className="portal-description">Set up your venue structure and seating zones. This layout is a configuration preview, not a photorealistic or verified 3D venue model.</p></div>
        <button className="owner-primary-button" onClick={save}>Save layout ↗</button>
      </section>

      <div className="studio-status-strip"><span className="studio-status-dot" /><div><strong>Layout editor · 2D configuration mode</strong><small>{savedAt ? `Last saved ${new Date(savedAt).toLocaleString()}` : 'Unsaved changes in this session'}</small></div><span className="studio-mode-label">3D RENDERING ENGINE · PLANNED</span></div>

      <section className="studio-workspace">
        <div className="studio-canvas-panel">
          <div className="studio-canvas-header"><div><span className="portal-eyebrow">VENUE PREVIEW</span><h2>{layout.venueName || 'Untitled venue'}</h2></div><span className="studio-canvas-tag">SCHEMATIC / TOP VIEW</span></div>
          <div className="studio-canvas">
            <div className="studio-stage">{layout.stageLabel || 'STAGE'}</div>
            <div className="studio-zone-stack">
              {layout.zones.map((zone) => <button type="button" key={zone.id} onClick={() => setActiveZone(zone.id)} className={activeZone === zone.id ? 'studio-zone active' : 'studio-zone'} style={{ '--zone-color': zone.color } as CSSProperties}>
                <span className="studio-zone-heading"><strong>{zone.name}</strong><small>{zone.rows * zone.seatsPerRow} seats</small></span>
                <span className="studio-seat-grid" style={{ gridTemplateColumns: `repeat(${zone.seatsPerRow}, minmax(4px, 1fr))` }}>{Array.from({ length: zone.rows * zone.seatsPerRow }, (_, index) => <i key={index} />)}</span>
              </button>)}
              {!layout.zones.length && <p className="studio-empty-canvas">Add a seating zone to begin.</p>}
            </div>
            <div className="studio-canvas-legend"><span><i /> Seating zone</span><span>Not to scale · Illustrative layout</span></div>
          </div>
          <div className="studio-canvas-footer"><span>{layout.zones.length} zones</span><strong>{totalSeats.toLocaleString('en-IN')} configured seats</strong><span>Preview only</span></div>
        </div>

        <aside className="studio-controls-panel">
          <div className="studio-controls-heading"><span className="portal-eyebrow">LAYOUT SETTINGS</span><h2>Venue structure</h2></div>
          <label>Venue name<input value={layout.venueName} onChange={(event) => changeLayout({ ...layout, venueName: event.target.value })} maxLength={80} /></label>
          <label>Venue type<select value={layout.venueType} onChange={(event) => changeLayout({ ...layout, venueType: event.target.value as StudioLayout['venueType'] })}><option>Cinema</option><option>Stadium</option><option>Event hall</option></select></label>
          <label>Stage / screen label<input value={layout.stageLabel} onChange={(event) => changeLayout({ ...layout, stageLabel: event.target.value })} maxLength={24} /></label>
          <div className="studio-zone-list-heading"><strong>Seating zones</strong><button type="button" onClick={addZone}>+ Add zone</button></div>
          {layout.zones.map((zone) => <button type="button" className={activeZone === zone.id ? 'studio-zone-picker active' : 'studio-zone-picker'} key={zone.id} onClick={() => setActiveZone(zone.id)}><i style={{ background: zone.color }} /><span>{zone.name}</span><small>{zone.rows * zone.seatsPerRow}</small></button>)}
          {selected && <div className="studio-zone-editor">
            <span className="portal-eyebrow">EDIT SELECTED ZONE</span>
            <label>Zone name<input value={selected.name} onChange={(event) => updateZone(selected.id, { name: event.target.value })} maxLength={32} /></label>
            <div className="studio-number-fields"><label>Rows<input type="number" min="1" max="30" value={selected.rows} onChange={(event) => updateZone(selected.id, { rows: Math.max(1, Math.min(30, Number(event.target.value) || 1)) })} /></label><label>Seats / row<input type="number" min="1" max="40" value={selected.seatsPerRow} onChange={(event) => updateZone(selected.id, { seatsPerRow: Math.max(1, Math.min(40, Number(event.target.value) || 1)) })} /></label></div>
            <button type="button" className="studio-remove-zone" onClick={() => removeZone(selected.id)}>Remove this zone</button>
          </div>}
        </aside>
      </section>
      <section className="studio-3d-preview">
        <div className="studio-3d-preview-heading"><div><span className="portal-eyebrow">INTERACTIVE PREVIEW / WEBGL</span><h2>{layout.venueType === 'Stadium' ? 'Explore your stadium structure' : 'Explore your venue structure'}</h2><p>Drag to rotate and scroll to zoom. This conceptual model uses your current seating-zone dimensions.</p></div><span className="studio-3d-preview-tag">EARLY 3D FOUNDATION</span></div>
        <VenueCanvas stadium={layout.venueType === 'Stadium'} zones={layout.zones} />
        <p className="studio-3d-preview-disclaimer">This is generated geometry, not a surveyed venue scan. Changes in the editor are reflected in this preview; save the layout to keep your configuration in this browser.</p>
      </section>
      <div className="studio-next-note"><strong>What comes next</strong><p>Future 3D milestones will connect venue assets, calibrated geometry, camera controls and view-from-seat previews. This milestone saves the structured venue layout that those tools can build on.</p></div>
    </PortalLayout>
  )
}
