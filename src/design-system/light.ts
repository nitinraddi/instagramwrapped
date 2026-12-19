// Low-resolution animated WebGL light behind the portrait stage.
export function light(el: HTMLCanvasElement, h: number, still: boolean) {
  const gl = el.getContext('webgl', { alpha: true, antialias: false })
  if (!gl) return
  const prog = gl.createProgram()!
  function shader(type: number, code: string) {
    const sh = gl!.createShader(type)!
    gl!.shaderSource(sh, code)
    gl!.compileShader(sh)
    gl!.attachShader(prog, sh)
    gl!.deleteShader(sh)
  }
  shader(
    gl.VERTEX_SHADER,
    'attribute vec2 p;varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}',
  )
  shader(
    gl.FRAGMENT_SHADER,
    `precision mediump float;
 varying vec2 uv;uniform float t;uniform float h;
 void main(){
 vec2 q=uv*vec2(1.5,.8);
 float r=length(q+vec2(.16*sin(t),.24*cos(t)));
 float w=sin(3.*q.y+q.x*3.+t*.8);
 vec3 color=.5+.5*cos(6.283*(h+vec3(0.,.67,.33))+.75*w);
 gl_FragColor=vec4(color*exp(-1.8*r*r)*.51,1.);
 }`,
  )
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const pos = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
  gl.uniform1f(gl.getUniformLocation(prog, 'h'), h / 360)
  const t = gl.getUniformLocation(prog, 't')
  let timer = 0
  function run() {
    gl!.uniform1f(t, still ? 1 : performance.now() / 3000)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    if (!still) timer = window.setTimeout(run, 48)
  }
  run()
  return () => {
    clearTimeout(timer)
    gl.deleteBuffer(buf)
    gl.deleteProgram(prog)
  }
}
