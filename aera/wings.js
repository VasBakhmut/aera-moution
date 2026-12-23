// Local copy of the transparent texture lets WebGL work even under file://.
async function butterfly(canvas){
 const img=new Image();img.src=butterflyPNG;await img.decode();
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl){const fallback=document.createElement('img');fallback.src=img.src;fallback.style.cssText='position:absolute;width:60%;left:13%;top:15%';const box=document.createElement('div');box.id='insect';box.append(fallback);canvas.replaceWith(box);return {box,render:(a,b,c,h)=>fallback.style.filter='hue-rotate('+h+'deg)'}}
 const program=gl.createProgram();
 function shader(type,code){
  const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 uv;
 varying vec2 st;
 uniform float side,phase,energy,bank,pitch,clock;
 varying float light;
 vec2 rot(vec2 p,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
 void main(){
  st=uv;
  vec2 p=uv*vec2(1536.,1024.)-vec2(950.,790.);
  light=1.;
  if(side!=0.){
   // Resolve the photographed forewing and hindwing into a span and chord.
   vec2 local=rot(p,.314);
   float span=max(0.,-local.y/.737);
   float chord=local.x+span*.42;
   float r=span/1024.;
   // The outer membrane trails the shoulder, twisting along the chord.
   float beat=phase-.34*r-.00047*chord;
   float rest=1.047+.082*sin(clock*3.5-.5*r)+.034*sin(clock*5.);
   float angle=mix(rest,.57+.88*cos(beat)+.07*cos(2.*beat),energy)+side*bank;
   float depth=span*cos(angle);
   float height=span*sin(angle);
   float reach=side*depth;
   vec2 projected=vec2(chord+reach*.84,-height-reach*.258);
   projected.y+=energy*.064*chord*sin(beat);
   p=rot(projected,-.314);
   light=.94+.11*sin(angle)-.06*side-.11*energy*cos(beat);
  }else if(p.y>55.){
   p.y-=energy*max(0.,p.y-55.)*.55;
   p.x-=energy*max(0.,p.y-55.)*.32;
  }
  p=rot(p,pitch);
  gl_Position=vec4(p.x/1300.,-p.y/1300.,0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 st;varying float light;
 uniform sampler2D photo;
 uniform float hue,side;
 vec3 wheel(float h){return clamp(abs(mod(h+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
 void main(){
  vec4 t=texture2D(photo,st);
  if(side!=0.){
   float hi=max(t.r,max(t.g,t.b)),lo=min(t.r,min(t.g,t.b));
   float d=hi-lo;
   float h=(t.g-t.b)/max(d,.001); h=mix(h,-.14+.4*h,smoothstep(0.,35.,abs(hue)));
   t.rgb=(lo+d*wheel(h+hue/60.+12.))*light;
  }
  gl_FragColor=vec4(t.rgb*t.a,t.a);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const loc={};for(const k of ['phase','energy','bank','pitch','clock','side','hue'])loc[k]=gl.getUniformLocation(program,k);
 const set=(k,v)=>gl.uniform1f(loc[k],v);
 const verts=[];
 for(let j=0;j<48;j++)for(let i=0;i<72;i++)for(const [x,y] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]])verts.push((i+x)/72,(j+y)/48);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'uv');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 function cut(path){
  const sheet=document.createElement('canvas');sheet.width=1536;sheet.height=1024;
  const ctx=sheet.getContext('2d');ctx.clip(new Path2D(path));ctx.drawImage(img,0,0);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const mode of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,mode,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);return tex
 }
 const wing=cut('M100 100 H590 L684 362 C810 461 932 616 967 787 L936 801 Q810 849 636 899 L570 960 H100Z');
 const body=cut('M580 959 L661 887 Q827 847 931 794 L971 750 L1020 748 L1060 742 L1150 650 L1200 390 H1536 V1024 H580Z');
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 return {box:canvas,render(phase,energy,bank,hue,pitch,clock,size){
  const n=Math.min(1152,Math.ceil(size*Math.min(2,devicePixelRatio)/32)*32);
  if(canvas.width!==n){canvas.width=canvas.height=n;gl.viewport(0,0,n,n)}
  gl.clear(gl.COLOR_BUFFER_BIT);
  for(const [k,v] of Object.entries({phase,energy,bank,hue,pitch,clock}))set(k,v);
  for(const side of [1,0,-1]){
   set('side',side);gl.bindTexture(gl.TEXTURE_2D,side?wing:body);
   gl.drawArrays(gl.TRIANGLES,0,verts.length/2)
  }
 }}
}


