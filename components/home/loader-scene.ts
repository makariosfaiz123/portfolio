import { program, smooth, span, type Uniforms } from "@/lib/gl";
import { COLS, F, M, ROWS, type Point } from "@/lib/mark";
import { OPEN } from "@/lib/stage";

/**
 * A wall of small steel blocks. The ones under the letters M and F come forward from left to right,
 * then the whole wall drops away from the middle and the page is behind it.
 *
 * Both letters sit exactly on the grid of blocks. Where a letter has a 45 degree edge, the block is
 * cut in two, so the edge is a straight line instead of a staircase.
 */
const CELL = 0.27;
const RISE = 1.12;
const DEPTH = 1.5;

/* ---------- blocks ---------- */

/** Moves every edge of a convex shape inwards. */
function inset(shape: Point[], by: number): Point[] {
  const n = shape.length;
  const lines = shape.map((a, i) => {
    const b = shape[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    return [nx, ny, nx * a[0] + ny * a[1] + by] as const;
  });
  return shape.map((_, i) => {
    const [a, b, c] = lines[(i + n - 1) % n];
    const [d, e, f] = lines[i];
    const k = a * e - b * d;
    return [(c * e - b * f) / k, (a * f - c * d) / k];
  });
}

/** x y z, nx ny nz, kind (0 block, 1 the dark plate behind it) */
function block(shape: Point[]) {
  const v: number[] = [];
  const face = (pts: number[][], n: number[], kind = 0) => {
    for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) v.push(...p, ...n, kind);
  };
  const bevel = 0.016;
  const rim = inset(shape, 0.0035);
  const top = inset(shape, 0.0035 + bevel);
  face(top.map(([x, y]) => [x, y, 0]), [0, 0, 1]);
  shape.forEach((a, i) => {
    const j = (i + 1) % shape.length;
    const b = shape[j];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = (b[1] - a[1]) / l;
    const ny = -(b[0] - a[0]) / l;
    const s = Math.SQRT1_2;
    face([[...top[i], 0], [...rim[i], -bevel], [...rim[j], -bevel], [...top[j], 0]], [nx * s, ny * s, s]);
    face([[...rim[i], -bevel], [...rim[i], -DEPTH], [...rim[j], -DEPTH], [...rim[j], -bevel]], [nx, ny, 0]);
  });
  face(inset(shape, -0.004).map(([x, y]) => [x, y, -DEPTH + 0.02]), [0, 0, 1], 1);
  return new Float32Array(v);
}

const H = CELL / 2;
const SQUARE = block([[-H, -H], [H, -H], [H, H], [-H, H]]);
const HALF = block([[-H, -H], [H, -H], [-H, H]]);

function inside(shape: Point[], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i];
    const [bx, by] = shape[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

function distance(x: number, y: number) {
  let d = 1e9;
  for (const shape of [M, F])
    shape.forEach(([ax, ay], i) => {
      const [bx, by] = shape[(i + 1) % shape.length];
      const dx = bx - ax;
      const dy = by - ay;
      const q = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      d = Math.min(d, Math.hypot(ax + dx * q - x, ay + dy * q - y));
    });
  return d * CELL;
}

/** Per block: x, y, belongs to a letter, distance to the letters, then two random numbers and a quarter turn. */
function wall(halfW: number, halfH: number) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const squares: number[] = [];
  const halves: number[] = [];
  const nx = Math.ceil((halfW / CELL - COLS / 2) + 2);
  const ny = Math.ceil((halfH / CELL - ROWS / 2) + 2);
  const lit = (x: number, y: number) => inside(M, x, y) || inside(F, x, y);
  for (let i = -nx; i < COLS + nx; i++)
    for (let j = -ny; j < ROWS + ny; j++) {
      const x = (i + 0.5 - COLS / 2) * CELL;
      const y = (j + 0.5 - ROWS / 2) * CELL;
      const d = distance(i + 0.5, j + 0.5);
      const a = rnd();
      const b = rnd();
      // which of the four corners (counter clockwise from bottom left) are inside a letter
      const c = [[0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.2, 0.8]].map(([u, w]) => lit(i + u, j + w));
      const n = c.filter(Boolean).length;
      const mid = lit(i + 0.5, j + 0.5);
      if (n === 4 || n === 0) squares.push(x, y, n ? 1 : 0, n ? 0 : d, a, b, 0);
      else {
        // A cut block. The corner opposite the diagonal decides how the two halves are turned.
        const odd = [0, 1, 2, 3].filter((k) => c[k] && !c[(k + 2) % 4]).find((k) => c[k] === c[(k + 1) % 4] || c[k] === c[(k + 3) % 4] || !mid || n === 1) ?? 0;
        halves.push(x, y, 1, 0, a, b, odd, x, y, 0, 0.02, b, a, (odd + 2) % 4);
      }
    }
  return { squares: new Float32Array(squares), halves: new Float32Array(halves), radius: Math.hypot((COLS / 2 + nx) * CELL, (ROWS / 2 + ny) * CELL) };
}

/* ---------- shaders ---------- */

const VERT = `
layout(location=0) in vec3 pos;layout(location=1) in vec3 nor;layout(location=2) in float kind;
layout(location=3) in vec4 A;layout(location=4) in vec3 B;
uniform mat4 view;uniform float t,far_;
out vec3 n,wp;out vec4 k;out vec3 q;out float gone;
float back(float x){float y=x-1.;return 1.+2.15*y*y*y+1.15*y*y;}
void main(){
  float a=B.z*1.5707963,c=cos(a),s=sin(a);mat2 R=mat2(c,s,-s,c);
  vec3 p=vec3(R*pos.xy,pos.z);n=vec3(R*nor.xy,nor.z);
  float on=A.z,start=.24+1.42*clamp((A.x+5.13)/10.26,0.,1.)+B.y*.17+(A.y+2.4)*.018,m=clamp((t-start)/.62,0.,1.);
  float up=smoothstep(0.,.8,m);
  float idle=.085*sin(A.x*1.05+t*2.3)*sin(A.y*1.25-t*1.7)*(1.-smoothstep(1.6,2.3,t));
  float push=.15*exp(-pow((t-start-.14)*5.,2.))*exp(-A.w*1.5);
  float z=(B.x-.5)*.05*(1.-on*up)+idle*(1.-on*up)+push*(1.-on);
  z=mix(z,${RISE.toFixed(2)},on*(m>0.?back(m):0.));
  float go=${OPEN.toFixed(2)}+length(A.xy)/far_*.66+B.y*.12,f=clamp((t-go)/.58,0.,1.),ready=smoothstep(go-.2,go,t);
  z+=-.32*ready*on+.08*ready*(1.-on)-f*f*9.;
  float size=1.-smoothstep(.3,1.,f);
  if(kind>.5)size=1.-smoothstep(0.,.3,f);
  wp=vec3(A.xy+p.xy*size,z+p.z*size);
  k=vec4(on*up,exp(-A.w/.2)*smoothstep(start-.1,start+.5,t),kind,exp(-pow((t-go)*6.,2.)));
  q=vec3(B.x-.5,B.y-.5,-pos.z);gone=f;
  gl_Position=size<.004?vec4(2.,2.,2.,1.):view*vec4(wp,1.);
}`;

const FRAG = `
precision highp sampler2DShadow;
in vec3 n,wp;in vec4 k;in vec3 q;in float gone;out vec4 o;
uniform vec3 eye,sky;uniform mat4 sun;uniform sampler2DShadow map;uniform float sweep,fade;
const vec3 L=normalize(vec3(-.52,.62,.78));
float lamp(vec2 p,vec2 c,vec2 h,float b){vec2 d=abs(p-c)-h;return (1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}
// Studio lamps hanging in front of the wall, seen in the metal.
float studio(vec3 r,vec3 p){
  float top=.5+.5*r.y,a=.035+.10*top*top;
  if(r.z>.02){vec2 h=p.xy+r.xy*((15.-p.z)/r.z);
    a+=.86*lamp(h,vec2(-10.,12.),vec2(9.,5.),10.)+.26*lamp(h,vec2(17.,2.),vec2(2.5,12.),6.);
    vec2 w=vec2(h.x*.94+h.y*.34,0.);a+=1.9*lamp(w,vec2(sweep,0.),vec2(.5,1.),2.6);}
  a+=.7*lamp(vec2(r.x*10.,r.y*10.),vec2(-7.,5.),vec2(3.),4.)*(1.-r.z*r.z);
  return a;}
float shade(vec3 p,vec3 nn){
  vec3 s=(sun*vec4(p+nn*.018,1.)).xyz*.5+.5;if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998))))return 1.;
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,l=0.;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
  for(int i=0;i<10;i++){float f=float(i)+.5;float g=f*2.39996;l+=texture(map,vec3(s.xy+R*vec2(cos(g),sin(g))*sqrt(f/10.)*.0085,s.z-.0012));}
  return l*.1;}
void main(){
  float up=k.x,top=step(.9,n.z);
  vec3 N=normalize(n+vec3(q.xy,0.)*top*mix(.075,.026,up)),V=normalize(eye-wp),R=reflect(-V,N);
  float sh=shade(wp,n),lit=max(dot(N,L),0.)*sh,fr=pow(1.-max(dot(N,V),0.),5.);
  float hole=smoothstep(.9,0.,q.z)*.75+.25;                     // darker further down the gaps
  float deep=mix(1.,hole*hole,1.-top);if(n.z>.3&&n.z<.9)deep=mix(.8,1.,up);
  
  float env=studio(R,wp);
  vec3 wall=vec3(.017,.0165,.0225)*(.55+lit*1.5)+vec3(.105,.103,.125)*env*(.30+.7*sh)*(1.+fr*3.);
  vec3 bright=vec3(.50,.495,.55)*(.10+lit*.50)+vec3(.66,.65,.71)*env*(.5+.5*sh)*(1.-.10*clamp(.4-wp.y*.3,0.,1.));
  vec3 c=mix(wall*(1.-.45*k.y),bright,up)*deep;
  vec3 violet=vec3(.30,.10,1.);                                // a thin light under the letters
  c+=violet*(1.-up)*top*k.y*k.y*.045;
  c+=violet*up*(1.-top)*exp(-max(wp.z,0.)*5.2)*.20;
  c+=vec3(.42,.32,.90)*k.w*mix(.012,.05,up);
  if(k.z>.5)c=vec3(.0035,.003,.0055)+violet*k.y*.05;
  c*=fade;
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
  c=mix(c,sky,smoothstep(.08,.62,gone));                  // the page is bright: falling blocks fade into its light
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  o=vec4(c+(grain-.5)/255.,1.);
}`;

const DARK = `out vec4 o;void main(){o=vec4(1.);}`;

/* ---------- matrices, column major ---------- */

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
function look(eye: V3, at: V3): number[] {
  const z = unit(sub(eye, at));
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
}
function times(a: number[], b: number[]) {
  const m = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) m[c * 4 + r] += a[i * 4 + r] * b[c * 4 + i];
  return m;
}
const lens = (halfH: number, aspect: number, dist: number, near: number, far: number) => {
  const f = dist / halfH;
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
};
const flat = (w: number, h: number, near: number, far: number) => [1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1];

/* ---------- scene ---------- */

const DIST = 37;
const eyeAt = (t: number): V3 => {
  // The camera starts lower and further to the side, and comes round slowly while the letters form.
  const k = smooth(span(t, 0, 4.2));
  const yaw = -0.3 + 0.13 * k;
  const pitch = -0.41 + 0.13 * k;
  return [Math.sin(yaw) * Math.cos(pitch) * DIST, Math.sin(pitch) * DIST, Math.cos(yaw) * Math.cos(pitch) * DIST];
};

/** How far the wall has to reach, sideways and up, to fill the screen from both ends of the camera's path. */
function reach(halfH: number, aspect: number) {
  let x = 0;
  let y = 0;
  for (const t of [0, 9]) {
    const eye = eyeAt(t);
    const z = unit(eye);
    const r = unit(cross([0, 1, 0], z));
    const u = cross(z, r);
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const d = [0, 1, 2].map((i) => -z[i] * DIST + r[i] * sx * halfH * aspect + u[i] * sy * halfH);
        const k = -(eye[2] + 1) / d[2];
        x = Math.max(x, Math.abs(eye[0] + d[0] * k));
        y = Math.max(y, Math.abs(eye[1] + d[1] * k));
      }
  }
  return [x + 0.6, y + 0.6] as const;
}

export type Scene = {
  draw(t: number): void;
  /** Half the resolution from now on, for phones that cannot keep up. */
  ease(): void;
  dispose(): void;
};

export function createScene(canvas: HTMLCanvasElement, sky: readonly number[] = [0.955, 0.953, 0.968]): Scene | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const paint = program(gl, VERT, FRAG);
  const cast = program(gl, VERT, DARK);

  const buffers: WebGLBuffer[] = [];
  const arrays: WebGLVertexArrayObject[] = [];
  const buffer = (data: Float32Array) => {
    const b = gl.createBuffer()!;
    buffers.push(b);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  };
  const attr = (at: number, size: number, stride: number, offset: number, each = 0) => {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(at, each);
  };
  let sets: { vao: WebGLVertexArrayObject; verts: number; count: number }[] = [];
  let far = 9;

  const SIZE = 1536;
  const shadow = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shadow);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
  for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0);
  gl.drawBuffers([gl.NONE]);
  const sun = times(flat(7.2, 5.4, 2, 30), look([-7.6, 9.1, 11.4], [0, 0, 0]));

  let halfH = 5;
  let aspect = 1;
  let built = "";
  let scale = 1;
  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.8e6 / (w * h))) * scale;
    const W = Math.round(w * dpr);
    const Hh = Math.round(h * dpr);
    if (built === W + "x" + Hh) return;
    built = W + "x" + Hh;
    canvas.width = W;
    canvas.height = Hh;
    aspect = w / h;
    halfH = Math.max(9.4, 12.6 / aspect) / 2;
    const { squares, halves, radius } = wall(...reach(halfH, aspect));
    far = radius;
    arrays.splice(0).forEach((a) => gl.deleteVertexArray(a));
    buffers.splice(0).forEach((b) => gl.deleteBuffer(b));
    sets = [[SQUARE, squares] as const, [HALF, halves] as const].map(([shape, each]) => {
      const vao = gl.createVertexArray()!;
      arrays.push(vao);
      gl.bindVertexArray(vao);
      buffer(shape);
      attr(0, 3, 7, 0);
      attr(1, 3, 7, 3);
      attr(2, 1, 7, 6);
      buffer(each);
      attr(3, 4, 7, 0, 1);
      attr(4, 3, 7, 4, 1);
      return { vao, verts: shape.length / 7, count: each.length / 7 };
    });
  };
  const run = (u: Uniforms, view: Float32Array, t: number) => {
    gl.uniformMatrix4fv(u.view, false, view);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.far_, far);
    for (const s of sets) {
      gl.bindVertexArray(s.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, s.verts, s.count);
    }
  };

  return {
    draw(t) {
      fit();
      gl.enable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, SIZE, SIZE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(cast.p);
      run(cast.u, sun, t);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(paint.p);
      const eye = eyeAt(t);
      const { u } = paint;
      gl.uniform3fv(u.eye, eye);
      gl.uniform3fv(u.sky, sky);
      gl.uniformMatrix4fv(u.sun, false, sun);
      gl.uniform1i(u.map, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, shadow);
      gl.uniform1f(u.sweep, -24 + 60 * smooth(span(t, 1.75, 1.5)));
      gl.uniform1f(u.fade, smooth(span(t, 0, 0.45)));
      run(u, times(lens(halfH, aspect, DIST, 20, 70), look(eye, [0, 0, 0.3])), t);
    },
    ease() {
      scale = 0.5;
    },
    dispose() {
      arrays.forEach((a) => gl.deleteVertexArray(a));
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteTexture(shadow);
      gl.deleteFramebuffer(target);
      gl.deleteProgram(paint.p);
      gl.deleteProgram(cast.p);
    },
  };
}
