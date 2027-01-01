// ===== LOT-1 : moteur physique (pur, sans affichage) =====
const Phys=(()=>{
const c=299792458,G=6.6743e-11,MJ=1.898e27,AL=c*31557600,g0=9.81;
// Ellis, longueurs en rayons de gorge : l' = p ; p' = b² l/(l²+1)² ; φ' = b/(l²+1)
const der=(l,p,b)=>{const r2=l*l+1;return[p,b*b*l/(r2*r2),b/r2]};
const rk4=(s,b,h)=>{const a=der(s[0],s[1],b),q=der(s[0]+h/2*a[0],s[1]+h/2*a[1],b),d=der(s[0]+h/2*q[0],s[1]+h/2*q[1],b),e=der(s[0]+h*d[0],s[1]+h*d[1],b);return s.map((x,i)=>x+h/6*(a[i]+2*q[i]+2*d[i]+e[i]))};
// Trajet complet depuis l0 avec p0 ; s'arrête à |l| > fin. derive = écart max à p² + b²/r² = 1
const rayon=(l0,p0,b,fin=60,pas=.02,garde)=>{let s=[l0,p0,0],der_=0,pts=garde?[s]:null;for(let i=0;i<20000;i++){s=rk4(s,b,pas*Math.sqrt(s[0]*s[0]+1));der_=Math.max(der_,Math.abs(s[1]*s[1]+b*b/(s[0]*s[0]+1)-1));if(garde)pts.push(s);if(Math.abs(s[0])>fin&&s[0]*s[1]>0)break}return{l:s[0],p:s[1],phi:s[2],derive:der_,pts}};
const angle=(s,b)=>s.phi+Math.atan2(b/Math.sqrt(s.l*s.l+1),s.p*Math.sign(s.l)); // direction dans le plan, côté de sortie
// déviation calculée : départ et arrivée très loin, donc sans effet d'arrêt
const deviation=b=>{const L=1e4,p=-Math.sqrt(1-b*b/(L*L+1)),f=rayon(L,p,b,L,.02);return{a:angle(f,b)-Math.atan2(b/Math.hypot(L,1),p),derive:f.derive}};
const K=k=>{let a=1,b=Math.sqrt(1-k*k);for(let i=0;i<40&&Math.abs(a-b)>1e-15;i++)[a,b]=[(a+b)/2,Math.sqrt(a*b)];return Math.PI/2/a};
const exacte=b=>2*K(1/b)-Math.PI;
const mini=a=>2*a*c*c/G,ellis=a=>Math.PI*a*c*c/G,rho=(a,l=0)=>-(c**4)/(8*Math.PI*G)*a*a/(l*l+a*a)**2;
const maree=(v,h,a,l=0)=>v*v*h*a*a/(l*l+a*a)**2,vmax=(h,a,g=1)=>a*Math.sqrt(g*g0/h);
const gamma=v=>1/Math.sqrt(1-v*v),decalage=(v,T)=>T*(1-1/gamma(v));
// Microlentille : images en rayons d'Einstein
const imgExt=b=>{let x=b+1;for(let i=0;i<60;i++)x-=(x-1/x**2-b)/(1+2/x**3);return x},imgInt=b=>{let y=1/Math.sqrt(b+1);for(let i=0;i<60;i++)y-=(-y+1/y**2-b)/(-1-2/y**3);return y};
const amplEllis=b=>{b=Math.max(b,1e-9);const i=1/imgExt(b)**3,j=1/imgInt(b)**3;return Math.abs(1/((1-i)*(1+2*i)))+Math.abs(1/((1-j)*(1+2*j)))};
const amplOrd=u=>(u*u+2)/(u*Math.sqrt(u*u+4));
// Schwarzschild, rs = 1 : ombre vue par un observateur immobile en r
const ombre=r=>Math.asin(1.5*Math.sqrt(3)*Math.sqrt(1-1/r)/r);
const capture=(r0,psi)=>{let x=[r0,0],f=Math.sqrt(1-1/r0),v=[-Math.cos(psi)*f,Math.sin(psi)],h2=(x[0]*v[1]-x[1]*v[0])**2;const ac=q=>{const r=Math.hypot(...q),k=-1.5*h2/r**5;return[q[0]*k,q[1]*k]};for(let i=0;i<60000;i++){const r=Math.hypot(...x);if(r<1)return true;if(r>200)return false;const h=.01*r/Math.hypot(...v),a=ac(x),m=[x[0]+h/2*v[0],x[1]+h/2*v[1]],w=[v[0]+h/2*a[0],v[1]+h/2*a[1]],d=ac(m);x=[x[0]+h*w[0],x[1]+h*w[1]];v=[v[0]+h*d[0],v[1]+h*d[1]]}return false};
// Direction asymptotique vue depuis l0, pour un rayon faisant l'angle psi avec +l (référence du contrôle GPU)
const sortie=(l0,psi)=>{const b=Math.sin(psi)*Math.sqrt(l0*l0+1),f=rayon(l0,Math.cos(psi),b,1e4,.01);return{cote:Math.sign(f.l),ang:angle(f,b)}};
const tests=()=>{const T=[],D=180/Math.PI,ok=(n,v,a,t,u='')=>T.push({n,v,a,t,u,ok:Math.abs(v-a)<=t});let der_=0;
 for(const[b,a]of[[1.05,119.36],[1.2,56.89],[1.5,27.37],[2,13.17],[4,2.92]]){const d=deviation(b);der_=Math.max(der_,d.derive);ok(`Déviation, b/a = ${String(b).replace('.',',')} : trajet calculé`,d.a*D,a,.5,'°');ok(`Déviation, b/a = ${String(b).replace('.',',')} : formule exacte`,exacte(b)*D,a,.01,'°')}
 const tr=rayon(20,-Math.sqrt(1-.81/401),.9,60);der_=Math.max(der_,tr.derive);ok('Rayon b/a = 0,9 : ressort de l’autre côté (−1)',Math.sign(tr.l),-1,0);
 ok('Contrainte p² + b²/r² = 1, écart maximal',der_,0,1e-3);
 ok('Matière exotique minimale, a = 1 m (× 10²⁷ kg)',mini(1)/1e27,2.69,.01);ok('… en masses de Jupiter',mini(1)/MJ,1.42,.01);ok('Densité à la gorge, a = 1 m (× 10⁴² J/m³)',rho(1)/1e42,-4.8,.05);
 {let s=0;const r=l=>Math.sqrt(l*l+1),n=40000;for(let i=0;i<n;i++){const t=-7.6+15.2*(i+.5)/n,z=Math.sinh(t),h=1e-3*r(z);s+=r(z)*(r(z+h)-2*r(z)+r(z-h))/h/h*Math.cosh(t)*15.2/n}ok('Intégrale de r·r″, dérivée numérique de la forme : π',s+2/Math.sinh(7.6),Math.PI,2e-3)}
 ok('Vitesse confortable, a = 1 m, h = 1,8 m',vmax(1.8,1),2.3,.05,' m/s');
 let m=9,um=0;for(let u=.5;u<4;u+=.002){const A=amplEllis(u);if(A<m){m=A;um=u}}ok('Luminosité minimale du trou de ver',m,.958,.001);ok('… atteinte vers u',um,1.67,.02);
 ok('Luminosité ordinaire à u = 1',amplOrd(1),1.342,.001);
 ok('Décalage, v = 0,99 c et T = 22,7 ans',decalage(.99,22.7),19.5,.05,' ans');
 const an2=2027-decalage(.99,22.7);ok('Voyage : départ 2027, arrivée',an2,2007.5,.05);ok('Arrivée après la création de la machine (écart en années, positif)',+(an2>2027-22.7),1,0);
 const o=ombre(10);ok('Trou noir : rayon juste dans l’ombre capturé',+capture(10,o*.99),1,0);ok('Trou noir : rayon juste hors de l’ombre libre',+capture(10,o*1.01),0,0);return T};
return{c,G,MJ,AL,g0,rayon,angle,deviation,exacte,mini,ellis,rho,maree,vmax,gamma,decalage,imgExt,imgInt,amplEllis,amplOrd,ombre,capture,sortie,tests}})();
// ===== Paradoxe du billard : boucle cohérente (d'après Echeverria, Klinkhammer et Thorne, 1991) =====
// Deux boules = la même à deux âges. Chocs élastiques, masses égales, rayon ra. Entrée en B (plan x = bx), sortie en A vers le haut, tau plus tôt.
const Bill=(()=>{const ra=.5,bx=10,A=[0,-8],bo=1.7;
const jeune=(t,y0)=>[-10+t,y0];
// état d'entrée e = [y, angle, vitesse, t] -> sortie de A : rotation de +90°, même écart, même vitesse, t - tau
const sortie=(e,tau)=>({p:[A[0]-e[0],A[1]],v:[-e[2]*Math.sin(e[1]),e[2]*Math.cos(e[1])],t:e[3]-tau});
const choc=(s,y0)=>{ // premier contact entre le jeune (vitesse 1 selon x) et le vieux
 const t0=Math.max(0,s.t),r=[s.p[0]+s.v[0]*(t0-s.t)+10-t0,s.p[1]+s.v[1]*(t0-s.t)-y0],w=[s.v[0]-1,s.v[1]],a=w[0]**2+w[1]**2,b=r[0]*w[0]+r[1]*w[1],c=r[0]**2+r[1]**2-4*ra*ra,d=b*b-a*c;if(d<=0||b>=0)return null;const h=(-b-Math.sqrt(d))/a;if(h<0)return null;const t=t0+h,n=[(r[0]+w[0]*h)/(2*ra),(r[1]+w[1]*h)/(2*ra)],k=w[0]*n[0]+w[1]*n[1];return{t,n,pj:jeune(t,y0),vj:[1+k*n[0],k*n[1]],pv:[s.p[0]+s.v[0]*(t-s.t),s.p[1]+s.v[1]*(t-s.t)],vv:[s.v[0]-k*n[0],s.v[1]-k*n[1]]}};
const entree=(c,y0)=>{if(!c)return[y0,0,1,bx+10];if(c.vj[0]<=.01)return null;const h=(bx-c.pj[0])/c.vj[0];return[c.pj[1]+c.vj[1]*h,Math.atan2(c.vj[1],c.vj[0]),Math.hypot(...c.vj),c.t+h]};
const suite=(e,tau,y0)=>{const c=choc(sortie(e,tau),y0);return c?entree(c,y0):null};
const resous=(tau,y0)=>{const S=[];let g=12345;const rnd=()=>(g=(g*16807)%2147483647)/2147483647;const F=e=>{const q=suite(e,tau,y0);return q&&q.map((v,i)=>v-e[i])};
 for(let q=0;q<1500;q++){let e=[y0+(rnd()-.5)*3,(rnd()-.5)*.5,.7+rnd()*.7,19+rnd()*4],f=F(e);if(!f)continue;
  for(let i=0;i<40&&f;i++){const N=Math.hypot(...f);if(N<1e-11)break;const J=[0,1,2,3].map(j=>{const u=[...e],h=1e-6;u[j]+=h;const z=F(u);return z&&z.map((v,k)=>(v-f[k])/h)});if(J.some(z=>!z)){f=null;break}const M=f.map((v,i)=>[J[0][i],J[1][i],J[2][i],J[3][i],-v]);let bad=0;for(let a=0;a<4;a++){let p=a;for(let b=a+1;b<4;b++)if(Math.abs(M[b][a])>Math.abs(M[p][a]))p=b;[M[a],M[p]]=[M[p],M[a]];if(Math.abs(M[a][a])<1e-13){bad=1;break}for(let b=0;b<4;b++)if(b!=a){const m=M[b][a]/M[a][a];for(let k=a;k<5;k++)M[b][k]-=m*M[a][k]}}if(bad){f=null;break}const d=M.map((r,i)=>r[4]/r[i]);let s=1,n=null;while(s>1e-3){const u=e.map((v,i)=>v+s*d[i]),z=F(u);if(z&&Math.hypot(...z)<N){e=u;n=z;break}s/=2}f=n}
  if(f&&Math.hypot(...f)<1e-8&&Math.abs(e[0])<bo&&e[2]>.05&&!S.some(u=>Math.hypot(...u.e.map((v,i)=>v-e[i]))<1e-4)){const c=choc(sortie(e,tau),y0);S.push({e,c,err:Math.hypot(...f)})}}
 return S.sort((a,b)=>Math.abs(a.e[1])-Math.abs(b.e[1]))};
return{ra,bx,A,bo,jeune,sortie,choc,entree,suite,resous}})();
