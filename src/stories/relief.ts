import grid from '../data/generated/expedition.json'
import { siteBase } from '../lib/article-url'

export const reliefUrl = siteBase + 'images/topic-films/expedition/qinling.webp'
export const elevationUrl = siteBase + 'data/expedition-terrain.bin'
export type Ground = readonly number[]
export interface View {
  x: number
  y: number
  zoom: number
  bearing: number
  tilt: number
}
export interface Viewport {
  width: number
  height: number
  cx: number
  cy: number
}
export const reliefFactor = 5
export const radians = Math.PI / 180

/** Orthographic projection in kilometres. Both the mesh and geographic overlays use these axes. */
export function projectGround([x, y, z]: Ground, view: View, { cx, cy }: Viewport) {
  const a = view.bearing * radians
  const b = view.tilt * radians
  const dx = x - view.x,
    dy = y - view.y
  const u = dx * Math.cos(a) - dy * Math.sin(a)
  const v = dx * Math.sin(a) + dy * Math.cos(a)
  return {
    x: cx + view.zoom * u,
    y: cy + view.zoom * (v * Math.cos(b) - (z - 1000) * 0.001 * reliefFactor * Math.sin(b)),
  }
}

export interface ReliefGrid {
  size: number
  km: number
  factor: number
}
const vertex = `#version 300 es
precision highp float;
in vec3 samplePoint;
uniform vec4 axes;
uniform vec3 dimensions;
uniform vec2 center;
uniform vec2 anchor;
uniform vec2 scale;
out vec2 uv;
out float depth;
void main() {
 uv=samplePoint.xy;
 vec2 p=(uv-0.5)*dimensions.x-center;
 float h=(samplePoint.z-1000.)*.001*dimensions.y;
 float u=axes.x*p.x-axes.y*p.y;
 float v=axes.y*p.x+axes.x*p.y;
 float y=v*axes.z-h*axes.w;
 depth=(v*axes.w+h*axes.z)/dimensions.z;
 gl_Position=vec4(anchor+scale*vec2(u,y),-depth,1.);
}`

// Match the outer edge of .march-map. Fade to the same colour on both sides
// of the mesh boundary without compositing a transparent WebGL surface.
const backdrop = [18 / 255, 47 / 255, 43 / 255] as const
const fragment = `#version 300 es
precision highp float;
uniform sampler2D relief;
uniform float dark;
in vec2 uv;
in float depth;
out vec4 finalColor;
void main(){
 vec3 ground=texture(relief,uv).rgb;
 float distanceToEdge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
 float visibility=smoothstep(.0,.11,distanceToEdge);
 float haze=smoothstep(.06,.43,-depth)*.46;
 vec3 shaded=mix(ground,mix(vec3(.86,.91,.85),vec3(.2,.4,.43),dark),haze);
 shaded*=mix(vec3(1.03,1.02,1.),vec3(.62,.72,.74),dark);
 finalColor=vec4(mix(vec3(${backdrop.join(',')}),shaded,visibility),1.);
}`

export interface ReliefRenderer {
  draw: (view: View, area: Viewport, dark: boolean) => void
  dispose: () => void
}

/** Use a single, locally served mesh. Navigation never requests live terrain or waits on a tile server. */
export function createRelief(
  canvas: HTMLCanvasElement,
  heights: ArrayBuffer,
  photo: HTMLImageElement,
  region?: ReliefGrid,
): ReliefRenderer {
  const { size, km } = region ?? grid
  if (heights.byteLength !== size * size * 2 || !photo.naturalWidth)
    throw new Error('Invalid relief data')
  // Some older software renderers present an entirely black transparent
  // canvas even when the framebuffer contains the correct terrain.
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true })
  if (!gl) throw new Error('WebGL 2 unavailable')
  const program = gl.createProgram()!
  const vertices = gl.createBuffer()
  const indices = gl.createBuffer()
  const texture = gl.createTexture()
  function dispose() {
    gl!.deleteBuffer(vertices)
    gl!.deleteBuffer(indices)
    gl!.deleteTexture(texture)
    gl!.deleteProgram(program)
  }
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const reason = gl.getShaderInfoLog(shader)
        gl.deleteShader(shader)
        throw new Error(reason ?? 'Shader compilation failed')
      }
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error('Could not link relief shader')
    gl.useProgram(program)
    const elevations = new DataView(heights)
    const points = new Float32Array(size * size * 3)
    const triangles = new Uint32Array((size - 1) * (size - 1) * 6)
    let offset = 0
    for (let i = 0; i < size * size; i++) {
      const r = Math.floor(i / size),
        c = i % size
      points[i * 3] = c / (size - 1)
      points[i * 3 + 1] = r / (size - 1)
      points[i * 3 + 2] = elevations.getUint16(i * 2, true)
      if (r === size - 1 || c === size - 1) continue
      triangles[offset++] = i
      triangles[offset++] = i + 1
      triangles[offset++] = i + size
      triangles[offset++] = i + 1
      triangles[offset++] = i + size + 1
      triangles[offset++] = i + size
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
    const coord = gl.getAttribLocation(program, 'samplePoint')
    gl.enableVertexAttribArray(coord)
    gl.vertexAttribPointer(coord, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(...backdrop, 1)
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Could not initialise relief')
    const loc = (name: string) => gl.getUniformLocation(program, name)
    gl.uniform3f(loc('dimensions'), km, region?.factor ?? reliefFactor, region?.km ?? 320)
    const axes = loc('axes'),
      scale = loc('scale'),
      anchor = loc('anchor'),
      center = loc('center'),
      night = loc('dark')
    return {
      dispose,
      draw(view, { width, height, cx, cy }, dark) {
        if (!width || !height) return
        const dpr = Math.min(window.devicePixelRatio || 1, 2, 2400 / Math.max(width, height))
        const w = Math.round(width * dpr),
          h = Math.round(height * dpr)
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w
          canvas.height = h
        }
        gl.viewport(0, 0, w, h)
        const a = view.bearing * radians,
          b = view.tilt * radians
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.uniform4f(axes, Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b))
        gl.uniform2f(anchor, (cx * 2) / width - 1, 1 - (cy * 2) / height)
        gl.uniform2f(scale, (view.zoom * 2) / width, (-view.zoom * 2) / height)
        gl.uniform2f(center, view.x, view.y)
        gl.uniform1f(night, dark ? 1 : 0)
        gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_INT, 0)
      },
    }
  } catch (error) {
    dispose()
    throw error
  }
}
