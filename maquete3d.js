// Maquete 3D opcional do estádio (Three.js r128). Carregada só quando alguém abre o modo 3D.
// Uso: Maquete3D.abrir(caixa, setores, aoEscolher) -> {foca(id), pausa(), retoma(), tam()}
// O modelo é ilustrativo (não é o Maracanã em escala); a escolha do setor leva para a foto real.
window.Maquete3D={abrir(caixa,setores,aoEscolher){
const DIR={Leste:0,Sul:90,Oeste:180,Norte:270};
const SETORES=setores.map(s=>({...s,dir:DIR[s.lado],nivel:s.nivel==='Superior'?1:0,cor:'#f2b90f'}));
const R3=new THREE.WebGLRenderer({antialias:true,alpha:true});
R3.setPixelRatio(Math.min(devicePixelRatio,2));caixa.appendChild(R3.domElement);
R3.outputEncoding=THREE.sRGBEncoding;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=.8;
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.3,2000);
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
cena.add(new THREE.HemisphereLight(0x9fb6d8,0x1a2016,.28));
// refletor principal: vem da cobertura do lado Leste e banha a arquibancada Oeste (única luz com sombra)
const sol=new THREE.DirectionalLight(0xfff3df,1.9);sol.position.set(55,95,8);sol.target.position.set(-66,6,0);cena.add(sol,sol.target);
sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0004;sol.shadow.normalBias=.04;
Object.assign(sol.shadow.camera,{left:-75,right:75,top:40,bottom:-40,near:40,far:260});
const preenche=new THREE.DirectionalLight(0xbcd2ff,.5);preenche.position.set(-40,120,-60);cena.add(preenche);
// ambiente para reflexos: céu noturno com faixas de refletores (vira mapa de reflexo pré-filtrado)
{const e=new THREE.Scene();e.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,12),new THREE.MeshBasicMaterial({color:0x0c1424,side:THREE.BackSide})));
 for(let a=0;a<360;a+=30){const b=new THREE.Mesh(new THREE.BoxGeometry(14,2,2),new THREE.MeshBasicMaterial({color:0xfff2d6}));b.position.set(38*Math.cos(a*Math.PI/180),22,38*Math.sin(a*Math.PI/180));b.lookAt(0,22,0);e.add(b)}
 const chaoE=new THREE.Mesh(new THREE.CircleGeometry(48,24),new THREE.MeshBasicMaterial({color:0x1d3a22}));chaoE.rotation.x=-Math.PI/2;chaoE.position.y=-10;e.add(chaoE);
 const pm=new THREE.PMREMGenerator(R3);cena.environment=pm.fromScene(e,.02).texture;pm.dispose()}
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rad=d=>d*Math.PI/180;
const P=(rx,rz,a,y)=>V(rx*Math.cos(rad(a)),y,rz*Math.sin(rad(a)));
// faixa curva entre dois anéis elípticos [rx,rz,y]
function faixa(p,q,a0,a1,mat,n=48){
  const v=[],ix=[];
  for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;[p,q].forEach(c=>{const t=P(c[0],c[1],a,c[2]);v.push(t.x,t.y,t.z)})}
  for(let k=0;k<n;k++){const i=k*2;ix.push(i,i+1,i+2,i+1,i+3,i+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
  mat.side=THREE.DoubleSide;const m=new THREE.Mesh(g,mat);cena.add(m);return m;
}
const lam=(c,r=.88)=>new THREE.MeshStandardMaterial({color:lin(c),roughness:r,metalness:0}),bas=(c,o=1)=>new THREE.MeshBasicMaterial({color:lin(c),transparent:o<1,opacity:o,depthWrite:o===1});
const linha=(pts,c,o=1)=>{const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:c,transparent:o<1,opacity:o}));cena.add(l);return l};
// gramado com listras e marcações
const cv=document.createElement('canvas');cv.width=740;cv.height=1130;const c=cv.getContext('2d'),E=10;
for(let k=0;k<20;k++){c.fillStyle=k%2?'#2f8f3a':'#277d31';c.fillRect(0,k*56.5,740,57)}
for(let k=0;k<14000;k++){c.fillStyle=k%2?'#ffffff0d':'#00000014';c.fillRect(Math.random()*740,Math.random()*1130,2,5)}
c.strokeStyle='#eef8ee';c.lineWidth=3;c.translate(30,40);
c.strokeRect(0,0,68*E,105*E);c.beginPath();c.moveTo(0,525);c.lineTo(680,525);c.stroke();
c.beginPath();c.arc(340,525,91.5,0,7);c.stroke();
[0,1].forEach(l=>{const y=h=>l?1050-h:0;c.strokeRect(138.5,y(165),403,165);c.strokeRect(248.5,y(55),183,55);c.beginPath();c.arc(340,l?940:110,91.5,l?Math.PI+.64:.64,l?2*Math.PI-.64:Math.PI-.64);c.stroke()});
const tex=new THREE.CanvasTexture(cv);tex.anisotropy=8;tex.encoding=THREE.sRGBEncoding;
const gram=new THREE.Mesh(new THREE.PlaneGeometry(74,113),new THREE.MeshBasicMaterial({map:tex}));gram.rotation.x=-Math.PI/2;gram.position.y=.2;cena.add(gram);
const chao=new THREE.Mesh(new THREE.CircleGeometry(1,96),lam(0x1d4f2a));chao.rotation.x=-Math.PI/2;chao.scale.set(52,70,1);cena.add(chao);
// traves
[-52.5,52.5].forEach(z=>{const d=Math.sign(z)*2.4;linha([V(-3.7,0,z),V(-3.7,2.5,z),V(3.7,2.5,z),V(3.7,0,z)],0xffffff);[-3.7,3.7].forEach(x=>linha([V(x,2.5,z),V(x,0,z+d)],0xffffff,.7))});
// placas de LED, mureta, anel de camarotes e fachada
// (o arco 136°–224° fica livre para os camarotes do setor em alta qualidade)
faixa([73,91,14],[73,91,18.4],224,496,lam(0x101820),150);faixa([73.1,91.1,15.2],[73.1,91.1,17],224,496,bas(0xbfdcff,.55),150);
faixa([101,119,0],[101,119,35],0,360,lam(0x4c5660),180);
for(let a=0;a<360;a+=5)linha([P(102,120,a,0),P(102,120,a,38)],0xcfd6da,.55);
// arquibancadas e cadeiras
const TIER=[{p:[51,69,2],q:[73,91,14],n:14},{p:[75,93,18.4],q:[99,117,35],n:17}];
const cadeira=new THREE.BoxGeometry(.78,.3,.62),encosto=new THREE.BoxGeometry(.78,.65,.14);encosto.translate(0,.4,.28);
function junta(a,b){const g=new THREE.BufferGeometry(),x=a.toNonIndexed(),y=b.toNonIndexed();['position','normal'].forEach(n=>g.setAttribute(n,new THREE.Float32BufferAttribute([...x.attributes[n].array,...y.attributes[n].array],3)));return g}
const geoC=junta(cadeira,encosto);
let semente=7;const rnd=()=>(semente=(semente*16807)%2147483647)/2147483647;
const blocos={},alvos=[],obj=new THREE.Object3D();
// cadeira virada para o campo, encosto do lado de fora
const orienta=(a,T)=>Math.atan2(Math.cos(rad(a))/T.q[0],Math.sin(rad(a))/T.q[1]);
const mosaico=(a,f,k)=>{const o=Math.sin(rad(a)*9+f*k)+(rnd()-.5)*.5;return lin(o>.6?0xf2b90f:o<-.85?0xdfe5ea:0x1a4fa3)};
// ---------- setor piloto em alta qualidade: medir visual e desempenho antes dos outros sete ----------
const HQ='oeste-inf';
function geoCadeiraHQ(){ // perfil lateral (x = frente/trás, y = altura) extrudado na largura do assento
  const s=new THREE.Shape();
  s.moveTo(.21,.39);s.quadraticCurveTo(.235,.42,.2,.445);s.lineTo(-.11,.425);s.quadraticCurveTo(-.17,.43,-.175,.5);
  s.lineTo(-.215,.86);s.quadraticCurveTo(-.23,.9,-.255,.86);s.lineTo(-.215,.48);s.quadraticCurveTo(-.2,.39,-.12,.385);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:1,curveSegments:3});
  g.translate(0,0,-.21);g.rotateY(Math.PI/2);
  const pe=new THREE.BoxGeometry(.06,.39,.07);pe.translate(0,.195,.02);
  return junta(g,pe);
}
function setorHQ(s,T,a0,a1,mats){
  const N=28,grau=a1-a0,rise=(T.q[2]-T.p[2])/N,em=f=>[0,1,2].map(i=>T.p[i]+(T.q[i]-T.p[i])*f/N);
  const ALAS=7,LARG=1.3,VOM=[1.5/ALAS,5.5/ALAS],VOM_F0=13,VOM_N=5,VOM_L=2.6;
  const piso=lam(0x9a9fa3,.92),espelho=lam(0x6b7278,.9),metal=new THREE.MeshStandardMaterial({color:lin(0xcfd4d8),metalness:.9,roughness:.28});
  [piso,espelho].forEach(m=>mats.push({m,cor:m.color.clone()}));
  const lugares=[];
  for(let f=0;f<N;f++){ // piso e espelho de cada fila (0,79 m de profundidade, 0,43 m de altura)
    const A=em(f),B=em(f+1),meio=[B[0],B[1],A[2]];
    [[A,meio,piso],[meio,B,espelho]].forEach(([u,w,m])=>{const me=faixa(u,w,a0,a1,m,96);me.receiveShadow=true;me.userData.s=s;alvos.push(me)});
    const r=em(f+.55),comp=rad(grau)*(r[0]+r[1])/2;
    for(let x=.25;x<comp;x+=.5){
      const fr=x/comp;
      if(Math.abs(fr*ALAS-Math.round(fr*ALAS))*comp/ALAS<LARG/2+.1)continue; // escadas
      if(f>=VOM_F0&&f<VOM_F0+VOM_N&&VOM.some(c=>Math.abs(fr-c)*comp<VOM_L/2+.35))continue; // acessos
      lugares.push({t:P(r[0],r[1],a0+grau*fr,A[2]),a:a0+grau*fr,f});
    }
  }
  // cadeiras com encosto anatômico
  const mc=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42});
  const inst=new THREE.InstancedMesh(geoCadeiraHQ(),mc,lugares.length);
  lugares.forEach((l,i)=>{obj.position.copy(l.t);obj.rotation.set(0,orienta(l.a,T),0);obj.updateMatrix();inst.setMatrixAt(i,obj.matrix);inst.setColorAt(i,mosaico(l.a,l.f,.19))});
  inst.castShadow=inst.receiveShadow=true;inst.userData.s=s;cena.add(inst);
  // escadas: um degrau intermediário por fila, corrimão central com postes
  const deg=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),lam(0xb0b5b9,.9),N*(ALAS+1));let iD=0;
  const postes=[];
  for(let j=0;j<=ALAS;j++){
    const a=a0+grau*j/ALAS,pts=[];
    for(let f=0;f<N;f++){
      const u=em(f+.5),w=em(f+1),pu=P(u[0],u[1],a,0),pw=P(w[0],w[1],a,0),y=T.p[2]+f*rise;
      obj.position.copy(pu).lerp(pw,.5);obj.position.y=y+rise/4;obj.rotation.set(0,orienta(a,T),0);obj.scale.set(LARG,rise/2,pu.distanceTo(pw));
      obj.updateMatrix();deg.setMatrixAt(iD++,obj.matrix);
      if(j>0&&j<ALAS){const c=em(f+.25);pts.push(P(c[0],c[1],a,y+.95));if(f%3===0)postes.push(pts[pts.length-1])}
    }
    if(pts.length){const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N*2,.024,6),metal);t.castShadow=true;cena.add(t)}
  }
  obj.scale.set(1,1,1);deg.castShadow=deg.receiveShadow=true;cena.add(deg);
  // guarda-corpo da frente (sobre o letreiro)
  const frente=[];for(let k=0;k<=96;k++){const a=a0+grau*k/96,p=P(T.p[0]-.25,T.p[1]-.25,a,3.05);frente.push(p);if(k%4===0)postes.push(p)}
  cena.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(frente),96,.03,6),metal));
  const gp=new THREE.CylinderGeometry(.022,.022,.95,6);gp.translate(0,-.475,0);
  const ip=new THREE.InstancedMesh(gp,metal,postes.length);postes.forEach((p,i)=>{obj.position.copy(p);obj.rotation.set(0,0,0);obj.updateMatrix();ip.setMatrixAt(i,obj.matrix)});cena.add(ip);
  // vomitórios (acessos ao meio da arquibancada), com muretas e vidro
  const escuro=new THREE.MeshStandardMaterial({color:lin(0x07090c),roughness:1}),parede=lam(0x8b9196,.85);
  const vidro=new THREE.MeshStandardMaterial({color:lin(0xa9c4d4),metalness:.1,roughness:.05,transparent:true,opacity:.25,envMapIntensity:2,depthWrite:false});
  VOM.forEach(c=>{
    const a=a0+grau*c,A=em(VOM_F0),Z=em(VOM_F0+VOM_N),pA=P(A[0],A[1],a,0),pZ=P(Z[0],Z[1],a,0),prof=pA.distanceTo(pZ),alt=VOM_N*rise;
    const g=new THREE.Group();g.position.copy(pA).lerp(pZ,.5);g.position.y=A[2];g.rotation.y=orienta(a,T);cena.add(g);
    const caixa=new THREE.Mesh(new THREE.BoxGeometry(VOM_L,alt-.02,prof),[escuro,escuro,piso,escuro,escuro,escuro]);caixa.position.y=alt/2-.01;g.add(caixa);
    [-1,1].forEach(l=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.25,alt+.1,prof+.05),parede);m.position.set(l*(VOM_L/2+.125),alt/2+.05,0);m.castShadow=m.receiveShadow=true;g.add(m)});
    const v=new THREE.Mesh(new THREE.BoxGeometry(VOM_L+.5,1,.03),vidro);v.position.set(0,alt+.55,-prof/2+.1);g.add(v);
    const cm=new THREE.Mesh(new THREE.BoxGeometry(VOM_L+.5,.06,.07),metal);cm.position.set(0,alt+1.06,-prof/2+.1);g.add(cm);
  });
  // camarotes atrás da última fila: vidro, interior iluminado, montantes e divisórias
  const C0=[73.2,91.2],C1=[74.7,92.7];
  faixa([73,91,14],[C1[0],C1[1],14],a0,a1,lam(0x4a4440,.6),96);
  faixa([C1[0],C1[1],14],[C1[0],C1[1],18.4],a0,a1,new THREE.MeshStandardMaterial({color:lin(0x2b211b),emissive:lin(0xffa24a),emissiveIntensity:.32,roughness:.8}),96);
  faixa([C0[0],C0[1],14.1],[C0[0],C0[1],17.9],a0,a1,vidro,96);
  faixa([72.8,90.8,17.9],[72.8,90.8,18.4],a0,a1,lam(0x1b2026,.5),96);
  faixa([72.8,90.8,17.9],[C1[0],C1[1],17.9],a0,a1,lam(0xe8e2d6,.7),96);
  const compC=rad(grau)*(C0[0]+C0[1])/2,nM=Math.round(compC/3.6),mont=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,3.8,.16),lam(0x23282e,.4),nM+1);
  const div=new THREE.InstancedMesh(new THREE.BoxGeometry(.1,3.8,1.5),lam(0x3b3430,.8),Math.ceil((nM+1)/2));let iv=0;
  for(let k=0;k<=nM;k++){const a=a0+grau*k/nM;obj.position.copy(P(C0[0],C0[1],a,16));obj.rotation.set(0,orienta(a,T),0);obj.updateMatrix();mont.setMatrixAt(k,obj.matrix);
    if(k%2===0){obj.position.copy(P((C0[0]+C1[0])/2,(C0[1]+C1[1])/2,a,16));obj.updateMatrix();div.setMatrixAt(iv++,obj.matrix)}}
  cena.add(mont,div);
  return mc;
}
SETORES.forEach(s=>{
  const T=TIER[s.nivel],a0=s.dir-44,a1=s.dir+44,mats=[],lugar=[];
  if(s.id===HQ){const mc=setorHQ(s,T,a0,a1,mats);fimSetor(s,T,a0,a1,mc,mats);return}
  const em=f=>[0,1,2].map(i=>T.p[i]+(T.q[i]-T.p[i])*f);
  for(let f=0;f<T.n;f++){ // degraus de concreto
    const A=em(f/T.n),B=em((f+1)/T.n),meio=[B[0],B[1],A[2]];
    [[A,meio],[meio,B]].forEach(([u,w],i)=>{const m=lam(i?0x68727a:0x8b949b);mats.push({m,cor:m.color.clone()});const mesh=faixa(u,w,a0,a1,m);mesh.userData.s=s;alvos.push(mesh)});
    const r=em((f+.5)/T.n),comp=rad(88)*(r[0]+r[1])/2,q=Math.floor(comp/1.05);
    for(let k=0;k<q;k++){
      const frac=(k+.5)/q,a=a0+88*frac;
      if((frac*6)%1<.07||frac<.012||frac>.988)continue; // escadas
      const t=P(r[0],r[1],a,A[2]+.35);
      lugar.push({t,a,f,frac});
    }
  }
  const mc=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6});
  const inst=new THREE.InstancedMesh(geoC,mc,lugar.length);
  lugar.forEach((l,i)=>{obj.position.copy(l.t);obj.rotation.set(0,orienta(l.a,T),0);obj.updateMatrix();inst.setMatrixAt(i,obj.matrix);inst.setColorAt(i,mosaico(l.a,l.f,.38))});
  inst.userData.s=s;cena.add(inst);
  fimSetor(s,T,a0,a1,mc,mats);
});
function fimSetor(s,T,a0,a1,mc,mats){
  const borda=[];for(let k=0;k<=40;k++)borda.push(P(T.p[0],T.p[1],a0+k*2.2,T.p[2]+1));
  for(let k=40;k>=0;k--)borda.push(P(T.q[0],T.q[1],a0+k*2.2,T.q[2]+1));borda.push(borda[0]);
  const contorno=linha(borda,0xffffff);contorno.visible=false;
  const brilho=faixa([T.p[0],T.p[1],T.p[2]+1.3],[T.q[0],T.q[1],T.q[2]+1.3],a0,a1,new THREE.MeshBasicMaterial({color:0xffd97a,transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false}));brilho.visible=false;
  blocos[s.id]={mc,mats,contorno,brilho,T};
}
// faixas com nome e preço na frente de cada setor
function letreiro(s){
  const T=TIER[s.nivel],cn=document.createElement('canvas');cn.width=2048;cn.height=80;const x=cn.getContext('2d');
  x.fillStyle='#0b1016';x.fillRect(0,0,2048,80);x.fillStyle=s.cor;x.fillRect(0,0,2048,6);
  x.font='800 46px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
  const t=s.nome.toUpperCase()+'  •  '+(s.vagas?'R$ '+s.preco:'ESGOTADO');
  [341,1024,1707].forEach(px=>x.fillText(t,px,45,600));
  const tx=new THREE.CanvasTexture(cn);tx.anisotropy=8;tx.encoding=THREE.sRGBEncoding;
  const sobe=s.nivel&&s.id.startsWith('oeste')&&HQ==='oeste-inf'?3:0; // no Oeste o letreiro sobe para não cobrir os camarotes
  const raioF=s.nivel?[72.6,90.6]:[T.p[0]-.4,T.p[1]-.4],y0=s.nivel?15+sobe:.2,y1=s.nivel?18.2+sobe:2.6,v=[],uv=[],ix=[];
  for(let k=0;k<=48;k++){const f=k/48,a=s.dir-44+88*f;[y1,y0].forEach((y,j)=>{const t=P(raioF[0],raioF[1],a,y);v.push(t.x,t.y,t.z);uv.push(f,1-j)})}
  for(let k=0;k<48;k++){const i=k*2;ix.push(i,i+1,i+2,i+1,i+3,i+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));m.userData.s=s;cena.add(m);alvos.push(m);
  // guarda-corpo
  const p=[];for(let k=0;k<=48;k++)p.push(P(T.p[0],T.p[1],s.dir-44+k*88/48,T.p[2]+1.1));linha(p,0xdfe6ea,.8);
}
SETORES.forEach(letreiro);
// cobertura de membrana com treliças
const teto=new THREE.Group();cena.add(teto);
const poe=o=>{teto.add(o);return o};
poe(faixa([101,119,40],[83,101,37],0,360,bas(0xf2f6f8,.3),180));
for(let a=0;a<360;a+=6){poe(linha([P(101,119,a,40),P(83,101,a,37)],0xffffff,.85));poe(linha([P(101,119,a,40),P(102,120,a+3,36),P(101,119,a+6,40)],0xffffff,.6))}
[[101,119,40],[92,110,38.5],[83,101,37]].forEach(r=>{const p=[];for(let a=0;a<=360;a+=2)p.push(P(r[0],r[1],a,r[2]));poe(linha(p,0xffffff))});
// refletores com halo
const hc=document.createElement('canvas');hc.width=hc.height=64;const h=hc.getContext('2d'),gr=h.createRadialGradient(32,32,0,32,32,32);
gr.addColorStop(0,'#fff');gr.addColorStop(.2,'#fff6d0cc');gr.addColorStop(1,'#fff6d000');h.fillStyle=gr;h.fillRect(0,0,64,64);
const halo=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(hc),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
for(let a=0;a<360;a+=6){const sp=new THREE.Sprite(halo);sp.position.copy(P(83,101,a,36.6));sp.scale.set(5,5,1);teto.add(sp)}
// ---------- câmera em órbita: arrastar gira, pinça/rolagem aproxima, toque escolhe ----------
const GERAL={az:0,el:48,d:330}; // câmera no Leste, Norte à direita: igual à foto aérea
let est={...GERAL},meta={...GERAL},ativo=true,foco=null,sobre=null;
function aplica(){const k=Math.max(1,.95/cam.aspect),{az,el,d}=est;
  cam.position.set(d*k*Math.cos(rad(el))*Math.cos(rad(az)),d*k*Math.sin(rad(el)),4+d*k*Math.cos(rad(el))*Math.sin(rad(az)));cam.lookAt(0,0,4)}
const dedos=new Map();let andou=0,pinca=0;const cvs=R3.domElement;cvs.style.touchAction='none';
cvs.onpointerdown=e=>{cvs.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)andou=0;pinca=0};
cvs.onpointermove=e=>{
  const u=dedos.get(e.pointerId);if(!u){destaca(acha(e));return}
  const dx=e.clientX-u[0],dy=e.clientY-u[1];dedos.set(e.pointerId,[e.clientX,e.clientY]);andou+=Math.abs(dx)+Math.abs(dy);
  if(dedos.size===2){const [a,b]=[...dedos.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinca)zoom(pinca/n);pinca=n;andou=99;return}
  meta.az+=dx*.4;meta.el=Math.max(15,Math.min(88,meta.el+dy*.3))};
const zoom=f=>meta.d=Math.max(130,Math.min(470,meta.d*f));
cvs.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.08:.93)},{passive:false});
const raio=new THREE.Raycaster();
function acha(e){const r=cvs.getBoundingClientRect();raio.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);
  const h=raio.intersectObjects(alvos)[0];return h?h.object.userData.s:null}
cvs.onpointercancel=e=>dedos.delete(e.pointerId);
cvs.onpointerup=e=>{dedos.delete(e.pointerId);pinca=0;if(andou>8)return;const s=acha(e);if(s)aoEscolher(s.id)};
cvs.onpointerleave=()=>destaca(null);
function destaca(s){const id=s?s.id:null;if(id===sobre)return;sobre=id;cvs.style.cursor=id?'pointer':'grab';luz()}
function luz(){SETORES.forEach(s=>{const b=blocos[s.id],eu=s.id===sobre||s.id===foco,k=eu?1.08:1;
  b.mc.color.setScalar(s.vagas?k:.4);b.mc.emissive.setHex(eu?0x080601:0);b.mats.forEach(({m,cor})=>m.color.copy(cor).multiplyScalar(eu?1.12:1));b.contorno.visible=eu})}
function tam(){const w=caixa.clientWidth,h=caixa.clientHeight;if(!w||!h)return;R3.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(tam).observe(caixa);tam();luz();
(function quadro(){requestAnimationFrame(quadro);if(!ativo)return;
  ['az','el','d'].forEach(k=>est[k]+=(meta[k]-est[k])*.1);aplica();R3.render(cena,cam)})();
return {
  foca(id){foco=id;const s=SETORES.find(x=>x.id===id);if(s){meta.az=s.dir+180;meta.el=Math.min(meta.el,40);while(meta.az-est.az>180)meta.az-=360;while(est.az-meta.az>180)meta.az+=360}luz()},
  pausa(){ativo=false},retoma(){ativo=true;tam()},tam};
}};
