// Each row describes seven tapered nodes, from the pill rim to the cursor.
export const strands = 5;
export const steps = 6;
export const padding = 216;
const count = strands * (steps + 1);
const vertex = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p,0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
uniform vec3 node[${count}];
uniform vec2 halfSize;
uniform vec2 pixel;
uniform float adhesion;
out vec4 outColor;

float fuse(float a, float b, float k) {
  float h = max(k - abs(a-b), 0.) / k;
  return min(a,b) - h*h*k*.25;
}

float thread(vec2 p, vec3 a, vec3 b) {
  vec2 v = b.xy - a.xy;
  float u = clamp(dot(p-a.xy,v) / max(dot(v,v),.001),0.,1.);
  return length(p-a.xy-v*u) - mix(a.z,b.z,u);
}

void main() {
  vec2 p = (gl_FragCoord.xy * pixel - halfSize - ${padding}.0) * vec2(1.,-1.);
  vec2 q = vec2(max(abs(p.x) - halfSize.x + halfSize.y, 0.), p.y);
  float pill = length(q)-halfSize.y;
  if (pill < -2.) discard;
  float web = 1000.;
  for(int i=0; i<${strands}; ++i) {
    int start=i*${steps + 1};
    float strand=1000.;
    for(int j=0; j<${steps}; ++j) {
      strand=min(strand,thread(p,node[start+j],node[start+j+1]));
    }
    web=fuse(web,strand,3.3);
  }
  // Short connections become membranes where neighboring threads converge.
  for(int i=0; i<${strands - 1}; ++i) {
    int start=i*${steps + 1};
    vec2 a=node[start+2].xy;
    vec2 b=node[start+${steps + 1}+3].xy;
    float thickness=1.-smoothstep(12.,33.,length(a-b));
    float bridge=thread(p,vec3(a,thickness*1.6),vec3(b,thickness*.7));
    web=fuse(web,bridge+3.*(1.-thickness),3.);
  }
  float d = fuse(web,pill,9.);
  float aa = max(.42, pixel.x*.68);
  float alpha = (1.-smoothstep(-aa,aa,d))*adhesion;
  float rim = smoothstep(-2.,.3,d);
  vec3 ink = mix(vec3(.235,.020,.082), vec3(.475,.086,.192), smoothstep(-24.,24.,-p.y)) + rim * vec3(.05,.018,.022);
  outColor = vec4(ink*alpha, alpha);
}`;

export function createSurface(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    depth: false,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const w = width + 2 * padding,
    h = height + 2 * padding;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(program);
  gl.uniform2f(
    gl.getUniformLocation(program, "halfSize"),
    width / 2,
    height / 2,
  );
  gl.uniform2f(
    gl.getUniformLocation(program, "pixel"),
    w / canvas.width,
    h / canvas.height,
  );
  const nodes = gl.getUniformLocation(program, "node[0]");
  const adhesion = gl.getUniformLocation(program, "adhesion");
  const clear = () => {
    gl.disable(gl.SCISSOR_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  return {
    clear,
    draw(data: Float32Array, strength: number) {
      // Shade only the rectangle occupied by the moving patch of liquid.
      let left = w,
        right = 0,
        bottom = h,
        top = 0;
      for (let i = 0; i < data.length; i += 3) {
        const x = w / 2 + data[i],
          y = h / 2 - data[i + 1];
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.max(top, y);
        bottom = Math.min(bottom, y);
      }
      clear();
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        Math.floor((left - 20) * ratio),
        Math.floor((bottom - 20) * ratio),
        Math.ceil((right - left + 40) * ratio),
        Math.ceil((top - bottom + 40) * ratio),
      );
      gl.uniform3fv(nodes, data);
      gl.uniform1f(adhesion, strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      clear();
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
