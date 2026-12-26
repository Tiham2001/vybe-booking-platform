import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { experiences } from '../data/experiences'
import { getStudioLayout } from '../data/owner'
import { saveBookingDraft } from '../data/booking'

type Vec3 = [number, number, number]
type Box = { x: number; y: number; z: number; w: number; h: number; d: number; color: [number, number, number] }
type PickableSeat = { id: string; x: number; y: number; z: number; unavailable: boolean }

const vertexShader = `
attribute vec3 position;
attribute vec3 color;
uniform mat4 mvp;
varying vec3 vColor;
void main() {
  gl_Position = mvp * vec4(position, 1.0);
  vColor = color;
}
`
const fragmentShader = `
precision mediump float;
varying vec3 vColor;
void main() { gl_FragColor = vec4(vColor, 1.0); }
`

function multiply(a: number[], b: number[]) {
  const out = new Array(16).fill(0)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  }
  return out
}
function perspective(fov: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fov / 2)
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]
}
function lookAt(eye: Vec3, target: Vec3) {
  const normalize = (v: Vec3): Vec3 => { const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n, v[2] / n] }
  const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const z = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]])
  const x = normalize(cross([0, 1, 0], z))
  const y = cross(z, x)
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]
}
function cube(box: Box, positions: number[], colors: number[]) {
  const x = box.x, y = box.y, z = box.z, a = box.w / 2, b = box.h / 2, c = box.d / 2
  const p = [[x-a,y-b,z-c],[x+a,y-b,z-c],[x+a,y+b,z-c],[x-a,y+b,z-c],[x-a,y-b,z+c],[x+a,y-b,z+c],[x+a,y+b,z+c],[x-a,y+b,z+c]]
  const faces = [[0,1,2,0,2,3],[4,6,5,4,7,6],[0,4,5,0,5,1],[3,2,6,3,6,7],[1,5,6,1,6,2],[0,3,7,0,7,4]]
  faces.flat().forEach(index => { positions.push(...p[index]); colors.push(...box.color) })
}
function buildScene(stadium: boolean, zones: Array<{ rows: number; seatsPerRow: number; color: string }>, activeSection: string, selectedSeats: string[], unavailableSeatIds: string[]) {
  const positions: number[] = [], colors: number[] = [], pickableSeats: PickableSeat[] = []
  const selected = new Set(selectedSeats), unavailable = new Set(unavailableSeatIds)
  const sectionPrefix = activeSection.replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase() || 'A'
  const add = (box: Box) => cube(box, positions, colors)
  if (stadium) {
    add({ x: 0, y: -0.16, z: 0, w: 11, h: 0.25, d: 7, color: [0.12, 0.42, 0.27] })
    add({ x: 0, y: -0.02, z: 0, w: 8.8, h: 0.03, d: 5.2, color: [0.22, 0.62, 0.38] })
    for (let i = 0; i < 8; i++) {
      const y = 0.15 + i * 0.22
      add({ x: -6.2 + i * 0.12, y, z: 0, w: 1.1, h: 0.2, d: 10.5 - i * 0.25, color: [0.28, 0.34, 0.49] })
      add({ x: 6.2 - i * 0.12, y, z: 0, w: 1.1, h: 0.2, d: 10.5 - i * 0.25, color: [0.28, 0.34, 0.49] })
      add({ x: 0, y, z: -4.7 + i * 0.12, w: 12.2 - i * 0.25, h: 0.2, d: 0.9, color: [0.36, 0.29, 0.5] })
      add({ x: 0, y, z: 4.7 - i * 0.12, w: 12.2 - i * 0.25, h: 0.2, d: 0.9, color: [0.36, 0.29, 0.5] })
    }
    for (let row = 0; row < 5; row++) for (let col = 0; col < 18; col++) {
      add({ x: -5.3 + col * 0.62, y: 0.28 + row * 0.22, z: -5.2, w: 0.42, h: 0.18, d: 0.35, color: [0.55, 0.62, 0.82] })
      add({ x: -5.3 + col * 0.62, y: 0.28 + row * 0.22, z: 5.2, w: 0.42, h: 0.18, d: 0.35, color: [0.55, 0.62, 0.82] })
    }
    // A clearly identifiable interactive sample block sits on the near-side stand.
    for (let row = 0; row < 6; row++) for (let col = 0; col < 10; col++) {
      const id = `${sectionPrefix}-${String.fromCharCode(65 + row)}${col + 1}`
      const x = -2.79 + col * 0.62, y = 0.34 + row * 0.22, z = 5.2
      const blocked = unavailable.has(id)
      const color: [number, number, number] = blocked ? [0.28, 0.30, 0.37] : selected.has(id) ? [0.22, 0.78, 0.55] : [0.58, 0.66, 0.88]
      add({ x, y, z, w: 0.42, h: 0.2, d: 0.38, color })
      pickableSeats.push({ id, x, y, z, unavailable: blocked })
    }
  } else {
    add({ x: 0, y: -0.2, z: -5.4, w: 10.5, h: 0.35, d: 1.2, color: [0.28, 0.23, 0.42] })
    add({ x: 0, y: 0.7, z: -5.65, w: 8.5, h: 1.35, d: 0.12, color: [0.32, 0.62, 0.92] })
    add({ x: 0, y: -0.3, z: 0, w: 13, h: 0.25, d: 13, color: [0.12, 0.13, 0.2] })
    const palette: Array<[number, number, number]> = [[0.62,0.48,0.9],[0.34,0.58,0.9],[0.25,0.72,0.57],[0.9,0.62,0.3]]
    let rowOffset = 0
    zones.forEach((zone, zoneIndex) => {
      const rows = Math.max(1, Math.min(12, zone.rows))
      const cols = Math.max(1, Math.min(18, zone.seatsPerRow))
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        add({ x: (col - (cols - 1) / 2) * 0.52, y: -0.02 + row * 0.12, z: 1 + (rowOffset + row) * 0.55, w: 0.34, h: 0.28, d: 0.34, color: palette[zoneIndex % palette.length] })
      }
      rowOffset += rows
    })
    // The interactive sample block is placed in front of the auditorium seating bank.
    for (let row = 0; row < 6; row++) for (let col = 0; col < 8; col++) {
      const id = `${String.fromCharCode(65 + row)}${col + 1}`
      const x = (col - 3.5) * 0.48, y = 0.28 + row * 0.1, z = 4.2 - row * 0.42
      const blocked = unavailable.has(id)
      const color: [number, number, number] = blocked ? [0.28, 0.30, 0.37] : selected.has(id) ? [0.22, 0.78, 0.55] : [0.66, 0.54, 0.94]
      add({ x, y, z, w: 0.34, h: 0.26, d: 0.34, color })
      pickableSeats.push({ id, x, y, z, unavailable: blocked })
    }
  }
  return { positions: new Float32Array(positions), colors: new Float32Array(colors), pickableSeats }
}

export function VenueCanvas({ stadium, zones, interactiveSeats = false, activeSection = '', selectedSeats = [], unavailableSeatIds = [], onSeatClick }: { stadium: boolean; zones: Array<{ rows: number; seatsPerRow: number; color: string }>; interactiveSeats?: boolean; activeSection?: string; selectedSeats?: string[]; unavailableSeatIds?: string[]; onSeatClick?: (seatId: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dragging, setDragging] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const pickableSeatsRef = useRef<PickableSeat[]>([])
  const pointerStart = useRef({ x: 0, y: 0 })
  const camera = useRef({ yaw: 0.35, pitch: 0.72, distance: stadium ? 19 : 17, lastX: 0, lastY: 0 })
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
    if (!gl) { setWebglUnavailable(true); return }
    setWebglUnavailable(false)
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source); gl.compileShader(shader)
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
    }
    const vs = compile(gl.VERTEX_SHADER, vertexShader), fs = compile(gl.FRAGMENT_SHADER, fragmentShader)
    if (!vs || !fs) { setWebglUnavailable(true); return }
    const program = gl.createProgram()
    if (!program) { setWebglUnavailable(true); return }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { setWebglUnavailable(true); return }
    const scene = buildScene(stadium, zones, activeSection, selectedSeats, unavailableSeatIds)
    pickableSeatsRef.current = scene.pickableSeats
    const positionBuffer = gl.createBuffer(), colorBuffer = gl.createBuffer()
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer); gl.bufferData(gl.ARRAY_BUFFER, scene.positions, gl.STATIC_DRAW)
    const positionLocation = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(positionLocation); gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer); gl.bufferData(gl.ARRAY_BUFFER, scene.colors, gl.STATIC_DRAW)
    const colorLocation = gl.getAttribLocation(program, 'color')
    gl.enableVertexAttribArray(colorLocation); gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 0, 0)
    const mvpLocation = gl.getUniformLocation(program, 'mvp')
    let frame = 0
    const render = () => {
      const width = canvas.clientWidth, height = canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
        canvas.width = Math.floor(width * ratio); canvas.height = Math.floor(height * ratio)
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0.035, 0.045, 0.075, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      const c = camera.current
      const eye: Vec3 = [Math.sin(c.yaw) * Math.cos(c.pitch) * c.distance, Math.sin(c.pitch) * c.distance, Math.cos(c.yaw) * Math.cos(c.pitch) * c.distance]
      const view = lookAt(eye, [0, 0, 0])
      const projection = perspective(Math.PI / 4, canvas.width / Math.max(1, canvas.height), 0.1, 100)
      gl.uniformMatrix4fv(mvpLocation, false, new Float32Array(multiply(projection, view)))
      gl.drawArrays(gl.TRIANGLES, 0, scene.positions.length / 3)
      frame = window.requestAnimationFrame(render)
    }
    render()
    return () => { window.cancelAnimationFrame(frame); gl.deleteBuffer(positionBuffer); gl.deleteBuffer(colorBuffer); gl.deleteProgram(program) }
  }, [stadium, zones, activeSection, selectedSeats, unavailableSeatIds])
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => { setDragging(true); pointerStart.current = { x: event.clientX, y: event.clientY }; camera.current.lastX = event.clientX; camera.current.lastY = event.clientY; event.currentTarget.setPointerCapture(event.pointerId) }
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return
    const dx = event.clientX - camera.current.lastX, dy = event.clientY - camera.current.lastY
    camera.current.yaw += dx * 0.008
    camera.current.pitch = Math.max(0.18, Math.min(1.35, camera.current.pitch + dy * 0.006))
    camera.current.lastX = event.clientX; camera.current.lastY = event.clientY
  }
  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const moved = Math.hypot(event.clientX - pointerStart.current.x, event.clientY - pointerStart.current.y)
    setDragging(false)
    if (!interactiveSeats || !onSeatClick || moved > 6) return
    const canvas = event.currentTarget
    const rect = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.floor(rect.width * ratio)), height = Math.max(1, Math.floor(rect.height * ratio))
    const c = camera.current
    const eye: Vec3 = [Math.sin(c.yaw) * Math.cos(c.pitch) * c.distance, Math.sin(c.pitch) * c.distance, Math.cos(c.yaw) * Math.cos(c.pitch) * c.distance]
    const mvp = multiply(perspective(Math.PI / 4, width / height, 0.1, 100), lookAt(eye, [0, 0, 0]))
    const px = (event.clientX - rect.left) * ratio, py = (event.clientY - rect.top) * ratio
    let nearest: { id: string; distance: number } | null = null
    for (const seat of pickableSeatsRef.current) {
      if (seat.unavailable) continue
      const x = mvp[0] * seat.x + mvp[4] * seat.y + mvp[8] * seat.z + mvp[12]
      const y = mvp[1] * seat.x + mvp[5] * seat.y + mvp[9] * seat.z + mvp[13]
      const w = mvp[3] * seat.x + mvp[7] * seat.y + mvp[11] * seat.z + mvp[15]
      if (w <= 0) continue
      const sx = (x / w + 1) * 0.5 * width, sy = (1 - y / w) * 0.5 * height
      const distance = Math.hypot(px - sx, py - sy)
      if (distance < 30 * ratio && (!nearest || distance < nearest.distance)) nearest = { id: seat.id, distance }
    }
    if (nearest) onSeatClick(nearest.id)
  }
  return <div className="venue-canvas-wrap">{webglUnavailable && <div className="venue-webgl-fallback">This device or browser could not start WebGL. Try an updated browser with hardware acceleration enabled.</div>}<canvas ref={canvasRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => setDragging(false)} onWheel={(event) => { camera.current.distance = Math.max(9, Math.min(30, camera.current.distance + event.deltaY * 0.018)) }} aria-label={stadium ? 'Interactive 3D stadium model' : 'Interactive 3D cinema auditorium model'} /><div className="venue-canvas-hint">{interactiveSeats ? 'CLICK A SEAT TO SELECT · DRAG TO ROTATE · SCROLL TO ZOOM' : 'DRAG TO ROTATE · SCROLL TO ZOOM'}</div></div>
}


export default function VenueExplorerPage() {
  const { experienceId } = useParams<{ experienceId: string }>()
  const navigate = useNavigate()
  const experience = experiences.find(item => item.id === experienceId)
  const stadium = experience?.experienceType === 'stadium'
  const savedLayout = useMemo(() => getStudioLayout(), [])
  const zones = useMemo(() => savedLayout.zones.length ? savedLayout.zones : [{ id: 'default-zone', name: 'Premium', rows: 4, seatsPerRow: 12, color: '#a78bfa' }], [savedLayout])
  const sessions = experience?.id === 'sport-1' ? ['7:30 PM'] : ['10:15 AM', '1:30 PM', '4:45 PM', '8:00 PM']
  const [session, setSession] = useState(sessions[0])
  const [activeSection, setActiveSection] = useState(stadium ? 'North Stand' : (zones[0]?.name ?? 'Premium'))
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const rows = stadium ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['A', 'B', 'C', 'D', 'E', 'F']
  const columns = Array.from({ length: stadium ? 10 : 8 }, (_, index) => index + 1)
  const sections = stadium ? ['North Stand', 'South Stand', 'East Stand', 'West Stand'] : zones.map(zone => zone.name)
  const unavailable = new Set(['A3', 'A4', 'B6', 'C2', 'D7', 'E4', 'F1'])
  const sectionPrefix = activeSection.replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase() || 'A'
  const unavailableSeatIds = useMemo(() => stadium ? [...unavailable].map(id => `${sectionPrefix}-${id}`).concat(`${sectionPrefix}-A2`) : [...unavailable], [stadium, sectionPrefix])
  const seatId = (row: string, column: number) => stadium ? `${sectionPrefix}-${row}${column}` : `${row}${column}`
  const isUnavailable = (row: string, column: number) => unavailable.has(`${row}${column}`) || (stadium && (row === 'A' && column === 2))
  const toggleSeat = (id: string) => setSelectedSeats(current => current.includes(id) ? current.filter(seat => seat !== id) : current.length >= 8 ? current : [...current, id])
  const total = selectedSeats.length * (experience?.priceFrom ?? 0)

  if (!experience || (experience.experienceType !== 'cinema' && experience.experienceType !== 'stadium')) {
    return <PortalLayout portal="customer"><section className="venue-explorer-page"><h1>3D venue preview unavailable</h1><p>This experience does not have a cinema or stadium scene in this milestone.</p><Link to="/customer/discover">Back to discovery</Link></section></PortalLayout>
  }

  const proceedToCheckout = () => {
    if (!selectedSeats.length) return
    saveBookingDraft({
      category: experience.category,
      title: experience.title,
      venue: experience.venueName,
      schedule: `${experience.dateLabel} · ${session}`,
      details: [
        { label: stadium ? 'Stand' : 'Seating zone', value: activeSection },
        { label: 'Selected seats', value: selectedSeats.slice().sort().join(', ') },
        { label: 'Selection mode', value: '3D venue explorer + interactive seat map' },
      ],
      total,
      currency: 'INR',
    })
    navigate('/customer/checkout')
  }

  return <PortalLayout portal="customer">
    <section className="venue-explorer-page">
      <div className="venue-explorer-top"><div><span className="portal-eyebrow">VYBE IMMERSIVE / MILESTONE 11</span><h1>Explore. Choose. <span>Make it yours.</span></h1><p>{experience.venueName} · Interactive conceptual 3D model</p></div><Link className="venue-back-link" to={`/customer/experience/${experience.id}`}>← Back to booking</Link></div>
      <div className="venue-explorer-stage"><div className="venue-scene-toolbar"><span>{stadium ? 'STADIUM EXPLORER' : 'CINEMA EXPLORER'}</span><span className="venue-scene-status">{interactiveSeats ? '3D SEAT PICKING ENABLED' : 'LIVE 3D PREVIEW'}</span></div><VenueCanvas stadium={stadium} zones={zones} interactiveSeats activeSection={activeSection} selectedSeats={selectedSeats} unavailableSeatIds={unavailableSeatIds} onSeatClick={toggleSeat} /><div className="venue-3d-seat-legend"><span><i className="available" />Available</span><span><i className="selected" />Selected</span><span><i className="unavailable" />Unavailable</span></div><div className="venue-scene-footer"><span>Concept geometry · Not a surveyed venue</span><span>Drag to orbit · Scroll to zoom</span></div></div>
      <section className="venue-seat-booking">
        <div className="venue-seat-heading"><div><span className="portal-eyebrow">INTERACTIVE SEAT SELECTION</span><h2>Choose your spot</h2><p>Click a visible seat in the 3D venue to select it, or use the seat map below. Availability and prices are simulated.</p></div><span className="venue-demo-pill">DEMO INVENTORY</span></div>
        <div className="venue-seat-session"><label>Session / showtime<select value={session} onChange={event => { setSession(event.target.value); setSelectedSeats([]) }}>{sessions.map(item => <option key={item}>{item}</option>)}</select></label><div><small>PRICE PER SEAT</small><strong>₹{experience.priceFrom.toLocaleString('en-IN')}</strong></div></div>
        <div className="venue-section-picker"><span>{stadium ? 'SELECT A STAND' : 'SELECT A SEATING ZONE'}</span><div>{sections.map(section => <button type="button" key={section} className={activeSection === section ? 'active' : ''} onClick={() => { setActiveSection(section); setSelectedSeats([]) }}>{section}</button>)}</div></div>
        <div className="venue-seat-map">
          <div className="venue-seat-map-stage">{stadium ? 'FIELD / PITCH' : 'SCREEN'}</div>
          <div className="venue-seat-grid">{rows.map(row => <div className="venue-seat-row" key={row}><span>{row}</span>{columns.map(column => {
            const id = seatId(row, column)
            const blocked = isUnavailable(row, column)
            const chosen = selectedSeats.includes(id)
            return <button type="button" key={id} title={blocked ? `${id} unavailable (demo)` : `Select ${id}`} aria-label={`${id}${blocked ? ' unavailable' : chosen ? ' selected' : ' available'}`} disabled={blocked} className={blocked ? 'blocked' : chosen ? 'chosen' : ''} onClick={() => toggleSeat(id)}>{column}</button>
          })}</div>)}</div>
          <div className="venue-seat-legend"><span><i className="free" />Available</span><span><i className="picked" />Selected</span><span><i className="blocked" />Unavailable</span></div>
        </div>
        <div className="venue-seat-summary"><div><small>SELECTED ({selectedSeats.length}/8 MAX)</small><strong>{selectedSeats.length ? selectedSeats.slice().sort().join(', ') : 'Choose one or more seats'}</strong></div><div><small>DEMO TOTAL</small><strong>₹{total.toLocaleString('en-IN')}</strong></div></div>
        <button type="button" className="experience-continue venue-seat-continue" disabled={!selectedSeats.length} onClick={proceedToCheckout}>Continue to checkout <span>→</span></button>
        <p className="venue-seat-disclaimer">This selection is a local demonstration only. It does not reserve inventory or guarantee availability. The 3D model is illustrative, not a verified seat-view representation.</p>
      </section>
      <div className="venue-explorer-details"><div><span className="portal-eyebrow">WHAT YOU'RE SEEING</span><h2>{stadium ? 'Pitch, tiers and stands' : 'Screen, stage and seating zones'}</h2><p>{stadium ? 'Explore the field and surrounding seating tiers from different angles. The geometry is illustrative and is not a verified representation of the real venue.' : 'Explore a conceptual auditorium with a front screen and seating zones. Zone counts are based on the saved Studio layout; this is not a calibrated view from a real seat.'}</p></div><div className="venue-explorer-facts"><span><strong>{stadium ? '4' : zones.length}</strong><small>{stadium ? 'stand choices' : 'saved zones'}</small></span><span><strong>Orbit</strong><small>camera control</small></span><span><strong>Demo</strong><small>inventory status</small></span></div></div>
    </section>
  </PortalLayout>
}
