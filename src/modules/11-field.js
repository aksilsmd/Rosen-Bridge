// The inspector watches the world. It never advances its clock.
let fieldDisplay=true;
function fieldStatus(){
  if(!TB[tab].vie)return;
  const a=Vie.W.A.find(v=>v.id===CAV.id), panel=$('fieldRead');
  panel.hidden=!fieldDisplay||!a;
  if($('subject')&&document.activeElement!==$('subject')){
    const list=Vie.W.A.filter(v=>!v.mort);
    const ids=list.map(v=>v.id).join('-')+'-'+Vie.W.ep;
    const select=$('subject');
    if(select.dataset.list!==ids){
      select.dataset.list=ids;
      select.replaceChildren(new Option('Caméra libre','0'),...list.map(v=>new Option(nomE(v)+' · '+v.id,v.id)));
    }
    select.value=String(a&&!a.mort?a.id:0);
  }
  if(a&&fieldDisplay){
    const bars=[['Santé',a.sante],['Faim',a.faim],['Soif',a.soif]].map(([label,val])=>{
      const pct=Math.min(100,Math.max(0,Math.round(val*100)));
      return `<div class="gauge"><label>${label}</label><div class="track"><i style="width:${pct}%"></i></div><em>${pct} %</em></div>`;
    }).join('');
    panel.innerHTML=`<small>Suivi · ${a.id}</small><b>${ht(nomE(a))}</b><span>${ht(ETV[a.et]||a.et)}</span>${bars}`;
  }
  const history=a?.memory?.history||[];
  $('traceList').innerHTML=history.length?history.map(h=>`<li><strong>${h.at} s</strong>${ht(h.reason)}</li>`).join(''):'Sélectionne un individu et lance la lecture pour observer ses décisions.';
}
function followActor(a,portrait=false){
  if(!a){CAV.id=0;maj();return}
  const e=ESP[a.e];
  CAV.id=a.id;
  S.vz=portrait&&a.e==='humain'?-.21:Math.log10(Math.max(.36,a.t*Math.max(e.h*(e.bois?2.45:1.9),(e.long||e.e||0)*1.24)*(portrait?.68:1)));
  S.pv=portrait?.04:.13;S.rc=a.d+(a.e==='humain'?.47:1.15);
  maj();
}
function organizeField(){
  const controls=$('ctl');
  const fold=(title,keys)=>{
    const d=document.createElement('details'),s=document.createElement('summary');
    s.textContent=title;d.append(s);
    keys.forEach(key=>{
      const label=controls.querySelector('label[for="'+key+'"]');
      if(label)d.append(label);
    });
    controls.append(d);
  };
  fold('Climat, gravité et environnement',SVIE.slice(1).map(s=>'c_'+s.k));
  controls.append($('hazards'));
  $('subject').onchange=e=>followActor(Vie.W.A.find(a=>a.id===+e.target.value));
  $('suiv').onclick=()=>cycle(true);
  $('anim_').onclick=()=>cycle(false);
  function cycle(human){
    const list=Vie.W.A.filter(a=>!a.mort&&(a.e==='humain')===human);
    if(!list.length)return dit('Aucun individu de ce type à cette époque.');
    followActor(list[(list.findIndex(a=>a.id===CAV.id)+1)%list.length]);
  }
  $('closeActor').onclick=()=>{
    const a=Vie.W.A.find(a=>a.id===CAV.id&&!a.mort)||Vie.W.A.find(a=>!a.mort);
    if(a)followActor(a,true);else dit('Aucun être vivant à suivre.');
  };
  $('inspectToggle').onclick=()=>{
    fieldDisplay=!fieldDisplay;$('inspectToggle').setAttribute('aria-pressed',fieldDisplay);maj();
  };
  $('inspectToggle').setAttribute('aria-pressed',fieldDisplay);
  $('advanceOne').onclick=()=>{VIT_V.m=false;Vie.pas(1);maj()};
  $('saveLog').onclick=()=>{
    const people=Vie.W.A.map(a=>({id:a.id,species:a.e,action:a.et,decisions:a.memory?.history||[]}));
    const file=new Blob([JSON.stringify({epoch:Vie.W.ep,seconds:Vie.W.t,people},null,2)],{type:'application/json'});
    const link=document.createElement('a');link.download='rosen-observations.json';
    link.href=URL.createObjectURL(file);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  fieldStatus();
}
$('launch').onclick=()=>{
  boite('<h2>Ouvrir une simulation</h2><input class="tx" id="searchLab" type="search" placeholder="Éclipse, climat, trou noir…"><div class="bt" id="labHits"></div>');
  const update=()=>{
    const q=norme($('searchLab').value.trim()),hits=$('labHits');
    hits.replaceChildren();
    TB.forEach((t,i)=>{
      if(!norme(t.n+' '+t.t+' '+t.e).includes(q))return;
      const b=document.createElement('button');b.textContent=t.n;
      b.onclick=()=>{$('dlg').close();ouvre(i)};hits.append(b);
    });
    if(!hits.childElementCount)hits.textContent='Aucun résultat';
  };
  $('searchLab').oninput=update;update();$('searchLab').focus();
};
