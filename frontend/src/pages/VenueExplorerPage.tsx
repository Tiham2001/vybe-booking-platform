import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { experiences } from '../data/experiences'
import { getStudioLayout } from '../data/owner'

type Vec3 = [number, number, number]
type Box = { x: number; y: number; z: number; w: number; h: number; d: number; color: [number, number, number] }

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
function buildScene(stadium: boolean, zones: Array<{ rows: number; seatsPerRow: number; color: string }>) {
  const positions: number[] = [], colors: number[] = []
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
  }
  return { positions: new Float32Array(positions), colors: new Float32Array(colors) }
}

export function VenueCanvas({ stadium, zones }: { stadium: boolean; zones: Array<{ rows: number; seatsPerRow: number; color: string }> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dragging, setDragging] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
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
    const scene = buildScene(stadium, zones)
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
  }, [stadium, zones])
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => { setDragging(true); camera.current.lastX = event.clientX; camera.current.lastY = event.clientY; event.currentTarget.setPointerCapture(event.pointerId) }
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return
    const dx = event.clientX - camera.current.lastX, dy = event.clientY - camera.current.lastY
    camera.current.yaw += dx * 0.008
    camera.current.pitch = Math.max(0.18, Math.min(1.35, camera.current.pitch + dy * 0.006))
    camera.current.lastX = event.clientX; camera.current.lastY = event.clientY
  }
  return <div className="venue-canvas-wrap">{webglUnavailable && <div className="venue-webgl-fallback">This device or browser could not start WebGL. Try an updated browser with hardware acceleration enabled.</div>}<canvas ref={canvasRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => setDragging(false)} onPointerCancel={() => setDragging(false)} onWheel={(event) => { camera.current.distance = Math.max(9, Math.min(30, camera.current.distance + event.deltaY * 0.018)) }} aria-label={stadium ? 'Interactive 3D stadium model' : 'Interactive 3D cinema auditorium model'} /><div className="venue-canvas-hint">DRAG TO ROTATE · SCROLL TO ZOOM</div></div>
}

export default function VenueExplorerPage() {
  const { experienceId } = useParams<{ experienceId: string }>()
  const experience = experiences.find(item => item.id === experienceId)
  const stadium = experience?.experienceType === 'stadium'
  const savedLayout = getStudioLayout()
  const zones = savedLayout.zones.length ? savedLayout.zones : [{ rows: 4, seatsPerRow: 12, color: '#a78bfa' }]
  if (!experience || (experience.experienceType !== 'cinema' && experience.experienceType !== 'stadium')) {
    return <PortalLayout portal="customer"><section className="venue-explorer-page"><h1>3D venue preview unavailable</h1><p>This experience does not have a cinema or stadium scene in this milestone.</p><Link to="/customer/discover">Back to discovery</Link></section></PortalLayout>
  }
  return <PortalLayout portal="customer">
    <section className="venue-explorer-page">
      <div className="venue-explorer-top"><div><span className="portal-eyebrow">VYBE IMMERSIVE / MILESTONE 09</span><h1>Step inside <span>{stadium ? 'the stadium.' : 'the auditorium.'}</span></h1><p>{experience.venueName} · Interactive conceptual 3D model</p></div><Link className="venue-back-link" to={`/customer/experience/${experience.id}`}>← Back to booking</Link></div>
      <div className="venue-explorer-stage"><div className="venue-scene-toolbar"><span>{stadium ? 'STADIUM EXPLORER' : 'CINEMA EXPLORER'}</span><span className="venue-scene-status">LIVE 3D PREVIEW</span></div><VenueCanvas stadium={stadium} zones={zones} /><div className="venue-scene-footer"><span>Concept geometry · Not a surveyed venue</span><span>Camera: orbit</span></div></div>
      <div className="venue-explorer-details"><div><span className="portal-eyebrow">WHAT YOU'RE SEEING</span><h2>{stadium ? 'Pitch, tiers and stands' : 'Screen, stage and seating zones'}</h2><p>{stadium ? 'Explore the field and surrounding seating tiers from different angles. The current geometry is illustrative and is not a verified representation of Eden Gardens.' : 'Explore a conceptual auditorium with a front screen and tiered seating zones. Zone counts are based on the saved Studio layout; this is not a calibrated view from a real seat.'}</p></div><div className="venue-explorer-facts"><span><strong>{stadium ? '4' : zones.length}</strong><small>{stadium ? 'stand directions' : 'saved zones'}</small></span><span><strong>{stadium ? '360°' : 'Orbit'}</strong><small>camera control</small></span><span><strong>Demo</strong><small>geometry status</small></span></div></div>
      <div className="venue-explorer-actions"><Link to={`/customer/experience/${experience.id}`} className="experience-continue">Continue to booking <span>→</span></Link><p>Real-world venue scans, owner-uploaded models, selectable 3D seats and verified view-from-seat previews are planned for later milestones.</p></div>
    </section>
  </PortalLayout>
}
