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
// ===== Kerr : rayons de lumière autour d'un trou noir en rotation (même schéma que le shader, pas plus fin) =====
// Unités GM/c² = 1. N : axe de rotation ; l'observateur (immobile par rapport aux horloges locales, « ZAMO ») est en z ; v : direction regardée.
const Kerr=(()=>{const dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
const isco=a=>{const z1=1+Math.cbrt(1-a*a)*(Math.cbrt(1+a)+Math.cbrt(1-a)),z2=Math.sqrt(3*a*a+z1*z1);return 3+z2-Math.sqrt((3-z1)*(3+z1+2*z2))};
const repere=(a,r,N)=>{const u=N[2],s2=1-u*u,n=[0,0,1],ph=un(cx(N,n)),th=cx(ph,n),Sg=r*r+a*a*u*u,De=r*r-2*r+a*a,A=(r*r+a*a)**2-De*a*a*s2;return{u,s2,n,ph,th,Sg,De,gp:Math.sqrt(A*s2/Sg),al:Math.sqrt(Sg*De/A),om:2*a*r/A}};
const suis=(a,r,N,v,pas=.02)=>{const q=repere(a,r,N),L=-q.gp*dt(v,q.ph),E=q.al+q.om*L,xi=L/E,pt=Math.sqrt(q.Sg)*dt(v,q.th)/E;let y=1/r,p=-Math.sqrt(q.De*q.Sg)*v[2]/E*y*y,n=q.n,w=q.th.map((t,i)=>pt*t-xi/Math.sqrt(q.s2)*q.ph[i]),psi=0;const et=pt*pt-a*a*q.u**2+xi*xi*q.u**2/q.s2,B=a*a-xi*xi-et,K=et+(xi-a)**2,rp=1+Math.sqrt(1-a*a),R=y=>B*y+3*K*y*y-2*a*a*et*y**3,W=(n,w)=>{const z=dt(n,N),k=dt(w,w);return n.map((x,i)=>-k*x+a*a*z*(N[i]-z*x))};
 for(let i=0;i<9000;i++){if(y*rp*1.008>1)return{pris:true};if(y<5e-4&&p<0)break;const h=pas*y,ym=y+h/2*p,pm=p+h/2*R(y),rm=1/ym,d=W(n,w),nm=n.map((x,i)=>x+h/2*w[i]),wm=w.map((x,i)=>x+h/2*d[i]),e=W(nm,wm);psi-=h*(a*(rm*rm+a*a-a*xi)/Math.max(1e-3,rm*rm-2*rm+a*a)-a);y+=h*pm;p+=h*R(ym);n=un(n.map((x,i)=>x+h*wm[i]));w=w.map((x,i)=>x+h*e[i])}
 const d=un(n.map((x,i)=>-p*x+y*w[i])),c=Math.cos(psi),s=Math.sin(psi),k=cx(N,d),z=dt(N,d);return{pris:false,d:d.map((x,i)=>x*c+k[i]*s+N[i]*z*(1-c))}};
// Bord de l'ombre : rayons qui tournent sans fin (orbites sphériques de la lumière), vus par l'observateur
const bord=(a,r,N)=>{a=Math.max(.005,a);const q=repere(a,r,N),r1=2*(1+Math.cos(2/3*Math.acos(-a))),r2=2*(1+Math.cos(2/3*Math.acos(a))),H=[];for(let i=0;i<=240;i++){const x=r1+(r2-r1)*(1-Math.cos(Math.PI*(i+.01)/240.02))/2,xi=-(x**3-3*x*x+a*a*x+a*a)/(a*(x-1)),et=-(x**3)*(x**3-6*x*x+9*x-4*a*a)/(a*a*(x-1)**2),t2=et+a*a*q.u**2-xi*xi*q.u**2/q.s2;if(t2<0)continue;const L=xi*q.al/(1-xi*q.om),E=q.al+q.om*L,vp=-L/q.gp,vt=Math.sqrt(t2)*E/Math.sqrt(q.Sg),k=1-vp*vp-vt*vt;if(k<0)continue;H.push([vp,vt,-Math.sqrt(k)])}return[...H,...H.slice().reverse().map(h=>[h[0],-h[1],h[2]])].map(h=>[0,1,2].map(i=>h[0]*q.ph[i]+h[1]*q.th[i]+(i==2?h[2]:0)))};
// Demi-largeur de l'ombre, mesurée avec les rayons, du côté s = +1 ou -1 de l'équateur
const largeur=(a,r,N,s)=>{const ph=un(cx(N,[0,0,1]));let x=0,y=1.4;for(let i=0;i<34;i++){const m=(x+y)/2;suis(a,r,N,[s*Math.sin(m)*ph[0],s*Math.sin(m)*ph[1],-Math.cos(m)]).pris?x=m:y=m}return x};
const tests=()=>{const T=[],q=(n,v,a,t,u='')=>T.push({n,v,a,t,u,ok:Math.abs(v-a)<=t}),d=180/Math.PI,E=[0,1,0],r=30;const o=Phys.ombre(r/2);q('Kerr 3D : sans rotation, l’ombre est celle de Schwarzschild',largeur(0,r,E,1)*d,o*d,.02,'°');const A=largeur(.99,r,E,1),B=largeur(.99,r,E,-1),C=bord(.99,r,E).map(v=>Math.atan2(v[0],-v[2]));q('Kerr 3D : rotation 0,99, bord gauche contre la formule exacte',-B*d,Math.min(...C)*d,.03,'°');q('Kerr 3D : rotation 0,99, bord droit contre la formule exacte',A*d,Math.max(...C)*d,.03,'°');T.push({n:'Kerr 3D : l’ombre est décalée par la rotation (rapport des deux côtés, au moins 1,5)',v:Math.max(A/B,B/A),a:1.5,t:0,u:'',ok:Math.max(A/B,B/A)>1.5});q('Kerr 3D : dernière orbite stable, rotation 0,998',isco(.998),1.237,.001,' GM/c²');return T};
return{suis,bord,largeur,isco,tests}})();
// ===== Voyage rapide : aberration et décalage Doppler (vitesse b, en part de c, selon l'axe z) =====
const Lor=(()=>{const repos=(v,b)=>{const g=1/Math.sqrt(1-b*b),k=1-b*v[2];return{v:[v[0]/(g*k),v[1]/(g*k),(v[2]-b)/k],D:1/(g*k)}},vu=(v,b)=>repos(v,-b);
const tests=()=>{const T=[],q=(n,v,a,t,u='')=>T.push({n,v,a,t,u,ok:Math.abs(v-a)<=t}),s=[Math.sin(1.1),0,Math.cos(1.1)];q('Vitesse nulle : la direction ne change pas',repos(s,0).v[2],s[2],0);const r=repos(vu(s,.8).v,.8);q('Aberration : aller et retour sans perte',Math.hypot(...r.v.map((x,i)=>x-s[i])),0,1e-12);q('Aberration à 0,99 c : la moitié avant du ciel tient dans un cône de demi-angle',Math.acos(vu([1,0,0],.99).v[2])*180/Math.PI,Math.acos(.99)*180/Math.PI,1e-9,'°');q('Doppler droit devant à 0,6 c',repos([0,0,1],.6).D,2,1e-12,' fois la fréquence');return T};return{repos,vu,tests}})();
