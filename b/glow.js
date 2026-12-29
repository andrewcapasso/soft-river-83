INK.white ??= '#FFFFFF'
const VERIFIED = { ground: 'white', petals: [
  petal([0.465, -0.192], -66.468, 1.235, 0.464, [0.117, 0.012], 0, [0.038, -0.352], [0.851, 0.972], ['fuscia2', 'fuscia1', 'yellow', 'yellow'], [0.33, 0.622, 1.324, 1.855], { turn: 1.6, x: 0.035, y: 0.012, grow: -0.03, flow: 0.1, late: 0 }),
  petal([-0.228, 0.607], 124.831, 1.991, 0.207, [0.148, 0.13], 0, [-0.261, -0.351], [0.986, 1.594], ['white', 'white', 'white', 'white'], [0.418, 0.595, 0.789, 1.142], { turn: 2, x: 0.03, y: 0.015, grow: 0.02, flow: 0, late: 0.75 }),
  petal([0.158, 0.553], 38.407, 2.317, 1.133, [0.325, 0.433], 1, [0.255, 0.018], [0.859, 0.957], ['yellow', 'yellow', 'white', 'white'], [0.981, 1.07, 1.633, 1.71], { turn: 4, x: 0.035, y: 0.03, grow: 0.03, flow: 0.05, late: 0.55 })] }
export function glow(canvas, calm) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true }); if (!gl) return { start() {}, stop() {} }
  const p = gl.createProgram(), add = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + source); gl.compileShader(s); gl.attachShader(p, s) }
  add(gl.VERTEX_SHADER, 'void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1); }')
  add(gl.FRAGMENT_SHADER, `out vec4 o; uniform vec2 uBox; uniform float uSweep; ${GLSL}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 p=(gl_FragCoord.xy-uBox*.5)/max(uBox.y,uBox.x/1.05); float a=uSweep<1.?smoothstep(0.,.5,mix(.35,2.5,uSweep)-length((p-vec2(.75,-.95))*vec2(1.,.92))):1.; vec3 c=gradient(p); c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+7.3)-1.)*1.3/255.; o=vec4(c*a,a); }`)
  gl.linkProgram(p); gl.useProgram(p); const u = n => gl.getUniformLocation(p, n), G = u('uG[0]'), box = u('uBox'), sweep = u('uSweep'); let raf = 0, begun
  const draw = (t, k) => { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (!w) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(box, w, h); gl.uniform1f(sweep, k); gl.uniform1fv(G, numbers(VERIFIED, t)); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  const frame = now => { begun ??= now; const t = (now - begun) / 1000, k = Math.min(1, .22 + t / 1.9); draw(t, .5 - .5 * Math.cos(Math.PI * k)); raf = requestAnimationFrame(frame) }
  return { start(done) { this.stop(); begun = done ? performance.now() - 4000 : undefined; calm ? draw(0, 1) : raf = requestAnimationFrame(frame) }, stop() { cancelAnimationFrame(raf); raf = 0 } }
}
