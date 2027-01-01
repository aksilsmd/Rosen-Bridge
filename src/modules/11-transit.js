// Orthographic 3D projection. Keep the two clocks separate to avoid extrapolating
// short-period elements over a galactic revolution.
;(()=>{
  const el=k=>$('orbit'+k), box=el('Box'), canvas=el('Canvas'), ctx=canvas.getContext('2d');
  const colors=['#cbbbab','#ffc580','#6ce5ff','#ff875b','#f2ca97','#ffe39b','#72ffdf','#859fff'];
  const names=['Soleil',...Object.keys(Ciel.EL)], tau=2*Math.PI;
  const random=alea(121), dust=Array.from({length:16000},(_,i)=>{
    const r=48000*random()**1.25, a=i%4*tau/4+Math.log(1+r/5000)*4+(random()-.5)*(.5+5000/(r+300));
    return [r*Math.cos(a),r*Math.sin(a), (random()-.5)*1700,random()];
  });
  let day=0,myr=0,mode=0,playing=!calm,dir=1,center=false,yaw,pitch,frame,last,drag;
  const reset=()=>{
    day=myr=0;dir=1;center=false;yaw=mode===2?.22:-.72;pitch=mode===2?1.05:.75;
    el('Rate').value='1';controls();
  };
  function controls(){
    el('Play').textContent=playing?'Pause':'Lecture';
    el('Frame').hidden=el('CSV').hidden=mode===2;
    el('Frame').textContent=center?'Repère galactique':'Repère solaire';
    el('Hint').textContent=center?'Ellipses de référence J2000 • Tailles agrandies. Le CSV conserve les coordonnées galactiques locales en UA.':mode===2?
      'Disque illustratif • Orbite circulaire à 26 700 années-lumière du centre. Le point représente tout le Système solaire. Les phases planétaires ne sont pas extrapolées.':
      'Traînées sur '+(mode?36:440)+' jours • Tailles agrandies, distances linéaires avant projection. Glisse pour tourner. Le CSV donne les coordonnées galactiques locales en UA depuis le 1er janvier 2027.';
  }
  function draw(now){
    if(!box.open)return;
    const dt=Math.min(.1,(now-last)/1000)*dir*Number(el('Rate').value);
    last=now;
    const galaxy=mode===2, rate=[65,9,12][mode];
    if(playing){
      if(galaxy)myr+=dt*rate;
      else {
        day+=dt*rate;
        if(Math.abs(day)>=8000){day=Math.sign(day)*8000;playing=false;controls()}
      }
    }
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    ctx.setTransform(d,0,0,d,0,0);
    const scale=Math.min(w*.44,h*.58)/(center?[32,1.9][mode]:[42,3.8,49000][mode]);
    const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.sin(pitch),v=Math.cos(pitch);
    function project([x,y,z]){
      const a=x*c+y*s,b=y*c-x*s;
      return [w*.5+scale*b,h*.52-scale*(a*u+z*v),a*v-z*u];
    }
    function glow(x,y,r,color){
      const f=ctx.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');
      ctx.fillStyle=f;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    ctx.fillStyle='#030713';ctx.fillRect(0,0,w,h);
    glow(w*.4,h*.3,w*.55,'#16336775');glow(w*.83,h*.84,w*.44,'#39225355');
    ctx.fillStyle='#c7dcff';
    for(let i=0;i<760;i++){
      const [x,y,,q]=dust[i];ctx.globalAlpha=.12+.62*q;
      ctx.fillRect((x+50000)%w,(y+50000)%h,q+.4,q+.4);
    }
    ctx.globalAlpha=1;
    const labels=[];
    function body(p,r,color,name){
      const [x,y]=p;
      glow(x,y,5*r,color+'50');
      if(!name||name==='Soleil')glow(x,y,r*3,'#ffb03cb0');
      const g=ctx.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r);
      g.addColorStop(0,'#fffbea');g.addColorStop(.47,color);g.addColorStop(1,name==='Soleil'?'#ff8b32':'#22304b');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
      if(name==='Saturne'){ctx.strokeStyle=color;ctx.beginPath();ctx.ellipse(x,y,r*2,r*.46,-.32,0,tau);ctx.stroke()}
      ctx.font='600 13px system-ui';
      const width=ctx.measureText(name).width;
      const left=Math.max(6,Math.min(w-width-6,galaxy?x+r+6:Math.max(x+r+12,w*.66)));
      let top=Math.max(46,Math.min(h-28,y-7));
      if(!galaxy){
        top=Math.min(top,h-13-18*((mode?5:9)-labels.length-1));
        if(labels.length)top=Math.max(top,labels[labels.length-1][1]+18);
      }
      if(top>h-8||x<0||x>w||y<0||y>h)return;
      labels.push([left,top,width]);ctx.fillStyle=color;
      if(!galaxy){
        ctx.strokeStyle=color+'77';ctx.lineWidth=.8;ctx.beginPath();
        ctx.moveTo(x+r+2,y);ctx.lineTo(left-6,top-4);ctx.stroke();
      }
      ctx.strokeStyle='#040916';ctx.lineWidth=3;ctx.strokeText(name,left,top);ctx.fillText(name,left,top);ctx.lineWidth=1;
    }
    if(galaxy){
      for(const star of dust){
        const [x,y]=project(star),f=star[3];
        ctx.fillStyle=f>.88?'#fedabeaa':'#89bfff67';ctx.fillRect(x,y,.5+f,.5+f);
      }
      glow(w*.5,h*.52,scale*17500,'#ffc091e0');
      const at=t=>project([-26700*Math.cos(t),-26700*Math.sin(t),0]);
      ctx.strokeStyle='#7becdb';ctx.beginPath();
      for(let i=0;i<=256;i++){const [x,y]=at(i*tau/256);ctx.lineTo(x,y)}ctx.stroke();
      body(at(anG(26700,0,myr*1e6)),6,'#ffca73','Soleil');
      body(project([0,0,0]),4,'#fff5cd','Centre galactique');
    }else{
      const current=transit(day), count=mode?5:9, steps=180;
      // Full reference ellipses in the solar frame, not fictitious future ephemerides.
      if(center){
        ctx.lineWidth=1;
        for(let i=1;i<count;i++){
          const [a,e,I,L,w0,O]=Ciel.EL[names[i]];
          const omega=(w0-O)*Math.PI/180, inc=I*Math.PI/180, node=O*Math.PI/180;
          ctx.beginPath();ctx.strokeStyle=colors[i-1]+'55';
          for(let j=0;j<=180;j++){
            const phase=j*tau/180, x=a*(Math.cos(phase)-e),y=a*Math.sqrt(1-e*e)*Math.sin(phase);
            const p=x*Math.cos(omega)-y*Math.sin(omega),q=x*Math.sin(omega)+y*Math.cos(omega);
            const vec=Ciel.ecl2eq([p*Math.cos(node)-q*Math.sin(node)*Math.cos(inc),
              p*Math.sin(node)+q*Math.cos(node)*Math.cos(inc),q*Math.sin(inc)]);
            const [px,py]=project(transit.rotate(vec));ctx.lineTo(px,py);
          }
          ctx.stroke();
        }
      }
      const paths=Array.from({length:count},()=>[]);
      for(let j=steps;j>=0;j--){
        const data=j?transit(day-j/steps*(mode?36:440)):current;
        for(let i=0;i<count;i++){
          const xyz=i?data.planets[i-1].xyz:data.sun;
          const ref=center?data.sun:current.sun;
          paths[i].push(project(xyz.map((x,k)=>x-ref[k])));
        }
      }
      paths.forEach((path,i)=>{
        ctx.strokeStyle=i?colors[i-1]:'#ffd179';ctx.lineWidth=i?1.4:2;
        for(let k=0;k<steps;k+=10){
          ctx.globalAlpha=.1+.83*k/steps;ctx.beginPath();
          for(const [x,y] of path.slice(k,k+11))ctx.lineTo(x,y);
          ctx.stroke();
        }
      });
      ctx.globalAlpha=1;ctx.lineWidth=1;
      paths.map((p,i)=>[p[steps],i]).sort((a,b)=>a[0][1]-b[0][1])
        .forEach(([p,i])=>body(p,[10,3,4,5,4,8,7,5,5][i],i?colors[i-1]:'#ffdb77',names[i]));
    }
    ctx.font='600 12px system-ui';ctx.fillStyle='#a1ccdf';
    ctx.fillText(galaxy?'VOIE LACTÉE  /  MODÈLE CIRCULAIRE':center?'REPÈRE SOLAIRE  /  ORBITES':'REPÈRE GALACTIQUE  /  TRAJECTOIRES',14,23);
    const unit=[5,1,10000][mode];
    ctx.fillRect(16,h-19,scale*unit,2);ctx.fillText(galaxy?'10 000 al':unit+' UA',16,h-26);
    const date=galaxy?myr.toFixed(2)+' Ma':new Date(Date.UTC(2027,0,1)+day*86400000).toLocaleDateString('fr-FR',{timeZone:'UTC'});
    el('Date').textContent=date+'   ·   '+(dir*rate)+' '+(galaxy?'Ma/s':'j/s')+' × '+el('Rate').value;
    if(playing)frame=requestAnimationFrame(draw);
  }
  function refresh(){cancelAnimationFrame(frame);last=performance.now();controls();frame=requestAnimationFrame(draw)}
  el('Open').onclick=()=>{box.showModal();refresh()};
  el('Close').onclick=()=>box.close();
  box.onclose=()=>{cancelAnimationFrame(frame);tp=performance.now();maj()};
  el('Mode').onchange=e=>{mode=e.target.selectedIndex;reset();refresh()};
  el('Reset').onclick=()=>{reset();refresh()};
  el('Frame').onclick=()=>{center=!center;refresh()};
  el('Play').onclick=()=>{playing=!playing;refresh()};
  el('Back').onclick=()=>{dir*=-1;refresh()};
  el('Rate').onchange=refresh;
  el('CSV').onclick=()=>{
    const {sun,planets}=transit(day);
    const rows=[sun,...planets.map(p=>p.xyz)].map((p,i)=>[names[i],2461406.5+day,...p].join(','));
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([['body,jd,x_au,y_au,z_au',...rows].join('\n')],{type:'text/csv'}));
    a.download='rosen-transit.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  function rotate(x,y){yaw+=x;pitch=Math.max(-1.56,Math.min(1.56,pitch+y));refresh()}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{if(drag){rotate((e.clientX-drag.clientX)*.009,(e.clientY-drag.clientY)*.009);drag=e}};
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
    if(delta){e.preventDefault();rotate(...delta)}
  };
  new ResizeObserver(()=>{if(box.open)refresh()}).observe(canvas);
  reset();
})();
