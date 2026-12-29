import { GRADIENTS, numbers, GLSL } from './gradients.js'

const VERT = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1); }`
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uPage,uAxes; uniform float uEdge,uMelt,uLift,uGlow,uTime,uDpr,uVeil; ${GLSL}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 px=vec2(gl_FragCoord.x,uPage.y-gl_FragCoord.y), m=px-uPage*.5; vec3 c=gradient(vec2(m.x,-m.y)/max(uPage.y,uPage.x/1.25)-vec2(uLift,uLift*.8));
 vec2 q=(px-vec2(uPage.x+.05*uPage.y,-.10*uPage.y))/uPage.y*uAxes; float turn=atan(q.y,-q.x), edge=uEdge+.05*uEdge*sin(turn*2.4-.6)+.010*sin(uTime*.41+turn), t=(edge-length(q))/uMelt, on=smoothstep(0.,.30,t);
 float lit=smoothstep(.60,.80,dot(c,vec3(.3,.5,.2))); c=mix(mix(vec3(.243,.294,.953),c,lit),c,smoothstep(.60,1.1,t)); c=mix(mix(vec3(.969,.667,1.),c,lit*.75),c,smoothstep(.34,.82,t)); c=mix(vec3(.945,.925,1.),c,smoothstep(.12,.50,t)); c=mix(vec3(1.),c,mix(on,1.,uVeil));
 vec2 g=(px-vec2(uPage.x-50.*uDpr,-70.*uDpr))/(vec2(520.,540.)*uDpr); float r=length(g)+.02*sin(uTime*.5); vec3 k=mix(vec3(.988,.804,.761),vec3(.973,.827,.941),smoothstep(.16,.40,r)); k=mix(k,vec3(.937,.914,1.),smoothstep(.36,.62,r)); k=mix(k,vec3(1.),smoothstep(.55,1.,r)); c=mix(c,min(c,k),uGlow);
 c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+7.3)-1.)*1.3/255.; float a=mix(1.,on,uVeil); o=vec4(c*a,a); }`

export function corner(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true }); if (!gl) return
  let u, far, asked = 0
  function build() {
    const p = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s) }
    gl.linkProgram(p); gl.useProgram(p); far = gl.createBuffer(); asked = 0
    u = Object.fromEntries(['uG[0]', 'uPage', 'uAxes', 'uEdge', 'uMelt', 'uLift', 'uGlow', 'uTime', 'uDpr', 'uVeil'].map(n => [n, gl.getUniformLocation(p, n)]))
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); u = null }); canvas.addEventListener('webglcontextrestored', build)
  build()
  return {
    draw({ axes, time, ...rest }) {
      if (!u) return
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1fv(u['uG[0]'], numbers(GRADIENTS[0], time)); gl.uniform2f(u.uPage, canvas.width, canvas.height); gl.uniform2f(u.uAxes, ...axes); gl.uniform1f(u.uTime, time)
      for (const k in rest) gl.uniform1f(u['u' + k[0].toUpperCase() + k.slice(1)], rest[k])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    ask(spots) {
      if (!u) return
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, far); gl.bufferData(gl.PIXEL_PACK_BUFFER, spots.length * 4, gl.STREAM_READ)
      spots.forEach(([x, y], i) => gl.readPixels(x, canvas.height - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, i * 4)); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); asked = spots.length
    },
    read() {
      if (!u || !asked) return
      const d = new Uint8Array(asked * 4); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, far); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, d); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null)
      return Array.from({ length: asked }, (_, i) => (d[i * 4] * .3 + d[i * 4 + 1] * .5 + d[i * 4 + 2] * .2) / 255)
    },
  }
}
