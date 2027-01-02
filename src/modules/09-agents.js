// Memory and local perception. Simulation seconds, positions in metres.
// No network service, player commands or camera state enter these decisions.
function observeValley(a,W,env,sol,cel){
  const mem=a.memory??={history:[]};
  const e=ESP[a.e],human=a.e==='humain';
  let fire=null,best=14,neighbor=null,dist=12;
  for(const tree of W.arbres){
    if(tree.f>0){
      const d=Math.hypot(tree.x-a.x,tree.z-a.z);
      if(d<best){fire=tree;best=d}
    }
  }
  for(const b of W.A){
    if(b===a||b.mort||b.e!==a.e)continue;
    const d=Math.hypot(b.x-a.x,b.z-a.z);
    if(d<dist){dist=d;neighbor=b}
  }
  if(fire){
    mem.alert={x:fire.x,z:fire.z,until:W.t+5,source:a.id};
    for(const b of W.A){
      if(b.e!==a.e||b===a||b.mort||Math.hypot(b.x-a.x,b.z-a.z)>19)continue;
      b.memory??={history:[]};
      b.memory.alert={...mem.alert};
      if(b.et!=='fuite')b.dec=Math.min(b.dec,.2);
    }
  }
  if(human&&neighbor&&dist<4&&neighbor.memory?.water?.until>W.t&&
    (!mem.water||mem.water.until<neighbor.memory.water.until)){
    mem.water={...neighbor.memory.water,source:neighbor.id};
  }
  const alert=mem.alert;
  if(alert&&alert.until>W.t){
    const dx=a.x-alert.x,dz=a.z-alert.z,d=Math.hypot(dx,dz);
    if(d<24){
      const k=Math.atan2(dz,dx);
      a.but=[a.x+Math.cos(k)*23,a.z+Math.sin(k)*23];
      a.vite=1;a.et='fuite';a.dec=.52;
      a.reason=alert.source===a.id?'Arbre en feu à proximité':'Alerte incendie reçue du groupe';
      return true;
    }
  }
  if(e.f==='v')return false;
  if(a.et==='fuite')return false;
  if(a.et==='boire'&&mem.water?.until>W.t){
    const {x,z,source}=mem.water;
    if(Math.abs(sol(x,z)-W.niv)<1&&env.eau&&!env.gel){
      a.but=[x,z];a.reason=source===a.id?'Retour à une rive connue':'Rive indiquée par un voisin';
    }
  }
  if(a.et==='broute'&&mem.food?.until>W.t){
    const {x,z}=mem.food;
    if(W.herbe[cel(x,z)]>.38&&sol(x,z)>W.niv+.18&&Math.hypot(a.x-x,a.z-z)<18){
      a.but=[x,z];a.reason='Retour à une pâture mémorisée';
    }
  }
  if(a.et==='flane'&&a.t<.85&&neighbor&&dist>3&&neighbor.t>=.9){
    a.but=[neighbor.x,neighbor.z];a.reason='Rejoindre un adulte du groupe';
  }
  return false;
}
function recordValley(a,W){
  const m=a.memory??={history:[]};
  const reason=a.reason||({boire:'Cherche une rive',broute:'Recherche de végétation',chasse:'Recherche de nourriture',
    fuite:'Danger immédiat',coupe:'Collecte de bois',porte:'Retour au camp',parle:'Interaction sociale',
    dort:'Repos',flane:'Exploration',abri:'Protection contre les intempéries',vole:'Recherche d’un perchoir ou vol libre'}[a.et]||ETV[a.et]||a.et);
  if(m.history[0]?.reason!==reason){
    m.history.unshift({at:Math.floor(W.t),reason,state:a.et});
    m.history.length=Math.min(6,m.history.length);
  }
}
// A destination is retained while it is useful. Emergencies interrupt it.
function keepValleyGoal(a,W,E){
  const goal=a.goal;
  if(!goal||W.t>=goal.until||a.et!==goal.action||!a.but||a.et==='fuite')return false;
  if(a.et==='boire')return a.soif>.02&&E.eau&&!E.gel;
  if(a.soif>.55||a.fat>.88||E.sh<-.08||W.pluie>.6)return false;
  if(a.et==='coupe')return a.faim<.45&&!a.porte&&a.cib?.s>.15&&!a.cib.f&&E.poids<2.6;
  if(a.et==='cueille')return a.faim>.02&&a.cib?.fr>.01&&a.cib.s>.2&&!a.cib.f;
  if(a.et==='bâtit')return W.bois>=12&&W.hutte.length<7;
  return false;
}
function setValleyGoal(a,W){
  const duration={coupe:44,cueille:32,'bâtit':30,boire:65}[a.et];
  a.goal=duration?{action:a.et,until:W.t+duration}:null;
}
// Choose a local heading, preserving the destination across a short detour.
function valleyHeading(a,angle,W,sol){
  const goal=a.but, aTree=a.et==='coupe'||a.et==='cueille';
  let best=Infinity,dir=angle;
  const near=W.arbres.filter(t=>t.s>.25&&(!aTree||a.cib!==t)&&Math.abs(t.x-a.x)<3&&Math.abs(t.z-a.z)<3);
  const huts=W.hutte.filter(h=>Math.hypot(h.x-goal[0],h.z-goal[1])>2.7&&Math.hypot(h.x-a.x,h.z-a.z)<5);
  for(const off of [0,.62,-.62,1.2,-1.2,1.78,-1.78]){
    const d=angle+off,x=a.x+1.35*Math.cos(d),z=a.z+1.35*Math.sin(d),y=sol(x,z);
    let cost=Math.abs(off)+Math.max(0,Math.abs(y-a.y)-.45)*3;
    if(y<W.niv-.17&&y<a.y&&!W.E?.gel)cost+=5;
    for(const t of near)if((t.x-x)**2+(t.z-z)**2<.68)cost+=3;
    for(const h of huts)if((h.x-x)**2+(h.z-z)**2<6.25)cost+=5;
    if(cost<best){best=cost;dir=d}
    if(!cost)break;
  }
  return dir;
}
