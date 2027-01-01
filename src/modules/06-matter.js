// Atomic number is the index + 1. No isotope mass is inferred from Z.
const elementsRB = [
'H hydrogène','He hélium','Li lithium','Be béryllium','B bore','C carbone','N azote','O oxygène','F fluor','Ne néon',
'Na sodium','Mg magnésium','Al aluminium','Si silicium','P phosphore','S soufre','Cl chlore','Ar argon','K potassium','Ca calcium',
'Sc scandium','Ti titane','V vanadium','Cr chrome','Mn manganèse','Fe fer','Co cobalt','Ni nickel','Cu cuivre','Zn zinc',
'Ga gallium','Ge germanium','As arsenic','Se sélénium','Br brome','Kr krypton','Rb rubidium','Sr strontium','Y yttrium','Zr zirconium',
'Nb niobium','Mo molybdène','Tc technétium','Ru ruthénium','Rh rhodium','Pd palladium','Ag argent','Cd cadmium','In indium','Sn étain',
'Sb antimoine','Te tellure','I iode','Xe xénon','Cs césium','Ba baryum','La lanthane','Ce cérium','Pr praséodyme','Nd néodyme',
'Pm prométhium','Sm samarium','Eu europium','Gd gadolinium','Tb terbium','Dy dysprosium','Ho holmium','Er erbium','Tm thulium','Yb ytterbium',
'Lu lutécium','Hf hafnium','Ta tantale','W tungstène','Re rhénium','Os osmium','Ir iridium','Pt platine','Au or','Hg mercure',
'Tl thallium','Pb plomb','Bi bismuth','Po polonium','At astate','Rn radon','Fr francium','Ra radium','Ac actinium','Th thorium',
'Pa protactinium','U uranium','Np neptunium','Pu plutonium','Am américium','Cm curium','Bk berkélium','Cf californium','Es einsteinium','Fm fermium',
'Md mendélévium','No nobélium','Lr lawrencium','Rf rutherfordium','Db dubnium','Sg seaborgium','Bh bohrium','Hs hassium','Mt meitnérium','Ds darmstadtium',
'Rg roentgenium','Cn copernicium','Nh nihonium','Fl flérovium','Mc moscovium','Lv livermorium','Ts tennesse','Og oganesson'
].map((row,i)=>{const [symbol,name]=row.split(' ');return {symbol,name,z:i+1}});
const materialsRB=[
 ['Eau et glace','H2O','Océans, comètes, satellites glacés'],
 ['Glace carbonique','CO2','Calottes saisonnières de Mars'],
 ['Méthane','CH4','Lacs et mers de Titan'],
 ['Ammoniac','NH3','Nuages de Jupiter'],
 ['Quartz','SiO2','Croûte continentale terrestre'],
 ['Forstérite','Mg2SiO4','Olivine magnésienne des roches et météorites'],
 ['Fayalite','Fe2SiO4','Olivine riche en fer'],
 ['Hématite','Fe2O3','Oxyde de fer présent sur Mars'],
 ['Halite','NaCl','Dépôts salins'],
 ['Calcite','CaCO3','Roches calcaires'],
 ['Diamant et graphite','C','Même élément, structures cristallines différentes'],
 ['Corindon','Al2O3','Minéral des rubis et saphirs'],
 ['Dihydrogène','H2','Nuages moléculaires'],
 ['Monoxyde de carbone','CO','Traceur du gaz moléculaire'],
 ['Dioxygène','O2','Atmosphère terrestre'],
 ['Ozone','O3','Stratosphère terrestre']
];
const blackbodyRB=T=>{
  if(!Number.isFinite(T)||T<=0)throw new RangeError('Température absolue positive requise');
  return {peak:2897771.955/T, flux:5.670374419e-8*T**4};
};
const matterPanel=()=>`<label for="matterSearch">Élément, numéro ou matériau<input id="matterSearch" class="tx" type="search" placeholder="Fe, 26, quartz…"></label>
<h3>Rayonnement thermique</h3>
<label for="matterTemp">Corps noir idéal <output id="thermalT"></output></label>
<input id="matterTemp" type="range" min="1" max="4.7" step=".001" value="3.761">
<div class="bt"><button id="tempEarth">288 K</button><button id="tempSun">5 772 K</button><button id="tempHot">25 000 K</button></div>
<p id="thermalData"></p><p class="mut">Le modèle dépend de la température. Il ignore les raies spectrales et l’émissivité propre à chaque matériau.</p>`;
function bindMatter(){
  const show=()=>{
    const raw=$('matterSearch').value.trim(), q=norme(raw);
    const matches=elementsRB.filter(e=>!q||String(e.z)===raw||norme(e.symbol)===q||norme(e.name).includes(q));
    const exact=elementsRB.find(e=>norme(e.symbol)===q||String(e.z)===raw);
    const materials=materialsRB.filter(([n,f,d])=>!q||norme(n+' '+d).includes(q)||norme(f)===q||
      f.match(/[A-Z][a-z]?/g).some(s=>matches.some(e=>e.symbol===s&&(!exact||e===exact))));
    $('biblio').innerHTML=`<p class="mut">${matches.length} / 118 éléments · ${materials.length} exemples de matière</p>
    <div class="elementGrid">${matches.map(e=>`<button data-atomic="${e.z}" title="${e.z} protons · atome neutre de ${e.z} électrons"><small>Z ${e.z}</small><strong>${e.symbol}</strong>${e.name}</button>`).join('')}</div>`+
      materials.map(([n,f,d])=>`<article><h3>${n}</h3><b>${f.replace(/\d/g,v=>'<sub>'+v+'</sub>')}</b><p>${d}</p></article>`).join('');
    $('biblio').querySelectorAll('[data-atomic]').forEach(b=>b.onclick=()=>{
      $('matterSearch').value=b.dataset.atomic;show();$('matterSearch').focus();$('matterSearch').select();
    });
    $('biblio').scrollTop=0;
  };
  const thermal=T=>{
    const {peak,flux}=blackbodyRB(T);
    $('thermalT').textContent=T.toLocaleString('fr-FR')+' K';
    $('thermalData').textContent='Pic spectral en longueur d’onde à '+nf(peak,1)+' nm · '+(peak<380?'ultraviolet':peak>780?'infrarouge':'visible')+' · flux émis '+flux.toExponential(3)+' W/m²';
  };
  for(const [id,T] of [['tempEarth',288],['tempSun',5772],['tempHot',25000]])
    $(id).onclick=()=>{$('matterTemp').value=Math.log10(T);thermal(T)};
  $('matterTemp').oninput=e=>thermal(Math.round(10**e.target.value));
  $('matterSearch').oninput=show;show();$('tempSun').click();
}
