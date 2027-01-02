// Indexed skin, clothing, animal profiles. All dimensions in local coordinates.
// The only points shared between occupants are immutable source vertices.
const actors=(()=>{
  let data=new Float32Array(13*100000),ix=new Uint32Array(600000);
  let count=0,end=0,cs,sn,scale,actor,near,detail,rest;
  const {sin,cos,hypot,PI}=Math, tau=2*PI;
  const ink=[.052,.041,.035],ivory=[.81,.745,.58];
  function reserve(n){
    if((n+count)*13>data.length){
      const d=new Float32Array(data.length*2);d.set(data);data=d;
    }
    if(end+n*6>ix.length){
      const d=new Uint32Array(ix.length*2);d.set(ix);ix=d;
    }
  }
  // Project feet onto the actual two triangles of each rendered terrain cell.
  function ground(x,z){
    if(rest)return 0;
    const u=((actor.x+scale*(x*cs-z*sn))/TAIV+.5)*GRV;
    const v=((actor.z+scale*(x*sn+z*cs))/TAIV+.5)*GRV;
    if(u<0||v<0||u>=GRV||v>=GRV)return 0;
    const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,n=GRV+1,k=j*n+i;
    const H=Vie.H, E=Vie.W.E;
    let h=f+g<=1 ? H[k]*(1-f-g)+H[k+1]*f+H[k+n]*g
      : H[k+n+1]*(f+g-1)+H[k+1]*(1-g)+H[k+n]*(1-f);
    if(E.gel&&E.eau)h=Math.max(h,Vie.W.niv);
    return Math.max(-.13,Math.min(.13,(h-actor.y)/scale));
  }
  function point(x,y,z,nx,ny,nz,col,mat,tint=1){
    if(rest){const h=x;x=y-.69;y=.19-h;const u=nx;nx=ny;ny=-u}
    let i=count++*13;
    data[i++]=actor.x+scale*(x*cs-z*sn);data[i++]=actor.y+y*scale;data[i++]=actor.z+scale*(z*cs+x*sn);
    data[i++]=nx*cs-nz*sn;data[i++]=ny;data[i++]=nz*cs+nx*sn;
    data[i++]=col[0]*tint;data[i++]=col[1]*tint;data[i++]=col[2]*tint;data[i++]=mat;data[i++]=x;data[i++]=y;data[i]=z;
  }
  // Section [forward, height, lateral, profile radius, width, tint].
  // axis 0 follows a vertical limb, 1 the spine, 2 a wing, 3 a sleeve with angled cross sections.
  function loft(rows,col,mat=5,axis=0,n=detail){
    reserve(rows.length*n);
    const start=count;
    for(let i=0;i<rows.length;i++){
      const [x,y,z,r,w=r,k=1]=rows[i],a=rows[Math.max(0,i-1)],b=rows[Math.min(i+1,rows.length-1)];
      const pitch=axis===3?rows[i][6]:0,cp=cos(pitch),sp=sin(pitch);
      const dh=b[axis===0?1:axis===1?0:2]-a[axis===0?1:axis===1?0:2];
      for(let j=0;j<n;j++){
        const angle=tau*j/n,c=cos(angle),s=sin(angle),ratio=r/Math.max(.00001,w);
        const du=axis===1?b[1]-a[1]:b[0]-a[0],dv=axis===2?b[1]-a[1]:b[2]-a[2];
        const d=dh?-(du*c+dv*s*ratio+(b[3]-a[3])*c*c+((b[4]??b[3])-(a[4]??a[3]))*s*s*ratio)/dh:0;
        const id=count, next=start+i*n+(j+1)%n;
        if(i){
          ix[end++]=id-n;ix[end++]=id;ix[end++]=next;
          ix[end++]=id-n;ix[end++]=next;ix[end++]=next-n;
        }
        const t=k*(mat===5?1+.035*sin(6*angle+i):1);
        if(axis===3){
          const dr=(b[3]-a[3])/Math.max(.001,hypot(b[1]-a[1],b[0]-a[0]));
          point(x+r*c*cp,y+r*c*sp,z+s*w,c*cp-dr*sp,c*sp+dr*cp,s*ratio,col,mat,t);
        }
        if(axis===0)point(x+c*r,y,z+s*w,c,d,s*ratio,col,mat,t);
        if(axis===1)point(x,y+c*r,z+s*w,d,c,s*ratio,col,mat,t);
        if(axis===2)point(x+c*r,y+s*w,z,c,s*ratio,d,col,mat,t);
      }
    }
  }
  function oval(x,y,z,rx,ry,rz,col,mat=5,n=detail){
    const rows=[],steps=Math.max(4,n>>1);
    for(let j=0;j<=steps;j++){
      const f=PI*(j/steps-.5);
      rows.push([x,y+ry*sin(f),z,rx*cos(f),rz*cos(f)]);
    }
    loft(rows,col,mat,0,n);
  }
  function anatomy(mesh,skin,x0,y0,z0,k,side=0,pitch=0){
    const [v,f]=mesh,base=count,co=cos(pitch),si=sin(pitch);
    reserve(v.length/6);
    for(let i=0;i<f.length;i++)ix[end++]=base+f[i];
    for(let i=0;i<v.length;i+=6){
      const x=v[i]*k,y=v[i+1]*k,z=v[i+2]*k*(side||1);
      const u=-v[i+3]/127,w=-v[i+4]/127,l=-v[i+5]/127*(side||1);
      const lip=!side&&x>.113&&Math.abs(z)<.024&&Math.abs(y-.083)<.007;
      point(x0+x*co-y*si,y0+x*si+y*co,z0+z,u*co-w*si,u*si+w*co,l,
        lip?[skin[0]*.85,skin[1]*.54,skin[2]*.63]:skin,8);
    }
  }
  function person(a,time,v){
    const t=time+a.id,walk=a.ph*1.14,phase=sin(walk)*v;
    const crouch=['pêche','cueille','boire','feu'].includes(a.et)&&a.v<.25?.29:0;
    const bob=.011*v*cos(walk*2)+.003*sin(t*2.7)-crouch;
    const lean=.026*v+.21*crouch, skin=a.peau;
    const coat=[[.19,.345,.36],[.66,.31,.135],[.39,.45,.26],[.46,.21,.18],[.25,.32,.44],[.48,.395,.27]][a.id%6];
    const pants=a.id%2?[.225,.241,.249]:[.30,.265,.205],trim=ton(coat,.6);
    const hair=a.id%3?[.127,.076,.052]:[.31,.184,.10],width=a.s?.97:1.04;
    const cloth=(rows,col,m=5)=>loft(rows.map(([y,x,r,w,k])=>[x+lean*(y-.85)*1.5,y+bob,0,r,w*width,k]),col,m);
    // Outer shell, waistband, collar, pack and front zip
    cloth([[.816,0,.118,.145],[.855,0,.151,.184],[.92,0,.142,.182],[1.01,0,.134,.166],[1.08,-.003,.14,.164],
      [1.15,.003,.138,.16],[1.26,.006,.15,.181],[1.35,0,.147,.206],[1.415,-.012,.122,.215],
      [1.458,-.014,.099,.173],[1.495,-.008,.086,.093]],coat);
    cloth([[.84,0,.149,.182],[.87,0,.154,.188]],trim);
    cloth([[1.424,-.035,.13,.166],[1.485,-.032,.128,.145],[1.526,-.025,.112,.117],[1.53,-.01,.087,.086]],trim);
    if(near){
      loft([[.15,.85,0,.004,.006],[.14,1.02,0,.004,.006],[.15,1.15,0,.004,.006],[.16,1.26,0,.004,.006],[.15,1.35,0,.004,.006],[.113,1.43,0,.004,.006],[.09,1.52,0,.004,.006]].map(([x,y,...q])=>[x+lean*(y-.85)*1.5,y+bob,...q]),ink,5,0,6);
      if(a.id%3!==0){
        cloth([[.996,-.17,.03,.10],[1.04,-.191,.094,.155],[1.26,-.193,.116,.16],[1.42,-.18,.096,.142],[1.495,-.16,.025,.089]],[.218,.198,.142]);
        for(const s of [-1,1])loft([[.095,1.01,.125],[.14,1.31,.103],[.119,1.4,.109],[.038,1.473,.135],[-.045,1.48,.136],[-.165,1.42,.115]].map(([x,y,z])=>[x+lean,y+bob,z*s,.023,.032]),[.152,.142,.119],5,0,8);
      }
    }
    for(const s of [-1,1]){
      const swing=phase*s*.48+.087*s*(1-v), lift=v*Math.max(0,s*cos(walk)), knee=.1+.45*lift+.72*crouch*3;
      const x=.415*sin(swing+knee*.5),y=.902+bob-.417*cos(swing+knee*.5),z=.096*s;
      const fx=x+.414*sin(swing-knee*.62),fy=.083+ground(fx+.045,z)+lift*.105;
      loft([[fx,fy+.006,z,.068,.063],[fx,fy+.094,z,.074,.07],[fx*.6+x*.4-.018,.6*fy+.4*y,z,.082,.074],
        [x-.015,y-.054,z,.072,.076],[x,y,z,.082,.077],[x-.006,y+.068,z,.081,.078],
        [x*.47,.55*(.91+bob)+y*.45,z,.106,.091],[0,.855+bob,z*.91,.123,.093],[0,.935+bob,z*.78,.116,.094]],pants);
      loft([[fx+.045,fy-.082,z,.12,.064],[fx+.045,fy-.056,z,.124,.066],[fx+.052,fy-.023,z,.12,.061],[fx+.01,fy+.032,z,.077,.061],[fx,fy+.094,z,.068,.059]],[.21,.146,.094]);
      loft([[fx+.044,fy-.083,z,.123,.068],[fx+.044,fy-.06,z,.129,.067]],ink);
      const work=a.et==='coupe'&&a.v<.25?.85+.69*sin(4*t):a.et==='porte'?.93:a.et==='parle'?.42+.34*sin(t*3+s):a.et==='observe'&&s>0?1.85:0;
      const q=work-swing*.82-.18+.126*sin(t*1.5+s);
      const u=q+.38+.25*v,ex=lean+.301*sin(q),ey=1.388+bob-.30*cos(q),wz=.243*s;
      const hx=ex+.252*sin(u),hy=ey-.252*cos(u);
      const sleeve=(x,y,z,r,w,angle)=>[x,y,z,r,w,1,angle];
      loft([sleeve(lean-.066*sin(q),1.388+bob+.066*cos(q),.174*s,.038,.045,q),
        sleeve(lean,1.388+bob,.196*s,.103,.089,q),
        sleeve((lean+ex)*.5,1.388+bob-.15*cos(q),wz*.96,.083,.074,q),
        sleeve(ex,ey,wz,.073,.068,(q+u)*.5),
        sleeve(ex+.074*sin(u),ey-.074*cos(u),wz,.074,.067,u),
        sleeve(hx-.042*sin(u),hy+.042*cos(u),wz,.06,.053,u),
        sleeve(hx,hy,wz,.048,.045,u)],coat,5,3);
      loft([sleeve(hx-.022*sin(u),hy+.022*cos(u),wz,.055,.054,u),
        sleeve(hx+.013*sin(u),hy-.013*cos(u),wz,.047,.046,u),
        sleeve(hx+.014*sin(u),hy-.014*cos(u),wz,.026,.026,u)],trim,5,3);
      anatomy(TX.anatomy.hands[near?0:1],skin,hx,hy,wz,.000095,s,u);
    }
    if(a.porte)loft([[.4,1.06+bob,-.56,.075],[.4,1.06+bob,.56,.07]],[.32,.224,.126],4,2);
    const x=lean+.01,y=1.482+bob;
    const lod=near?0:detail>6?1:2;
    anatomy(TX.anatomy.heads[lod],skin,x,y,0,.000106);
    for(const s of [-1,1]){
      const ez=s*.0325;
      if(detail>6){
        const blink=Math.abs(sin(t*.83))<.055;
        oval(x+.0955,y+.156,ez,.015,.007,.015,blink?skin:[.47,.412,.365],8,12);
        if(!blink){
          if(near){
            // Upper lid follows the curvature of the eyeball.
            loft([[-.014,-.006,-.001],[-.008,-.001,.002],[0,.001,.004],[.009,-.002,.003],[.014,-.008,0]]
              .map(([dz,dx,dy])=>[x+.11+dx,y+.156+dy,ez+dz*s,.0017,.0012]),ton(skin,.53),8,2,6);
          }
          oval(x+.109,y+.157,ez,.002,.0056,.0063,[.16,.12,.082],8,10);
          oval(x+.111,y+.157,ez,.001,.0035,.0035,ink,8,8);
          oval(x+.112,y+.158,ez+.002,.0008,.001,.001,[1,.97,.85],8,6);
        }
        loft([[x+.124,y+.168,.011*s,.002],[x+.121,y+.172,.032*s,.0037],[x+.108,y+.176,.055*s,.002],[x+.102,y+.172,.062*s,.0005]],hair,9,2,6);
      }
      oval(x-.048,y+.159,s*.064,.044,.048,.019,hair,9,8);
    }
    if(a.id%3!==1)loft([[x-.028,y+.133,0,.043,.062],[x-.021,y+.171,0,.078,.084],[x+.006,y+.206,0,.112,.09],[x+.018,y+.242,0,.113,.087],[x+.024,y+.277,0,.092,.073],[x+.024,y+.305,0,.055,.05],[x+.023,y+.318,0,.001]],hair,9);
    if(a.s&&a.id%3!==1)oval(x-.087,y+.205,0,.057,.055,.058,hair,9,10);
    if(a.id%3===1){
      const wool=[.68,.275,.081];
      loft([[x+.015,y+.193,0,.117,.096],[x+.015,y+.235,0,.123,.098],[x+.012,y+.274,0,.121,.096],[x+.014,y+.31,0,.103,.073],[x-.027,y+.341,0,.05,.044],[x-.033,y+.35,0,.002]],wool,13);
      loft([[x+.016,y+.192,0,.12,.099],[x+.016,y+.23,0,.128,.105]],ton(wool,.78),13);
    }
  }
  function animal(a,e,time,v){
    scale*=e.h;
    const sp=a.e,stag=e.bois,wolf=sp==='loup',cow=sp==='vache',wool=sp==='mouton',
      hare=e.saut, mammoth=e.trompe,raptor=e.f==='t',sauro=e.f==='s',dino=e.queue||raptor||sauro;
    const skin=a.k,shade=ton(skin,.61),pale=ton(skin,1.39);
    const mat=dino?12:wool?14:11;
    const down=a.mort||a.et==='dort'&&a.v<.06, feeding=['boire','broute','mange'].includes(a.et)&&a.v<.3;
    rest=false;
    const p=a.ph, bob=down?0:hare?.32*Math.max(0,sin(p))*v:.017*sin(2*p)*v;
    const mass=mammoth?.382:e.cornes?.313:cow?.28:wool?.32:hare?.265:dino?.255:.204;
    const base=down?mass+.02:(hare?.42:wolf?.70:stag?.764:raptor?.78:.71)+bob;
    const long=dino?Math.min(1.45,e.long/e.h*.234):wolf?.745:hare?.81:cow?.727:.63;
    const fore=long*.64,hind=-long*(raptor?.37:.67), w=mass*(wolf?.69:hare?.98:.84);
    // Pelvis, waist, rib cage, shoulder and brisket in a continuous surface.
    loft([[-1,.1,.02,.02],[-.955,.11,.52,.62],[-.8,.07,.9,.95],[-.64,0,1.03,1],
      [-.4,.02,.93,.91],[-.17,.03,wolf?.73:.97,.84],[.12,-.05,1.04,.98],
      [.41,-.09,1.13,1.01],[.63,.02,1.16,.94],[.82,.1,.93,.72],[.99,.1,.3,.32],[1,.1,.01,.01]]
      .map(([x,h,r,z])=>[x*long,base+h*mass,0,r*mass,z*w]),skin,cow?15:mat,1);
    const leg=hare?.087:mammoth?.114:dino?.084:cow?.054:wool?.046:.039;
    const stride=(wolf?.26:.19)*v;
    for(const s of [-1,1])for(const front of [true,false]){
      const root=front?fore:hind, off=front?0:PI;
      const z=s*w*.64, step=sin(p+off)*s, raise=Math.max(0,cos(p+off)*s)*v;
      const paw=wolf||hare||dino, col=paw?shade:ink;
      if(raptor&&front){
        loft([[root,base,.144*s,.069],[root-.089,base-.236,.193*s,.042],[root+.089,base-.31,.19*s,.028],[root+.136,base-.39,.19*s,.005]],skin,mat);
        continue;
      }
      const footX=root+(front?.036:-.048)+stride*step, footY=.055+ground(footX+.024,z)+.12*raise+bob*(hare?1:0);
      const kneeX=root+(front?-.036:.099)+.09*step*v, hockX=root+(front?.01:-.083)+.12*step*v;
      const muscle=leg*(front?1.82:2.43);
      loft([[root,base+.102,z,leg*.8],[root,base+.017,z,muscle*1.23,muscle*.88],
        [kneeX,base*.69,z,muscle*.81,muscle*.73],[kneeX,base*.58,z,leg*1.41],
        [.55*kneeX+.45*hockX,base*.47+.05*raise,z,leg*1.14],[hockX,base*.365+.10*raise,z,leg],[hockX,base*.32+.10*raise,z,.83*leg],
        [footX-.013,footY+.039,z,.78*leg,.76*leg,.71],[footX,footY,z,leg*.9]],skin,mat);
      loft([[footX,footY+.038,z,leg],[footX+.015,footY-.006,z,leg*1.16],[footX+.027,footY-.052,z,leg*(paw?1.68:1.26),leg*1.08],[footX+.027,footY-.055,z,.002]],col,mat);
      if(near&&wolf)for(let toe=-1;toe<=1;toe++)oval(footX+.076,footY-.029,z+toe*.022,.028,.021,.015,shade,11,6);
    }
    const nx=fore+(sauro?long*1.39:e.cornes?.55:feeding?.5:hare?.32:stag?.306:.415);
    const ny=feeding?.234:base+(stag?.455:sauro?.675:wolf?.211:hare?.284:mammoth?.14:e.cornes?.012:raptor?.29:.18)+.017*sin(time*1.7+a.id);
    const size=hare?1.51:raptor?1.68:mammoth?1.9:e.cornes?1.83:dino?1.4:cow?1.31:wolf?1.12:1;
    const rad=mass*.825;
    const neck=[[fore-.09,base,0,rad*1.17,rad],[fore+.07,base+.055,0,rad,rad*.86],
      [(fore+nx)*.5,base+(ny-base)*.57,0,rad*.75,rad*.7],[nx-.055,ny-.028,0,.097*size,.081*size],[nx,ny,0,.075*size]];
    if(stag&&!feeding){
      loft([[fore-.021,base-.096,0,.135,.119],[fore+.015,base+.041,0,.195,.142],
        [fore+.062,base+.154,0,.185,.126],[fore+.149,base+.246,0,.133,.103],
        [nx-.091,ny-.104,0,.104,.087],[nx-.042,ny,0,.075,.075]],ton(skin,.84),mat);
    }else loft(neck,skin,mat,1);
    const nod=feeding?-.9:stag||cow?-.54:-.19;
    const head=(dx,dy,z)=>[nx+(dx*cos(nod)-dy*sin(nod))*size,ny+(dx*sin(nod)+dy*cos(nod))*size,z*size];
    const muzzle=hare?.14:stag||cow?.262:.208;
    if(raptor){
      const jaw=(profile,col)=>loft(profile.map(([x,y,r,w])=>[...head(x,y,0),r*size,w*size]),col,12,1);
      const gape=.018+v*.025+.008*sin(time*3);
      jaw([[-.119,0,.01,.01],[-.09,0,.113,.091],[-.035,.023,.12,.099],
        [.057,.023,.096,.092],[.108,.008,.077,.088],[.184,.007,.072,.062],
        [.235,0,.064,.059],[.249,-.016,.031,.048],[.252,-.015,.001,.001]],skin);
      jaw([[-.073,-.04,.024,.069],[.011,-.082,.054,.096],[.10,-.084-gape,.031,.071],
        [.204,-.078-gape,.024,.053],[.229,-.074-gape,.012,.039],[.233,-.075-gape,.001,.001]],ton(skin,1.18));
      for(const s of [-1,1]){
        oval(...head(.202,.022,.053*s),.021,.014,.009,ink,8,7);
        if(near)for(let j=0;j<9;j++){
          const x=.067+j*.019,z=s*(.059-.003*j);
          loft([[...head(x,-.041,z),.01],[...head(x+.001,-.07,z),.008],[...head(x-.005,-.089,z),.001]],ivory,8,0,6);
        }
      }
    }else{
    loft([[-.114,0,.004,.004],[-.074,.003,.095,.075],[0,.008,.113,.099],[.063,0,.094,.084],
      [muzzle*.57,-.026,.061,.059],[muzzle*.81,-.038,.052,.054],[muzzle,-.036,.041,.045],[muzzle+.009,-.038,.008,.01]]
      .map(([x,y,r,w])=>[...head(x,y,0),r*size,w*size]),skin,mat,1);
    if(!dino)oval(...head(muzzle,-.023,0),.026*size,.029*size,.048*size,cow?[.59,.38,.32]:ink,8,near?12:6);
    }
    for(const s of [-1,1]){
      const eye=head(.048,.026,(raptor?.093:.087)*s);
      if(near){
        oval(...head(.047,.024,.079*s),.039*size,.025*size,.016*size,shade,mat,12);
        if(!raptor)loft([[.09,-.066,.054],[muzzle*.77,-.064,.047],[muzzle,-.054,.041]]
          .map(([dx,dy,z])=>[...head(dx,dy,z*s),.004*size,.003*size]),ink,8,1,6);
      }
      oval(...eye,.021*size,.016*size,.011*size,ink,8,near?12:6);
      if(near)oval(eye[0]+.006*size,eye[1]+.005*size,eye[2]+s*.011*size,.004,.003,.003,ivory,8,6);
      if(!dino){
        const tall=hare?.38:wolf?.16:.116,out=wolf?.046:hare?.075:.138;
        const ear=(t,r,b)=>[nx-size*(.025+t*(.066+.023*sin(time*2.7+a.id))),ny+size*(.069+t*tall),s*size*(.05+t*out),r*size,b*size];
        loft([ear(0,.026,.03),ear(.46,.036,.055),ear(.8,.019,.035),ear(1,.001,.005)],shade,mat);
        if(near)loft([ear(.11,.031,.009),ear(.49,.038,.033),ear(.85,.017,.007)],ton(skin,.91),8);
      }
      if(stag&&(a.s||sp==='renne')){
        const horn=(i,h,x,z,r)=>[nx+x,ny+h,s*z,r];
        const bone=[.51,.403,.274];
        loft([horn(0,.063,-.012,.055,.024),horn(1,.212,-.11,.141,.02),horn(2,.33,-.105,.242,.016),horn(3,.51,.015,.29,.012),horn(4,.623,.134,.267,.001)],bone,4,0,8);
        for(let i=0;i<3;i++){
          const [x,y,z]=[[-.071,.153,.104],[-.105,.323,.24],[-.006,.475,.282]][i];
          loft([[nx+x,ny+y,s*z,.014],[nx+x+.08,ny+y+.061,s*(z+.013),.012],[nx+x+.124,ny+y+.171,s*z,.001]],bone,4,0,7);
        }
      }
      if(e.cornes)loft([[nx+.06,ny+.102,.11*s,.055],[nx+.178,ny+.172,.143*s,.052],
        [nx+.353,ny+.217,.159*s,.031],[nx+.485,ny+.274,.146*s,.001]],ivory,8,1,10);
      if(cow||mammoth)loft([[nx,ny+.061,.071*s,.036],[nx+.076,ny+.113,.148*s,.027],[nx+(cow?.095:.385),ny+.228,s*.19,.001]],ivory,8,0,8);
    }
    if(mammoth)loft([[nx+.2,ny,0,.118],[nx+.34,ny-.19,0,.087],[nx+.35,ny-.52,.03,.066],[nx+.41,ny-.72,.08*sin(time),.038]],skin,11);
    if(e.cornes){
      loft([[nx-.18,ny-.068,0,.009,.02],[nx-.1,ny,0,.25,.34],
        [nx-.036,ny+.05,0,.32,.37],[nx+.034,ny+.08,0,.268,.314],[nx+.072,ny+.05,0,.134,.186],[nx+.077,ny+.023,0,.002,.003]],shade,12,1);
      loft([[nx+.315,ny-.044,0,.057],[nx+.362,ny+.043,0,.028],[nx+.419,ny+.133,0,.001]],ivory,8);
    }
    if(e.plaques)for(let i=0;i<10;i++){
      const u=i/9;
      oval(long*(u*1.68-.85),base+mass,0,.082,.08+sin(PI*u)*.17,.032,shade,12,8);
    }
    const tail=dino?long*1.95:wolf?.7:cow?.49:.183,thick=dino?mass*.82:wolf?.11:hare?.124:.068;
    loft([0,.25,.6,.87,1].map(u=>[-long*.833-tail*u,base+.072-(dino?.15:cow?.58:wolf?.345:.09)*u,.115*u*sin(time*2+a.id),thick*(1-u**2+.016)]),stag||hare?pale:shade,mat,1);
  }
  function flyer(a,e,time){
    rest=false;
    const span=e.e/2,beat=a.al>.3?sin(a.ph)*.54:-.77;
    const k=a.k,wing=a.e==='mega'?[.48,.57,.53]:ton(k,1.16);
    oval(0,0,0,span*.38,span*.102,span*.105,k,11,10);
    oval(span*.29,span*.077,0,span*.121,span*.11,span*.106,k,11,8);
    loft([[span*.35,span*.069,0,span*.047],[span*.56,span*.052,0,.001]],ivory,8,1,7);
    for(const s of [-1,1]){
      const f=(t,x,r)=>[x*span,t*span*(beat+.18*(1-t)),t*s*span,r*span,.021*span];
      loft([f(.026,.029,.153),f(.41,.084,.173),f(.72,-.012,.131),f(1,-.169,.003)],wing,11,2,7);
      if(near)for(let i=0;i<7;i++)loft([f(.42,-.084,.034),f(.68+.039*i,-.232+.027*i,.008)],k,11,2,5);
    }
  }
  function render(a,eye){
    const type=ESP[a.e],dist=hypot(a.x-eye[0],a.z-eye[2],a.y-eye[1]);
    near=dist<4.2||a.id===CAV.id;
    detail=near?18:dist<15?9:6;
    actor=a;cs=cos(a.d);sn=sin(a.d);scale=a.t;
    rest=a.mort||a.et==='dort'&&a.v<.07;
    const v=Math.min(1,a.v/type.v);
    if(type.f==='h')person(a,Vie.W.t,v);
    else if(type.f==='v')flyer(a,type,Vie.W.t);
    else if(type.f==='m'){
      rest=false;
      for(let i=0;i<17;i++){
        const x=(i/16-.5)*type.long,z=.15*sin(a.ph+i*.47);
        oval(x,.148,z,.122,.113,.15,a.k,12,8);
        for(const s of [-1,1])loft([[x,.14,z,.028],[x+.036*sin(a.ph+i),.012,z+.22*s,.012]],ink,12,0,5);
      }
    }else animal(a,type,Vie.W.t,v);
  }
  function prepare(g){
    g.actors=gl.createVertexArray();g.actorV=gl.createBuffer();g.actorI=gl.createBuffer();
    gl.bindVertexArray(g.actors);gl.bindBuffer(gl.ARRAY_BUFFER,g.actorV);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.actorI);
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,52,i*12)}
    gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,3,gl.FLOAT,false,52,40);
    gl.bindVertexArray(null);
  }
  function upload(g){
    gl.bindVertexArray(g.actors);gl.bindBuffer(gl.ARRAY_BUFFER,g.actorV);
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count*13),gl.DYNAMIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix.subarray(0,end),gl.DYNAMIC_DRAW);
    gl.bindVertexArray(null);
  }
  function draw(g){gl.bindVertexArray(g.actors);gl.drawElements(gl.TRIANGLES,end,gl.UNSIGNED_INT,0)}
  return {prepare,render,upload,draw,reset(){count=end=0}};
})();
