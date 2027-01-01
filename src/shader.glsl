#version 300 es
precision highp float;precision highp int;
uniform vec2 R,J;uniform float L,LB,Z,G,SP;uniform mat3 M;uniform int DBG;uniform highp sampler2D tJ,tA,tS,tV,tR,tT,tE;uniform int ty[2];uniform mat3 MQ[2],MB[2],ML[2];uniform vec3 O[2],SU[2];uniform vec4 LU[2],PL[10];uniform vec2 VS;uniform float DK,BZ,SPN,ISC;uniform vec3 ND;out vec4 o;

const float PI=3.14159265;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 eqr(vec3 n){return vec2(atan(n.y,n.x)/(2.*PI)+.5,.5-asin(clamp(n.z,-1.,1.))/PI);}
float px;// angle couvert par un pixel, après déformation
vec3 tx(sampler2D t,vec2 u,float ech,float b){float w=float(textureSize(t,0).x);return textureLod(t,u,max(0.,log2(ech*w/(2.*PI))+b)).rgb;}
// Couleur d'un corps noir (approximation de Helland), linéaire
vec3 noir(float K){float t=K/100.;vec3 c;c.r=t<=66.?1.:1.2929*pow(t-60.,-.1332);c.g=t<=66.?.39*log(t)-.6318:1.1299*pow(t-60.,-.0755);c.b=t>=66.?1.:t<=19.?0.:.5432*log(t-10.)-1.1963;return pow(clamp(c,0.,1.),vec3(2.2));}
float ZZ=.002,DP=1.;// fréquence reçue / fréquence émise
// Corps noir vu avec un décalage D : il reste un corps noir, à la température T x D. Rapport exact à 610, 550 et 465 nm.
vec3 dop(float T){vec3 h=vec3(23587.,26160.,30942.)/T;return (exp(min(h,vec3(80.)))-1.)/(exp(min(h/DP,vec3(80.)))-1.);}
vec3 etoiles(vec3 q,float z){vec3 a=abs(q);int f;vec2 u;if(a.x>=a.y&&a.x>=a.z){f=q.x>0.?0:1;u=q.yz/a.x;}else if(a.y>=a.z){f=q.y>0.?2:3;u=q.xz/a.y;}else{f=q.z>0.?4:5;u=q.xy/a.z;}
ivec2 c=clamp(ivec2((u*.5+.5)*48.),0,47);vec3 s=vec3(0);float sg=(.00052*z+.00008)*clamp(px/ZZ*.8,1.,5.);for(int i=0;i<4;i++){vec4 e=texelFetch(tE,ivec2(c.x*8+i*2,c.y+48*f),0);if(e.w<=0.)break;float bv=texelFetch(tE,ivec2(c.x*8+i*2+1,c.y+48*f),0).x;vec3 w=q-e.xyz;float d2=dot(w,w);float K=4600.*(1./(.92*bv+1.7)+1./(.92*bv+.62));s+=noir(K)*dop(K)/max(dop(5772.),vec3(1e-9))*e.w*2.4*(exp(-d2/(sg*sg))+.012*sg/(sqrt(d2)+sg*1.5)*smoothstep(.011,.0,sqrt(d2)));}return s;}
vec3 ciel(vec3 d,int i){vec3 q=MQ[i]*d;const mat3 GA=mat3(-.0548755604,.4941094279,-.8676661490,-.8734370902,-.4448296300,-.1980763734,-.4838350155,.7469822445,.4559837762);vec3 g=GA*q;vec2 u=vec2(.5-atan(g.y,g.x)/(2.*PI),.5+asin(clamp(g.z,-1.,1.))/PI);vec3 m=tx(tV,u,px,1.6);m=pow(m,vec3(1.25))*2.3;vec3 c=m+etoiles(q,Z);
for(int k=0;k<5;k++){vec4 p=PL[i*5+k];float r=length(d-p.xyz);float s=.0007*Z+.0001;c+=p.w*vec3(1.,.93,.82)*(exp(-r*r/(s*s))+.015*s/(r+s)*smoothstep(.02,0.,r));}
float a=acos(clamp(dot(d,SU[i]),-1.,1.)),ra=ty[i]==0?.00465:.000487,j=(ty[i]==0?1.:.25)*(i==0?VS.x:VS.y);if(a<ra){float mu=sqrt(1.-a*a/(ra*ra));c+=vec3(1.,.96,.9)*40.*(.4+.6*mu);}if(ty[i]==0&&j<.05&&a<.05){vec2 h=eqr(normalize(cross(d,SU[i])));c+=(1.-j*20.)*vec3(.85,.9,1.)*.9*exp(-max(0.,a-ra)*(260.+120.*sin(h.x*38.)))*step(ra*.98,a);}// couronne : illustration
c+=vec3(1.,.9,.78)*j*(.0011/(a*a+.0004)+.0016/(a+.03)*smoothstep(1.2,.0,a));return c;}
vec3 lune(vec3 d,int i,vec3 c){vec4 L=LU[i];if(L.w<=0.)return c;vec3 w=d-L.xyz*dot(d,L.xyz);float r=length(w)/L.w;if(dot(d,L.xyz)<0.||r>1.)return c+vec3(.8,.85,1.)*.0006*max(0.,ND.x)/(r*r+.5)*step(0.,dot(d,L.xyz));vec3 n=w/L.w-L.xyz*sqrt(1.-r*r);float mu0=dot(n,SU[i]),mu=sqrt(1.-r*r);vec2 u=eqr(ML[i]*n);float al=textureLod(tS,u,max(0.,log2(px/L.w*326.))).g;al=pow(al,2.2);float l=mu0>0.?2.*mu0/(mu0+mu+.02):0.;return vec3(1.,.97,.92)*al*(l*.95+.006);}
// Terre : rayon 1, diffusion de Rayleigh, océans, relief, nuages, villes
vec3 terre(vec3 d,int i,vec3 fond){vec3 o=O[i],v=MB[i]*d,s=MB[i]*SU[i];float b=dot(o,v),cc=dot(o,o)-1.,D=b*b-cc;const vec3 tau=vec3(.046,.108,.265);float ph=.75*(1.+pow(dot(v,s),2.));
if(D<0.||b>0.){if(b>0.)return fond;float p=sqrt(dot(o,o)-b*b)-1.;vec3 q=normalize(o-b*v);float m0=dot(q,s),H=.00133;float col=39.*exp(-p/H);float ap=col/38.;vec3 T=exp(-tau*col);float jour=smoothstep(-.16,.12,m0);vec3 S=(1.-T)*ph*1.15*jour*exp(-tau*6.*exp(-max(m0,0.)*9.));return fond*T+S*vec3(1.)+vec3(.02,.05,.022)*exp(-pow((p-.015)/.0022,2.))*.25;}
float t=-b-sqrt(D);vec3 n=normalize(o+t*v);float e=px*t/max(.12,-dot(n,v));vec2 u=eqr(n);float la=asin(clamp(n.z,-1.,1.));vec3 E=normalize(vec3(-n.y,n.x,1e-5)),N=cross(n,E);
float w=max(1./2048.,e/(2.*PI));float lz=max(0.,log2(e*326.));float h0=textureLod(tS,u,lz).r,hx=textureLod(tS,u+vec2(w,0),lz).r,hy=textureLod(tS,u-vec2(0,w*2.),lz).r;vec3 a=tx(tA,u,e,-.3);float eau=smoothstep(.4,.6,a.b);
float ec=max(.15,cos(la));vec3 nr=normalize(n-(1.-eau)*.0052*((hx-h0)/(w*2.*PI*ec)*E+(hy-h0)/(w*2.*PI)*N));
vec3 al=tx(tJ,u,e,-.2);al=mix(al*1.05,vec3(.008,.028,.07)+al*.12,eau*(1.-smoothstep(.35,.6,al.r)));
float m0=dot(n,s),mr=max(0.,dot(nr,s)),mv=max(.03,-dot(n,v));
vec2 us=u;vec3 sh=normalize(n+s*.004);float ns=textureLod(tA,eqr(sh),max(0.,log2(e*326.))).g;float nu=smoothstep(.06,.85,a.g);
float am0=1./(max(m0,0.)+.025),amv=1./(mv+.02);vec3 Ts=exp(-tau*am0),Tv=exp(-tau*amv);float jr=smoothstep(-.02,.06,m0);
vec3 L=al*(mr*1.15*Ts*(1.-.55*ns)+vec3(.03,.055,.1)*max(0.,m0+.08))*jr;
vec3 hv=normalize(s-v);float sp=pow(max(0.,dot(n,hv)),260.)*9.+pow(max(0.,dot(n,hv)),34.)*.35;float fr=.02+.98*pow(1.-mv,5.);L+=eau*(1.-nu)*sp*(fr+.05)*Ts*jr*vec3(1.,.95,.85)*2.2;
float cm=smoothstep(-.06,.25,m0);vec3 N2=vec3(.95)*(max(0.,m0+.03)*1.05)*exp(-tau*am0*.75)+vec3(.02,.03,.05)*cm;L=mix(L,N2,nu*.93);
float nuit=1.-smoothstep(-.18,.0,m0);L+=pow(a.r,1.5)*vec3(1.,.68,.34)*1.9*nuit*(1.-.75*nu);L+=vec3(.0012,.0018,.0035)*nuit;
vec3 S=(1.-exp(-tau*amv*.95))*ph*.62*smoothstep(-.12,.35,m0)*exp(-tau*am0*.55);return L*Tv+S;}
// Saturne : rayon équatorial 1, aplatissement 0,902, anneaux selon leurs rayons mesurés
float anA(float r,out vec3 k){float x=(r*60268.-65338.)/77732.;k=vec3(0);if(x<0.||x>1.)return 0.;vec4 c=textureLod(tT,vec2(x,.5),max(0.,log2(px*2200.)));k=c.rgb;return c.a;}
vec3 saturne(vec3 d,int i,vec3 fond){vec3 o=O[i],v=MB[i]*d,s=MB[i]*SU[i],f=vec3(1.,1.,1./.90204);vec3 O2=o*f,V=v*f,S2=s*f;float A=dot(V,V),B=dot(O2,V),C=dot(O2,O2)-1.,D=B*B-A*C;float tp=D>0.&&B<0.?(-B-sqrt(D))/A:1e9;float tr=-o.z/v.z;vec3 c=fond;
if(tp<1e8){vec3 p=o+tp*v,n=normalize(p*f*f);float m0=max(0.,dot(n,s)),mv=max(.02,-dot(n,v));float la=asin(clamp(p.z/.90204/length(p*f),-1.,1.));vec3 al=textureLod(tR,vec2(atan(p.y,p.x)/(2.*PI)+.5,.5-la/PI),max(0.,log2(px*3.*82./mv))).rgb;float k=-p.z/s.z;float om=1.;if(k>0.){vec3 w;om=1.-.88*anA(length((p+k*s).xy),w);}vec3 w;c=al*1.25*pow(m0,.85)*pow(mv,.18)*om;c+=al*.018*(1.-m0)*smoothstep(-.6,.2,dot(n,s));}
if(tr>0.&&tr<tp){vec3 p=o+tr*v,k;float a=anA(length(p.xy),k);if(a>0.){float B3=dot(p*f,S2),A3=dot(S2,S2),C3=dot(p*f,p*f)-1.,D3=B3*B3-A3*C3;float om=D3>0.&&B3<0.?smoothstep(.0,.02,D3)*-1.+1.:1.;bool me=o.z*s.z>0.;float l=me?1.25*(.55+.45*abs(s.z)/(abs(s.z)+abs(v.z))*2.):.55*(1.-a)+.1;c=mix(c,k*k*2.1*l*om,a);}}return c;}
vec3 scene(vec3 d,int i){vec3 c=lune(d,i,ciel(d,i));return ty[i]==0?terre(d,i,c):saturne(d,i,c);}
vec3 grid(vec3 d,vec3 c,vec3 g){float la=asin(clamp(d.y,-1.,1.))*5.7295780,lo=atan(d.x,d.z)*5.7295780,cl=max(.05,cos(la/5.7295780));float e=min(abs(fract(lo+.5)-.5)*cl,abs(fract(la+.5)-.5));return mix(c,g,.8*G*smoothstep(.03,.012,e));}
// Direction de sortie ; w = +1 notre ciel, -1 l'autre, 0 horizon
vec4 ellis(vec3 v,float l0){float pl=v.z,s=length(v.xy);vec3 t=s>1e-6?vec3(v.xy/s,0.):vec3(1,0,0),z=vec3(0,0,1);float l=l0,b=s*sqrt(l*l+1.),f=0.,b2=b*b;
for(int i=0;i<230;i++){float r2=l*l+1.,d=.045*sqrt(r2);float lm=l+.5*d*pl,pm=pl+.5*d*b2*l/(r2*r2),m2=lm*lm+1.;l+=d*pm;pl+=d*b2*lm/(m2*m2);f+=d*b/m2;if(abs(l)>60.&&l*pl>0.)break;}
float r=sqrt(l*l+1.),g=l>0.?1.:-1.;vec3 er=cos(f)*z+sin(f)*t,et=-sin(f)*z+cos(f)*t;return vec4(normalize(pl*g*er+b/r*et),g);}

// Kerr : trou noir en rotation, unités GM/c² = 1. Temps de Mino : r suit un polynôme, la direction n une équation
// sans singularité aux pôles, et l'entraînement de l'espace (psi) s'ajoute comme une rotation autour de l'axe ND.
vec3 tourn(vec3 p,float a){return p*cos(a)+cross(ND,p)*sin(a)+ND*dot(ND,p)*(1.-cos(a));}
vec4 trou(vec3 v,float rs,out vec4 dq){dq=vec4(0);float a=SPN,a2=a*a,r=2.*rs,rp=1.+sqrt(1.-a2);vec3 n=vec3(0,0,1);float u=ND.z,s2=1.-u*u;vec3 ph=normalize(cross(ND,n)),th=cross(ph,n);
float Sg=r*r+a2*u*u,De=r*r-2.*r+a2,A=(r*r+a2)*(r*r+a2)-De*a2*s2,gp=sqrt(A*s2/Sg),al=sqrt(Sg*De/A),om=2.*a*r/A,L=-gp*dot(v,ph),E=al+om*L,xi=L/E,y=1./r,p=-sqrt(De*Sg)*dot(v,n)/E*y*y,pt=sqrt(Sg)*dot(v,th)/E;
vec3 w=pt*th-xi/sqrt(s2)*ph;float et=pt*pt-a2*u*u+xi*xi*u*u/s2,B=a2-xi*xi-et,K1=et+(xi-a)*(xi-a),psi=0.,tr=1.,ri=ISC;vec3 e1=normalize(cross(ND,vec3(.31,.17,.93))),e2=cross(ND,e1);
for(int i=0;i<480;i++){if(y*rp*1.008>1.)return vec4(0);if(y<.006&&p<0.)break;float h=.034*y,g=.5*h,z0=dot(n,ND);
float ym=y+g*p,pm=p+g*(B*y+3.*K1*y*y-2.*a2*et*y*y*y),rm=1./ym;vec3 nm=n+g*w,wm=w+g*(-dot(w,w)*n+a2*z0*(ND-z0*n));float zm=dot(nm,ND);
float y1=y+h*pm,q1=psi-h*(a*(rm*rm+a2-a*xi)/max(1e-3,rm*rm-2.*rm+a2)-a);p+=h*(B*ym+3.*K1*ym*ym-2.*a2*et*ym*ym*ym);vec3 n1=normalize(n+h*wm);w+=h*(-dot(wm,wm)*nm+a2*zm*(ND-zm*nm));float z1=dot(n1,ND);
if(DK>.5&&z0*z1<0.){float f=z0/(z0-z1),R=1./mix(y,y1,f);if(R>ri&&R<26.){float q=pow(R,1.5),ut=(q+a)/sqrt(max(1e-4,R*R*R-3.*R*R+2.*a*q)),G1=1./(E*ut*(1.-xi/(q+a)));float F=pow(ri/R,3.)*(1.-sqrt(ri/R))/.05666;float T=9500.*pow(6./ri,.75)*pow(F,.25)*G1;vec3 P=tourn(normalize(mix(n,n1,f)),mix(psi,q1,f));float fi=atan(dot(P,e2),dot(P,e1)),R2=R*.5,nn=0.,am=.5;for(int k=0;k<4;k++){float fq=pow(2.,float(k));vec2 k2=vec2(R2*2.6*fq,(fi/(2.*PI)+R2*.11)*6.*fq);vec2 ii=floor(k2),ff=fract(k2);ff=ff*ff*(3.-2.*ff);float per=6.*fq;nn+=am*mix(mix(h1(vec2(ii.x,mod(ii.y,per))),h1(vec2(ii.x+1.,mod(ii.y,per))),ff.x),mix(h1(vec2(ii.x,mod(ii.y+1.,per))),h1(vec2(ii.x+1.,mod(ii.y+1.,per))),ff.x),ff.y);am*=.5;}
float op=smoothstep(ri,ri*1.1,R)*smoothstep(26.,18.,R)*(.55+.45*nn);dq.rgb+=tr*op*noir(clamp(T,1100.,30000.))*F*pow(G1,4.)*(.45+1.1*nn)*.42*pow(6./ri,1.9);dq.a=1.;tr*=1.-op*.92;if(tr<.02)return vec4(0);}}
y=y1;n=n1;psi=q1;}
dq.a=1.-tr;return vec4(normalize(tourn(-p*n+y*w,psi)),1.);}
void main(){vec2 f=gl_FragCoord.xy;
if(DBG==1){float a=3.14159265*(f.x/R.x);o=ellis(vec3(sin(a),0,cos(a)),L);return;}
if(DBG==2){float a=3.14159265*(f.x/R.x-.5)*.8;vec4 x;o=trou(normalize(vec3(sin(a),.2*cos(a),-cos(a))),LB,x);return;}
f+=J;vec2 c=R*.5,e=R;bool bh=false;if(SP>.5){bool ho=R.x>=R.y*.9;bh=ho?f.x>R.x*.5:f.y<R.y*.5;if(ho){c.x=R.x*(bh?.75:.25);e.x*=.5;}else{c.y=R.y*(bh?.25:.75);e.y*=.5;}if(abs(ho?f.x-R.x*.5:f.y-R.y*.5)<1.5){o=vec4(.6);return;}}
float zz=Z*2./min(e.x,e.y);ZZ=zz;vec3 v=M*normalize(vec3((f-c)*zz,-1.));if(BZ!=0.){float ga=1./sqrt(1.-BZ*BZ),k=1.-BZ*v.z;DP=1./(ga*k);v=vec3(v.xy/(ga*k),(v.z-BZ)/k);}// aberration : direction vue par le voyageur -> direction au repos
vec4 dq=vec4(0);vec4 d=bh?trou(v,LB,dq):ellis(v,L);
vec3 ax=dFdx(d.xyz),ay=dFdy(d.xyz);px=clamp(max(length(ax),length(ay)),zz*.05,.35);/*GR*/if(d.w==0.){o=vec4(dq.rgb,1);return;}
int i=d.w>0.?0:1;vec3 q=i==0?d.xyz:vec3(-d.x,d.yz);// un miroir rétablit la droite et la gauche de l'autre côté
vec3 k=grid(q,scene(q,i)*dop(5772.),i==0?vec3(.35,.6,1.):vec3(1.,.75,.3))*(1.-dq.a)+dq.rgb;o=vec4(min(k,vec3(40.)),1.);}
