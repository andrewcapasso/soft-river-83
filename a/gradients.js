const INK = { black: '#182F2F', blue: '#3E4BF3', blue1: '#E6ECFD', blue2: '#F6F8FF', fuscia: '#E91FFF', fuscia1: '#F7AAFF', fuscia2: '#FDE7FF', orange: '#FE9400', orange1: '#FFDECD', orange2: '#FFF0E8', yellow: '#FFDB01' };
const petal = (at, turn, long, wide, edge, melt, from, reach, colors, stops, drift = {}) => ({ at, turn, long, wide, edge, melt, from, reach, colors, stops, drift: { turn: 9, x: .05, y: .05, grow: .04, flow: .05, late: 0, ...drift } });
const NONE = petal([0, -9], 0, 1, .3, [.1, .1], 0, [0, 0], [1, 1], ['black', 'black', 'black', 'black'], [0, .3, .6, 1]);
const GRADIENTS = [
  { ground: 'black', petals: [ // 02, the sign-in one. At rest it is MetaLab's own panel (product 1662:4273)
    petal([.01, -1.22], 15, 2.4, .77, [.05, .05], 1, [-.243, .33], [1.0, 1.5], ['black', 'black', 'blue', 'blue1'], [0, .05, .36, .66], { turn: 5, x: .04, y: .04, grow: .02, flow: .035 }),
    petal([.32, -1.71], 8, 2.2, .69, [.035, .05], 1, [.236, .541], [1.0, .73], ['blue', 'blue', 'blue1', 'fuscia1'], [0, .5, .73, 1.0], { turn: 6, x: .04, y: .04, grow: .02, flow: .06, late: .3 }), NONE] },
  { ground: 'black', petals: [ // 01
    petal([-.62, .52], 118, 1.75, .74, [.05, .30], 1, [0, .0], [.95, 1.0], ['black', 'fuscia', 'orange', 'orange2'], [.02, .44, .82, 1.08], { turn: 9 }),
    petal([.18, -1.0], -34, 1.75, .56, [.02, .07], 0, [0, 0], [.72, 1.1], ['black', 'fuscia', 'orange', 'orange2'], [.06, .44, .74, 1.0], { turn: 8, late: .4 }), NONE] },
  { ground: 'orange1', petals: [ // 03
    petal([-.02, .30], -112, 1.5, .95, [.10, .34], 1, [0, 0], [.72, 1.2], ['black', 'blue', 'orange1', 'orange2'], [.02, .42, .82, 1.1], { turn: 10 }),
    petal([.26, -.86], 8, 1.85, .56, [.012, .13], 0, [0, .0], [.66, 1.25], ['black', 'blue', 'orange1', 'orange2'], [.10, .42, .80, 1.05], { turn: 9, late: .45, flow: .07 }), NONE] },
  { ground: 'black', petals: [ // 04
    petal([-.40, -.04], 44, 1.75, .46, [.02, .16], 1, [0, 0], [.80, 1.0], ['black', 'fuscia', 'orange2', 'fuscia1'], [.08, .56, .84, 1.05], { turn: 6 }),
    petal([-.36, -.24], 104, 1.7, .42, [.014, .12], 1, [0, 0], [.76, 1.0], ['black', 'fuscia', 'orange2', 'fuscia1'], [.10, .50, .80, 1.0], { turn: 6, late: .3 }),
    petal([-.34, -.26], -146, 1.0, .34, [.03, .16], 1, [0, 0], [1.0, 1.0], ['black', 'fuscia', 'fuscia1', 'fuscia1'], [.10, .70, 1.0, 1.2], { turn: 10, late: .65 })] },
  { ground: 'black', petals: [ // 05
    petal([.36, .46], -118, 1.75, .74, [.06, .34], 0, [0, 0], [.88, 1.05], ['black', 'orange', 'fuscia1', 'blue1'], [.04, .46, .80, 1.05], { turn: 9 }),
    petal([.66, -.92], -44, 1.9, .60, [.012, .20], 0, [.0, .02], [.92, 1.2], ['orange', 'orange', 'fuscia1', 'blue1'], [.0, .22, .56, .86], { turn: 10, late: .4, flow: .08 }), NONE] },
  { ground: 'black', petals: [ // 06
    petal([.72, -.78], -32, 2.15, .74, [.012, .20], 0, [.0, .10], [.72, 1.25], ['orange', 'orange', 'fuscia', 'fuscia2'], [.0, .16, .50, .96], { turn: 8, flow: .08 }),
    petal([-.30, .04], -22, 1.0, .46, [.02, .20], 1, [0, 0], [.86, 1.1], ['black', 'orange', 'orange', 'fuscia'], [.08, .66, .84, 1.2], { turn: 12, late: .45 }), NONE] },
  { ground: 'black', petals: [ // 07
    petal([-.56, -.70], 38, 2.0, .66, [.02, .22], 1, [0, 0], [.92, 1.1], ['black', 'orange', 'yellow', 'blue1'], [.08, .46, .72, 1.0], { turn: 8 }),
    petal([.62, .58], -140, 1.45, .46, [.014, .16], 1, [0, 0], [.94, 1.1], ['black', 'orange', 'yellow', 'blue1'], [.10, .48, .74, 1.02], { turn: 10, late: .4 }), NONE] },
  { ground: 'black', petals: [ // 08
    petal([.50, .62], -156, 1.95, .78, [.04, .24], 1, [0, 0], [.86, 1.1], ['black', 'blue', 'orange', 'orange1'], [.06, .42, .78, 1.02], { turn: 8 }),
    petal([-.72, -.74], 58, 1.75, .44, [.012, .15], 0, [0, 0], [.92, 1.1], ['black', 'blue', 'orange', 'orange1'], [.08, .44, .74, .98], { turn: 10, late: .45 }), NONE] },
  { ground: 'black', petals: [ // 09
    petal([-.52, .66], 138, 2.0, .62, [.03, .20], 1, [0, 0], [.90, 1.1], ['black', 'fuscia', 'fuscia', 'fuscia2'], [.10, .50, .64, 1.02], { turn: 9 }),
    petal([-.10, -1.02], 26, 1.55, .50, [.012, .14], 1, [0, 0], [.86, 1.1], ['black', 'orange', 'yellow', 'fuscia2'], [.10, .42, .62, 1.0], { turn: 9, late: .4 }), NONE] },
  { ground: 'blue2', petals: [ // 10, the light one
    petal([.50, .78], -150, 2.1, .78, [.05, .30], 1, [0, 0], [.92, 1.2], ['black', 'blue', 'blue1', 'orange2'], [.0, .24, .58, .95], { turn: 8 }),
    petal([-.74, -1.02], 40, 2.3, .66, [.02, .16], 1, [0, 0], [.70, 1.2], ['orange', 'yellow', 'orange2', 'blue1'], [.0, .30, .70, 1.0], { turn: 10, late: .45 }), NONE] },
];
const BUTTON = { ground: 'night', petals: [petal([2.9, -2], 0, 6, 2.7, [.5, .8], 1, [0, .5], [.39, 1.3], ['blue', 'blue', 'night', 'night'], [0, .12, .85, 1], { turn: 9, x: .5, y: .25, grow: 0, flow: .1 }), petal([-3.5, -3.6], 0, 6, 2.6, [.5, .8], 1, [0, .5], [.33, 1.4], ['dusk', 'dusk', 'night', 'night'], [0, .1, .9, 1], { turn: 9, x: .4, grow: 0, late: .5, flow: .1 }), NONE] };
INK.night = '#050909'; INK.dusk = '#34356A';
const DARK_LOGO = [1, 2, 4, 6, 7, 8, 9]; // these are pale in the middle, so the logo turns off-black
const LAP = 22; // seconds for one full, seamless drift
const TAU = Math.PI * 2, hex = c => [1, 3, 5].map(i => parseInt(INK[c].slice(i, i + 2), 16) / 255);
function numbers(g, t) { const o = [...hex(g.ground)]; for (const p of g.petals) { const d = p.drift, a = TAU * (t / LAP + d.late), s = Math.sin(a), c = Math.cos(a), s2 = Math.sin(2 * a + 1.3), k = 1 + d.grow * Math.sin(a + 2); o.push(p.at[0] + d.x * c, p.at[1] + d.y * s2 * .7, (p.turn + d.turn * s + d.turn * .22 * s2) * Math.PI / 180, p.long * k, p.wide * k, p.edge[0], p.edge[1], p.melt, p.from[0], p.from[1], p.reach[0], p.reach[1], ...p.stops.map((q, i) => q + d.flow * Math.sin(a + 2.6 - i * .5) * (i ? 1 : .4)), ...p.colors.flatMap(hex)); } return o; }
const SIZE = 3 + 28 * 3;
const GLSL = `uniform float uG[${SIZE}];
vec3 pc(int o,int i){ return vec3(uG[o+16+i*3],uG[o+17+i*3],uG[o+18+i*3]); }
vec3 gradient(vec2 p){ vec3 col=vec3(uG[0],uG[1],uG[2]);
 for(int n=0;n<3;n++){ int o=3+n*28; vec2 q=p-vec2(uG[o],uG[o+1]); float a=uG[o+2],L=uG[o+3],W=uG[o+4],c=cos(a),s=sin(a); q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
  float R=(W*W+L*L*.25)/(2.*W); vec2 m=vec2(R-W,L*.5); float d=max(length(q-m)-R,length(q-vec2(-m.x,m.y))-R);
  float along=clamp(q.y/L,0.,1.), melt=mix(uG[o+5],uG[o+6],smoothstep(0.,1.,mix(1.-along,along,uG[o+7]))), on=1./(1.+exp(clamp(d/melt*3.4,-30.,30.)));
  vec2 g=(q-vec2(uG[o+8],uG[o+9])*L)/L/vec2(uG[o+10]*uG[o+11]*.62,uG[o+10]); float t=length(g); vec3 k=pc(o,0);
  for(int i=1;i<4;i++){ float u=clamp((t-uG[o+11+i])/max(uG[o+12+i]-uG[o+11+i],.001),0.,1.); k=mix(k,pc(o,i),mix(u,u*u*(3.-2.*u),.65)); }
  col=mix(col,k,on); }
 return col; }`;

INK.white = '#FFFFFF';
const VERIFIED = { ground: 'white', petals: [
  petal([0.465, -0.192], -66.468, 1.235, 0.464, [0.117, 0.012], 0, [0.038, -0.352], [0.851, 0.972], ['fuscia2', 'fuscia1', 'yellow', 'yellow'], [0.33, 0.622, 1.324, 1.855], { turn: 1.6, x: 0.035, y: 0.012, grow: -0.03, flow: 0.1, late: 0 }),
  petal([-0.228, 0.607], 124.831, 1.991, 0.207, [0.148, 0.13], 0, [-0.261, -0.351], [0.986, 1.594], ['white', 'white', 'white', 'white'], [0.418, 0.595, 0.789, 1.142], { turn: 2, x: 0.03, y: 0.015, grow: 0.02, flow: 0, late: 0.75 }),
  petal([0.158, 0.553], 38.407, 2.317, 1.133, [0.325, 0.433], 1, [0.255, 0.018], [0.859, 0.957], ['yellow', 'yellow', 'white', 'white'], [0.981, 1.07, 1.633, 1.71], { turn: 4, x: 0.035, y: 0.03, grow: 0.03, flow: 0.05, late: 0.55 })] };

export { VERIFIED, GRADIENTS, BUTTON, DARK_LOGO, LAP, numbers, GLSL }
