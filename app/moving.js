import { calm } from './core.js'
import { GRADIENTS, LAP, numbers, GLSL } from './gradients.js'

const VERT = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1); }`
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uBox,uHand; uniform float uWide,uSweep; ${GLSL}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 p=(gl_FragCoord.xy-uBox*.5)/max(uBox.y,uBox.x/uWide); float a=1.; if(uSweep<1.) a=smoothstep(0.,.5,mix(.35,2.5,uSweep)-length((p-vec2(.75,-.95))*vec2(1.,.92)));
 vec3 c=gradient(p+uHand); c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+7.3)-1.)*1.3/255.; o=vec4(c*a,a); }`
const glide = x => .5 - .5 * Math.cos(Math.PI * Math.min(1, x))

export function moving(box, { gradient = GRADIENTS[0], speed = 1, wide = 1.05, follow = false, shade } = {}) {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { antialias: false, alpha: true })
  if (!gl) return { start() {}, stop() {}, sweep() {}, clear() {} }
  canvas.className = 'moving'; canvas.ariaHidden = true; box.prepend(canvas)
  let u, raf = 0, last, now = 0, hand = [0, 0], reach = [0, 0], layers = gradient ? [{ gradient, k: 1 }] : [], looked = 0, pale

  function build() {
    const p = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s) }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return canvas.remove()
    gl.useProgram(p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    u = Object.fromEntries(['uG', 'uBox', 'uHand', 'uWide', 'uSweep'].map(n => [n, gl.getUniformLocation(p, n)]))
  }
  function draw() {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (!u || !w || !h) return
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.uBox, w, h); gl.uniform1f(u.uWide, wide); gl.uniform2f(u.uHand, ...hand)
    for (const l of layers) { gl.uniform1f(u.uSweep, glide(l.k)); gl.uniform1fv(u.uG, numbers(l.gradient, now)); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    if (shade && (calm || Math.abs(now - looked) > .4)) { looked = now; look(w, h, dpr) }
  }
  function look(w, h, dpr) {
    const px = new Uint8Array(4), spots = [-36, -12, 12, 36], light = spots.reduce((sum, x) => { gl.readPixels(w / 2 + x * dpr, h / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return sum + (px[0] * .3 + px[1] * .59 + px[2] * .11) / 255 }, 0) / spots.length
    const next = light > (pale ? .46 : .56); if (next !== pale) shade(pale = next)
  }
  function frame(t) {
    const dt = Math.min(.05, (t - (last ?? t)) / 1000); last = t; now = (now + dt * speed) % (LAP * 10)
    hand = hand.map((v, i) => v + (reach[i] - v) * (1 - Math.exp(-dt * 1.6)))
    layers.forEach(l => l.k = Math.min(1, l.k + dt / l.over)); layers = layers.slice(Math.max(0, layers.findLastIndex(l => l.k >= 1)))
    draw(); raf = requestAnimationFrame(frame)
  }
  const lean = e => reach = [(e.clientX / innerWidth - .5) * -.07, (e.clientY / innerHeight - .5) * .07], still = new ResizeObserver(draw)
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = undefined; still.disconnect(); removeEventListener('pointermove', lean) }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); u = null }); canvas.addEventListener('webglcontextrestored', () => { build(); draw() })
  build()
  return {
    stop,
    start() { stop(); if (calm) return still.observe(canvas); if (follow) addEventListener('pointermove', lean); raf = requestAnimationFrame(frame) },

    sweep(next, over = 3.8) { layers = [...layers.slice(-3), { gradient: next, over, k: calm || !over ? 1 : layers.length ? 0 : .22 }]; if (!layers[1]) now = 0; if (calm) draw() },

    clear() { layers = []; draw() },
  }
}
