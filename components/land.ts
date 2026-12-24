import { edges, toneAt } from "@/lib/bands";
import { program, SCREEN } from "@/lib/gl";
import { currentTheme, THEME_EVENT } from "@/lib/theme";
import { tint } from "@/lib/tint";

/**
 * The ground under the whole site: a landscape cut out of sheets of paper, with height lines between the steps.
 * One fixed canvas, one shader. It scrolls a little slower than the page, rises under the pointer,
 * changes tone where a section does, and at the end of the page it rises into the letters of the name.
 */
const FRAG = `
in vec2 uv;out vec4 o;
uniform vec2 size,ptr,edge;uniform float t,y,lift,dpr,first,rise,spotK,tintK,day;
uniform vec3 base[2],high[2],low[2],ink[2],lamp[2],spotC,tint;uniform vec2 inkA[2];
uniform vec4 spot,box;uniform vec2 face;uniform sampler2D word;
vec3 m3(vec3 x){return x-floor(x/289.)*289.;}vec4 m4(vec4 x){return x-floor(x/289.)*289.;}vec4 pm(vec4 x){return m4((x*34.+1.)*x);}
float sn(vec3 v){const vec2 C=vec2(1./6.,1./3.);vec3 i=floor(v+dot(v,C.yyy)),x0=v-i+dot(i,C.xxx),g=step(x0.yzx,x0.xyz),l=1.-g,i1=min(g,l.zxy),i2=max(g,l.zxy),x1=x0-i1+C.x,x2=x0-i2+C.y,x3=x0-.5;i=m3(i);
vec4 p=pm(pm(pm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));vec3 ns=vec3(.285714285714,-.928571428571,.142857142857);
vec4 j=p-49.*floor(p*ns.z*ns.z),x_=floor(j*ns.z),y_=floor(j-7.*x_),x=x_*ns.x+ns.yyyy,yy=y_*ns.x+ns.yyyy,h=1.-abs(x)-abs(yy),b0=vec4(x.xy,yy.xy),b1=vec4(x.zw,yy.zw),s0=floor(b0)*2.+1.,s1=floor(b1)*2.+1.,sh=-step(h,vec4(0.)),a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w);vec4 nm=1.79284291400159-.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));p0*=nm.x;p1*=nm.y;p2*=nm.z;p3*=nm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m*=m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=vec2(uv.x*size.x,(1.-uv.y)*size.y);           // css pixels from the top left
  vec2 q=(p+vec2(0.,y))/640.;
  float h=sn(vec3(q,t))*.7+sn(vec3(q*2.1+7.3,t*1.3+4.))*.2;
  float shore=h;                                         // the edge between two tones follows the land, not the pointer
  vec2 d=(p-ptr)/250.;float near=lift*exp(-dot(d,d));h+=near*.26;
  float w=0.,fall=0.;
  if(rise>.001){vec2 b=(p-box.xy)/box.zw;if(all(greaterThan(b,vec2(0.)))&&all(lessThan(b,vec2(1.)))){vec2 k=texture(word,b).rg*rise;w=k.r;fall=fract((p.y-face.x)/face.y);h=mix(h,h*.22-.15,k.g)+k.g*.62+k.r*.42;}}
  float L=h*2.6+3.;                                      // one unit is one sheet, four lines to a sheet
  vec2 g=vec2(dFdx(L),-dFdy(L))*dpr;float gd=max(length(g),1e-4);vec2 n=g/gd;
  float b=floor(L),f=L-b,up=(1.-f)/gd,dn=f/gd;         // distance to the sheet above and to our own edge, css pixels
  float yy=p.y+shore*24.,aa=.8/dpr,night=first;
  night=mix(night,1.-night,smoothstep(edge.x-aa,edge.x+aa,yy));night=mix(night,1.-night,smoothstep(edge.y-aa,edge.y+aa,yy));
  float s=.5+.5*dot(n,normalize(vec2(-.6,-.8)));         // light from the top left
  float ev=clamp((b-.6)/4.4,0.,1.);
  vec3 B=mix(base[0],base[1],night),H=mix(high[0],high[1],night),D=mix(low[0],low[1],night),K=mix(ink[0],ink[1],night),A=mix(lamp[0],lamp[1],night);vec2 a2=mix(inkA[0],inkA[1],night);
  vec3 c=ev<.5?mix(D,B,ev*2.):mix(B,H,ev*2.-1.);
  float calm=0.;
  if(spotK>.001){vec2 e=(p-spot.xy)/spot.zw;float r=dot(e,e);calm=spotK*exp(-r*1.15);c=mix(c,spotC,calm);}
  c=mix(c,mix(mix(c,tint,.13),c*mix(vec3(1.),tint*1.06,.5),day),tintK*(1.-night));   // like coloured light by day, a faint glow by night
  float sh=exp(-up/(3.+13.*s))*(.18+.82*s)*(1.-calm*.75);
  c=mix(c,D*mix(.86,.45,night),sh*mix(.42,.6,night));    // the sheet above throws a soft shadow
  c+=(H-B)*exp(-dn/1.3)*(1.-s)*mix(.9,1.5,night)*(1.-calm);   // and our own edge catches the light
  float hl=L*4.,k=floor(hl+.5),e1=abs(hl-k)/(gd*4.),step_=1.-step(.5,mod(k,4.));
  float lw=mix(.42,.7,step_),la=(1.-smoothstep(lw-aa*.7,lw+aa*.7,e1))*mix(a2.x,a2.y,step_)*smoothstep(.0012,.006,gd*4.)*(1.-calm*.8);
  c=mix(c,mix(K,A,clamp(near*1.5+w*.9,0.,1.)),clamp(la*(1.+near*3.2+w*1.6),0.,.95));
  c=mix(c,A,near*.05);
  c=mix(c,mix(A,mix(B,A,.3),smoothstep(.22,.92,fall)),smoothstep(.42,.6,w));
  o=vec4(c+(hash(gl_FragCoord.xy)-.5)/200.,1.);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

type Sheet = { base: string; high: string; low: string; ink: string; lamp: string; inkA: [number, number] };
const NIGHT: Sheet = { base: "#0f0c1b", high: "#1b1630", low: "#090710", ink: "#b9b0e6", lamp: "#a88dff", inkA: [0.09, 0.2] };
const looks: Record<"light" | "dark", { paper: Sheet; night: Sheet; spot: string }> = {
  light: {
    paper: { base: "#e6e3f0", high: "#f3f1f9", low: "#d3cee4", ink: "#4a3a86", lamp: "#6338e0", inkA: [0.12, 0.26] },
    night: NIGHT,
    spot: "#ffffff",
  },
  dark: {
    paper: { base: "#1a1430", high: "#2a2149", low: "#110d21", ink: "#b3a2f2", lamp: "#b59dff", inkA: [0.1, 0.22] },
    night: NIGHT,
    spot: "#54419a",
  },
};

/** Running average over `n` numbers, `step` apart, for each of `rows` lines that start `next` apart. */
function average(a: Float32Array, n: number, rows: number, r: number, step: number, next: number) {
  const line = new Float32Array(n);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < n; i++) line[i] = a[j * next + i * step];
    let sum = 0;
    for (let i = -r; i <= r; i++) sum += line[Math.min(n - 1, Math.max(0, i))];
    for (let i = 0; i < n; i++) {
      a[j * next + i * step] = sum / (2 * r + 1);
      sum += line[Math.min(n - 1, i + r + 1)] - line[Math.max(0, i - r)];
    }
  }
}

export type Ground = { dispose(): void };

export function createGround(canvas: HTMLCanvasElement): Ground | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const { p, u } = program(gl, SCREEN, FRAG);
  gl.useProgram(p);
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const paint = () => {
    const look = looks[currentTheme()];
    [look.paper, look.night].forEach((s, i) => {
      for (const k of ["base", "high", "low", "ink", "lamp"] as const) gl.uniform3fv(gl.getUniformLocation(p, `${k}[${i}]`), rgb(s[k]));
      gl.uniform2fv(gl.getUniformLocation(p, `inkA[${i}]`), s.inkA);
    });
    gl.uniform3fv(u.spotC, rgb(look.spot));
  };

  // The name at the end of the page, drawn soft: red is the letters, green a wide halo around them.
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  let name: { el: HTMLElement; key: string; pad: number; line: number } | null = null;
  const PAD = 0.16;
  const writeName = () => {
    const el = document.querySelector<HTMLElement>("[data-ground-word]");
    if (!el) return (name = null);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const css = getComputedStyle(el);
    const key = `${w}x${h} ${css.fontSize}`;
    if (name?.key === key && name.el === el) return;
    const pad = Math.round(w * PAD * 0.5);
    const k = Math.min(1, 1100 / (w + pad * 2));
    const c = document.createElement("canvas");
    c.width = Math.round((w + pad * 2) * k);
    c.height = Math.round((h + pad * 2) * k);
    const cx = c.getContext("2d", { willReadFrequently: true })!;
    cx.fillStyle = "#000";
    cx.fillRect(0, 0, c.width, c.height);
    cx.globalCompositeOperation = "lighter";
    cx.scale(k, k);
    const size = parseFloat(css.fontSize);
    const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")];
    for (const [colour, blur] of [["#f00", size * 0.012], ["#0f0", size * 0.12]] as const) {
      cx.filter = `blur(${blur * k}px)`;
      cx.fillStyle = colour;
      cx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      cx.fontStretch = "expanded";
      cx.letterSpacing = css.letterSpacing;
      cx.textBaseline = "alphabetic";
      for (const line of lines) {
        const m = cx.measureText(line.textContent!);
        // fill the exact width the page gives the line, whatever the canvas makes of the font's width axis
        cx.save();
        cx.translate(pad + line.offsetLeft, pad + line.offsetTop + line.offsetHeight * 0.5 + size * 0.36);
        cx.scale(line.offsetWidth / m.width, 1);
        cx.fillText(line.textContent!, 0, 0);
        cx.restore();
      }
    }
    // Height needs finer steps than 8 bits, or the lines around the letters turn jagged: smooth the halo as numbers.
    const { data, width, height } = cx.getImageData(0, 0, c.width, c.height);
    const halo = new Float32Array(width * height);
    for (let i = 0; i < halo.length; i++) halo[i] = data[i * 4 + 1] / 255;
    const r = Math.max(2, Math.round(size * k * 0.05));
    for (let pass = 0; pass < 2; pass++) {
      average(halo, width, height, r, 1, width);
      average(halo, height, width, r, width, 1);
    }
    const both = new Float32Array(halo.length * 2);
    for (let i = 0; i < halo.length; i++) {
      both[i * 2] = data[i * 4] / 255;
      both[i * 2 + 1] = halo[i];
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, width, height, 0, gl.RG, gl.FLOAT, both);
    name = { el, key, pad, line: lines[0].offsetHeight };
  };

  let quality = Math.min(1.5, devicePixelRatio || 1);
  let dpr = 1;
  let wide = 0;
  let tall = 0;
  let time = 3;
  let lift = 0;
  let want = 0;
  let px = 0;
  let py = 0;
  let hx = 0;
  let hy = 0;
  let hero: HTMLElement | null = null;
  let heroH = 0;
  const hue = [0, 0, 0];
  let tintK = 0;
  let nameTop = 0;
  let nameLeft = 0;

  const draw = () => {
    const e = edges(tall);
    gl.uniform2f(u.size, wide, tall);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1f(u.t, time);
    gl.uniform1f(u.y, scrollY * 0.4);
    gl.uniform2f(u.ptr, hx, hy);
    gl.uniform1f(u.lift, lift);
    gl.uniform1f(u.first, toneAt(-60, true) === "night" ? 1 : 0);
    gl.uniform2f(u.edge, e[0] ?? 1e5, e[1] ?? 1e5);
    const lit = hero && scrollY < heroH ? 1 : 0;
    gl.uniform1f(u.spotK, lit);
    if (lit) gl.uniform4f(u.spot, wide / 2, heroH * 0.4 - scrollY, Math.max(wide * 0.36, heroH * 0.42), heroH * 0.56);
    gl.uniform3f(u.tint, hue[0], hue[1], hue[2]);
    gl.uniform1f(u.tintK, tintK);
    gl.uniform1f(u.day, currentTheme() === "dark" ? 0 : 1);
    let rise = 0;
    if (name) {
      const top = nameTop - scrollY;
      rise = still ? 1 : Math.min(1, Math.max(0, (tall * 1.02 - top) / (name.el.offsetHeight * 0.95)));
      rise = rise * rise * (3 - 2 * rise);
      const pad = name.pad;
      if (rise) {
        gl.uniform4f(u.box, nameLeft - pad, top - pad, name.el.offsetWidth + pad * 2, name.el.offsetHeight + pad * 2);
        gl.uniform2f(u.face, top, name.line);
      }
    }
    gl.uniform1f(u.rise, rise);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const place = () => {
    hero = document.querySelector("[data-hero]");
    heroH = hero?.offsetHeight ?? 0;
    writeName();
    if (name) {
      const b = name.el.getBoundingClientRect();
      nameTop = b.top + scrollY;
      nameLeft = b.left;
    }
  };
  const size = () => {
    wide = canvas.clientWidth;
    tall = canvas.clientHeight;
    dpr = Math.min(quality, Math.sqrt(3.2e6 / (wide * tall))); // never more than about 3 million pixels
    canvas.width = Math.round(wide * dpr);
    canvas.height = Math.round(tall * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  let raf = 0;
  let last = 0;
  let drawn = -1;
  let slow = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (root.dataset.intro === "play") return; // the loader needs the graphics card for itself
    const dt = Math.min(0.1, (now - last) / 1000);
    const moved = scrollY !== drawn;
    // Full speed while the page moves, about 30 a second when it only drifts.
    if (!moved && dt < 0.03) return;
    if (moved && drawn >= 0 && last) {
      slow = Math.max(0, slow + (dt > 0.028 ? 1 : -0.5));
      if (slow > 24 && quality > 0.7) {
        quality *= 0.78;
        slow = 0;
        size();
      }
    }
    last = now;
    drawn = scrollY;
    time += dt * 0.014;
    const ease = Math.min(1, dt * 3.2);
    for (let i = 0; i < 3; i++) hue[i] += (tint.rgb[i] - hue[i]) * (tintK < 0.02 ? 1 : ease);
    tintK += (tint.strength - tintK) * ease;
    lift += (want - lift) * Math.min(1, dt * 2.6);
    hx += (px - hx) * Math.min(1, dt * 5);
    hy += (py - hy) * Math.min(1, dt * 5);
    draw();
  };
  const run = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (document.hidden) return;
    last = 0;
    if (still) draw();
    else raf = requestAnimationFrame(tick);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (lift < 0.02 && !want) {
      hx = e.clientX;
      hy = e.clientY;
    }
    px = e.clientX;
    py = e.clientY;
    want = 1;
  };
  const leave = () => {
    want = 0;
  };
  const theme = () => {
    paint();
    draw();
  };
  const resized = () => {
    size();
    place();
    draw();
  };
  const relayout = () => {
    place();
    if (still) draw();
  };

  paint();
  size();
  place();
  draw();
  if (gl.getError()) return null;
  run();
  const box = new ResizeObserver(resized);
  box.observe(canvas);
  document.fonts.ready.then(() => {
    if (name) name.key = "";
    relayout();
  });
  document.addEventListener("visibilitychange", run);
  addEventListener(THEME_EVENT, theme);
  addEventListener("mf-layout", relayout);
  if (still) addEventListener("scroll", draw, { passive: true });
  else {
    addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
  }

  return {
    dispose() {
      cancelAnimationFrame(raf);
      box.disconnect();
      document.removeEventListener("visibilitychange", run);
      removeEventListener(THEME_EVENT, theme);
      removeEventListener("mf-layout", relayout);
      removeEventListener("scroll", draw);
      removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      gl.deleteTexture(texture);
      gl.deleteProgram(p);
    },
  };
}
