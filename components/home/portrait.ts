import { program, SCREEN } from "@/lib/gl";
import { flatPortrait } from "./flat";

/**
 * Two aligned pictures on one canvas. `burn` goes from 0 (the machine) to 1 (the photo);
 * after that, the pointer brings the machine back wherever it passes.
 * The look was approved as it is: keep the numbers.
 */
const FRAG = `
in vec2 uv;out vec4 o;uniform sampler2D ph,ma,mk;uniform float W,g;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=uv;float N=n(u*9.)*.55+n(u*21.)*.3+n(u*47.)*.15,r=distance((u-vec2(.535,.67))*vec2(1.094,1.),vec2(0.));
float a=W*1.35-r-N*.3,m=texture(mk,u).r,b=m-.4-(N-.5)*.5,on=step(.001,W)*step(W,.999);
float M=max(1.-smoothstep(0.,.018,a),smoothstep(0.,.06,b));vec4 P=texture(ph,u),K=texture(ma,u);K.rgb*=1.+g*.12;
vec4 c=mix(P,K,M);float e=exp(-abs(a)*46.)*on+exp(-abs(b)*17.)*smoothstep(.04,.3,m);
c.rgb+=vec3(.55,.33,1.)*e*c.a*.95+vec3(.35,.3,.4)*pow(e,4.)*c.a;o=c;}`;

const MW = 250;
const MH = 228;

/** `again` draws even when nothing changed: Safari can miss a picture that was drawn before it came into view. */
export type Portrait = { set(burn: number, glow: number, again?: boolean): void; dispose(): void };

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

export async function createPortrait(canvas: HTMLCanvasElement, photo: string, machine: string, cancelled: () => boolean): Promise<Portrait | null> {
  const images = await Promise.all([load(photo), load(machine)]);
  if (cancelled()) return null;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  // Without WebGL the plain photo is enough, unless the loader is about to open onto the machine.
  if (!gl) return document.documentElement.dataset.intro ? flatPortrait(canvas, images[0], images[1]) : null;
  const { p, u } = program(gl, SCREEN, FRAG);
  gl.useProgram(p);

  // A small hidden canvas remembers where the pointer has been.
  const mask = document.createElement("canvas");
  mask.width = MW;
  mask.height = MH;
  const mx = mask.getContext("2d")!;
  mx.fillRect(0, 0, MW, MH);

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const textures = [...images, mask].map((source, i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i < 2);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  });
  gl.uniform1i(u.ph, 0);
  gl.uniform1i(u.ma, 1);
  gl.uniform1i(u.mk, 2);

  let burn = 1;
  let glow = 0;
  const draw = () => {
    gl.uniform1f(u.W, burn);
    gl.uniform1f(u.g, glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const upload = () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
  const size = () => {
    if (!canvas.clientWidth) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  };

  // Runs only while a trail is fading, then stops.
  let raf = 0;
  let left = 0;
  let lx: number | null = null;
  let ly = 0;
  const loop = () => {
    raf = 0;
    mx.fillStyle = "rgba(0,0,0,.045)";
    mx.fillRect(0, 0, MW, MH);
    if (--left > 0) raf = requestAnimationFrame(loop);
    else {
      mx.fillStyle = "#000";
      mx.fillRect(0, 0, MW, MH);
    }
    upload();
    draw();
  };
  const dab = (x: number, y: number) => {
    const g = mx.createRadialGradient(x, y, 0, x, y, 34);
    g.addColorStop(0, "rgba(255,255,255,.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    mx.fillStyle = g;
    mx.fillRect(x - 34, y - 34, 68, 68);
  };
  const move = (e: PointerEvent) => {
    if (burn < 1) return;
    const b = canvas.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * MW;
    const y = ((e.clientY - b.top) / b.height) * MH;
    if (x < -40 || x > MW + 40 || y < -40 || y > MH + 40) {
      lx = null;
      return;
    }
    if (lx === null || e.type === "pointerdown") {
      lx = x;
      ly = y;
    }
    const steps = Math.max(e.type === "pointerdown" ? 5 : 1, Math.ceil(Math.hypot(x - lx, y - ly) / 9));
    for (let i = 1; i <= steps; i++) dab(lx + ((x - lx) * i) / steps, ly + ((y - ly) * i) / steps);
    lx = x;
    ly = y;
    left = 110;
    raf ||= requestAnimationFrame(loop);
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", move, { passive: true });
  const box = new ResizeObserver(size);
  box.observe(canvas);
  size();

  return {
    set(b, g, again) {
      if (b === burn && g === glow && !again) return;
      burn = b;
      glow = g;
      draw();
    },
    dispose() {
      cancelAnimationFrame(raf);
      box.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(p);
    },
  };
}
