// Near-field surfaces. Coordinates are in metres, +X along the actor's gaze.
// Use the same lighting and shadow pass as the instanced animated limbs.
const meshVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 material;
layout(location=3) in vec3 localPoint;
uniform mat4 PV;
uniform float ti,ve;
out vec3 w,N,L;
out vec4 k;
void main(){
  w=position;N=normal;k=material;L=material.w==6.||material.w==7.||material.w==10.?position:localPoint;
  if(k.w==7.)w.xz+=ve*.09*vec2(sin(ti*2.+w.z+w.y),cos(ti+w.x));
  gl_Position=PV*vec4(w,1.);
}`;
const surface=(()=>{
  const data=new Float32Array(10*180000);
  let length=0;
  function vertex(p,n,c,m){
    if(length>=data.length)return;
    data.set(p,length);data.set(n,length+3);data.set(c,length+6);data[length+9]=m;length+=10;
  }
  function quad(a,b,c,d,col,m=6){
    const n=uni(cr(sub(b,a),sub(d,a)));
    for(const v of [a,b,c,a,c,d])vertex(v,n,col,m);
  }
  function local(a,t){
    const c=Math.cos(a.d),s=Math.sin(a.d);
    return (x,y,z)=>[a.x+(x*c-z*s)*t,a.y+y*t,a.z+(z*c+x*s)*t];
  }
  function cabin(h,fire,night){
    const f=local({...h,d:Math.atan2(fire.z-h.z,fire.x-h.x)},1);
    const timber=[.39,.246,.15], roof=[.235,.252,.272];
    const panel=(x,y,z,X,Y,Z,c,m)=>quad(f(x,y,z),f(x,Y,z),f(X,Y,Z),f(X,y,Z),c,m);
    for(const side of [-1,1]){
      const x=side*1.95,z=side*1.72;
      panel(x,-1.6,-1.72,x,2.38,1.72,timber);
      panel(-1.95,-1.6,z,1.95,2.38,z,timber);
      quad(f(x,2.37,-1.72),f(x,3.54,0),f(x,2.37,1.72),f(x,2.34,1.72),timber);
      quad(f(-2.2,3.57,0),f(2.2,3.57,0),f(2.2,2.16,side*2.08),f(-2.2,2.16,side*2.08),roof,10);
      panel(1.97,.91,side*.8,1.97,1.78,side*1.55,night?[2,1.25,.45]:[.22,.37,.45],night?2:6);
      panel(1.98,.91,side*1.15,1.98,1.78,side*1.2,timber);
      panel(1.98,1.34,side*.8,1.98,1.39,side*1.55,timber);
    }
    panel(1.965,-.3,-.47,1.965,2.02,.47,[.2,.119,.068]);
  }
  const leafCache=new WeakMap();
  function foliage(tree){
    const {x,y,z,h,g}=tree;
    const H=h*Math.min(1,tree.s)*Math.min(1.35,Math.max(.3,1/Math.sqrt(Math.max(.05,Vie.W.E.poids))));
    const rand=alea((g*1e6)|0), pine=tree.t==='sapin';
    if(!pine&&Vie.W.E.sais==='hiver'&&Vie.W.E.Ta<=9)return;
    const key=H.toFixed(2)+Vie.W.E.sais;
    const prev=leafCache.get(tree);
    const cached=prev?.key===key, start=length;
    for(let i=0;i<42;i++){
      const az=g+i*2.39996,u=i/42, level=pine?.24+.72*u:.51+.42*u;
      const r=H*(pine?.215*(1-u):.35*Math.sqrt(1-u))*(.64+.46*Math.abs(Math.sin(g+i*71.3)));
      const dx=Math.cos(az)*r,dz=Math.sin(az)*r;
      const b=[x+dx,y+H*level,z+dz];
      cap4(x,b[1]-H*.14,z,.031,...b,.009,[.26,.162,.083],4);
      const tint=pine?[.032,.105,.044]:Vie.W.E.sais==='automne'?[.36,.135,.03]:[.06,.17,.036];
      const size=H*(pine?.074:.105)*(.77+.3*Math.sin(i*17.));
      cap4(...b,size,b[0]+dx*.16,b[1]+size*.67,b[2]+dz*.16,size*.78,tint,1);
      if(cached)continue;
      for(let j=0;j<38;j++){
        const a=rand()*6.28,spread=Math.sqrt(rand())*H*(pine?.112:.159);
        const X=b[0]+Math.sin(a)*spread,Y=b[1]+(rand()-.35)*H*.24,Z=b[2]+Math.cos(a)*spread;
        const l=Math.min(.23,H*.032)*(.4+rand()),vx=l*Math.cos(a),vz=l*Math.sin(a);
        const hue=.68+rand()*.65;
        const col=ton(pine?[.12,.298,.13]:Vie.W.E.sais==='automne'?[.64,.32,.073]:[.26,.48,.105],hue);
        quad([X-vx,Y,Z-vz],[X-vz*.48,Y+l*.32,Z+vx*.48],[X+vx,Y+l*.5,Z+vz],[X+vz*.48,Y-l*.14,Z-vx*.48],col,7);
      }
    }
    if(cached){
      if(length+prev.vertices.length<=data.length){
        data.set(prev.vertices,length);length+=prev.vertices.length;
      }
    }else if(length<data.length)leafCache.set(tree,{key,vertices:data.slice(start,length)});
  }
  function prepare(g){
    g.meshVAO=gl.createVertexArray();g.meshBuffer=gl.createBuffer();
    gl.bindVertexArray(g.meshVAO);gl.bindBuffer(gl.ARRAY_BUFFER,g.meshBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,i*12)}
    gl.bindVertexArray(null);
  }
  function upload(g){
    gl.bindBuffer(gl.ARRAY_BUFFER,g.meshBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,length);
  }
  function draw(g){gl.bindVertexArray(g.meshVAO);gl.drawArrays(gl.TRIANGLES,0,length/10)}
  return {cabin,foliage,prepare,upload,draw,reset(){length=0}};
})();
