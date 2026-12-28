// Low-resolution, event-driven stadium beams. The poster still works without a GPU.
export function light(canvas:HTMLCanvasElement,signal:AbortSignal) {
  const gl=canvas.getContext("webgl",{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true});
  if(!gl) return;
  const program=gl.createProgram();
  if(!program) return;
  function shader(type:number,source:string) {
    const s=gl!.createShader(type);
    if (!s) return;
    gl!.shaderSource(s,source);
    gl!.compileShader(s);
    gl!.attachShader(program!,s);
    gl!.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`attribute vec2 pos;
    varying vec2 uv;
    void main(){uv=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}`);
  shader(gl.FRAGMENT_SHADER,`precision mediump float;
    varying vec2 uv;
    uniform vec2 aim;
    float beam(vec2 source){
      vec2 ray=normalize(aim-source);
      vec2 p=uv-source;
      float t=dot(ray,p);
      float d=abs(dot(p,vec2(-ray.y,ray.x)));
      float shaft=(1.-smoothstep(.005,.055+max(0.,t)*.24,d));
      float dust=.81+.19*sin((d/(.13+abs(t)))*124.);
      return shaft*dust*smoothstep(-.02,.04,t)*(1.-smoothstep(.0,1.17,t));
    }
    void main(){
      float a=beam(vec2(.035,.41))+beam(vec2(.98,.27));
      gl_FragColor=vec4(.79,.9,1.,.21*a+.10*(1.-smoothstep(.0,.34,distance(uv,aim))));
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {gl.deleteProgram(program);return}
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const location=gl.getAttribLocation(program,"pos");
  const aim=gl.getUniformLocation(program,"aim");
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
  canvas.width=576;canvas.height=324;
  gl.viewport(0,0,576,324);
  let x=.5,y=.5,tx=x,ty=y,frame=0;
  function draw(){
    x+=(tx-x)*.17;y+=(ty-y)*.17;
    gl!.uniform2f(aim,x,y);
    gl!.drawArrays(gl!.TRIANGLES,0,3);
    frame=Math.abs(tx-x)+Math.abs(ty-y)>.002?requestAnimationFrame(draw):0;
  }
  const field=canvas.parentElement!;
  field.addEventListener("pointermove",e=>{
    const rect=canvas.getBoundingClientRect();
    tx=(e.clientX-rect.left)/rect.width;ty=1-(e.clientY-rect.top)/rect.height;
    canvas.style.opacity="1";
    if(!frame) frame=requestAnimationFrame(draw);
  },{signal});
  field.addEventListener("pointerleave",()=>{canvas.style.opacity="0"},{signal});
  signal.addEventListener("abort",()=>{
    cancelAnimationFrame(frame);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.deleteBuffer(buffer);gl.deleteProgram(program);
  });
}
