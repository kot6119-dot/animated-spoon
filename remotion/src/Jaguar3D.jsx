import React,{useMemo,useEffect} from "react";
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";

// Jaguar-8 reference: 150 frames at 30 fps. Original Cairo source is
// a screen-space drawing, not a 3D model. This is a new procedural mesh
// built to reproduce its gait, direction, silhouette and wheel acceleration.
// No external models, video generation or source-video modification.
const PI=Math.PI, clamp=(x)=>Math.max(0,Math.min(1,x));
const mix=(a,b,p)=>a+(b-a)*p;
const ease=(x)=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x));};
const ramp=(a,b,t)=>ease((t-a)/(b-a));
const vec=(a,b,p)=>a.map((v,i)=>mix(v,b[i],p));
const period=.603;
function stride(i,t){
 const p=((t/period+[.038,.538,.5,0][i]+.15)%1+1)%1;
 const stance=.535;
 if(p<stance)return [1-2*p/stance,0];
 const a=(p-stance)/(1-stance),d=2*(1-stance)/stance;
 return [-1-d*a+(2+d)*a*a*(3-2*a),Math.sin(PI*a)**2*(1.3-.60*a)];
}
function spin(t){
 const a=Math.max(0,(t-3.18)/1.68),b=Math.min(a,1);
 return 7.65*t+6.65*1.68*(b**3-.5*b**4+Math.max(0,a-1));
}
// [longitudinal x, bottom y, top y, half width z] homologous rings.
// Both poses have the same topology. Cat flank grows into the complete
// coupe body at once, not rear-car / front-cat replacement.
const CAT=[[-1.60,1.32,1.51,.03],[-1.42,.98,1.84,.39],[-1.02,.92,1.89,.48],[-.50,1.12,1.80,.43],[.06,1.14,1.83,.41],[.57,.96,1.98,.49],[1.04,.89,1.99,.53],[1.36,1.11,1.91,.37],[1.56,1.38,1.70,.035]];
const CAR=[[-2.25,.48,.89,.06],[-2.12,.42,1.02,.72],[-1.52,.40,1.11,.88],[-.98,.36,1.01,.84],[-.24,.35,.99,.83],[.48,.35,.99,.88],[1.25,.42,.94,.92],[1.98,.43,.83,.85],[2.22,.49,.73,.08]];
const CATROOF=[[-1.25,1.61,1.66,.015],[-.97,1.63,1.82,.22],[-.55,1.58,1.83,.29],[-.10,1.60,1.82,.30],[.39,1.64,1.82,.23],[.68,1.64,1.68,.01]];
const CARROOF=[[-1.52,.88,.94,.02],[-1.13,.91,1.25,.62],[-.55,.93,1.45,.65],[.05,.94,1.46,.65],[.61,.94,1.29,.62],[1.03,.92,.99,.03]];
const fur=new THREE.Color("#b78343"), cream=new THREE.Color("#dfbf88"), ink=new THREE.Color("#38271e"), bronze=new THREE.Color("#95603b");
function profile(points,u){
 const a=u*(points.length-1),i=Math.min(points.length-2,Math.floor(a)),t=a-i;
 const q0=points[Math.max(0,i-1)],q1=points[i],q2=points[i+1],q3=points[Math.min(points.length-1,i+2)];
 return q1.map((v,k)=>.5*((2*v)+(-q0[k]+q2[k])*t+(2*q0[k]-5*v+4*q2[k]-q3[k])*t*t+(-q0[k]+3*v-3*q2[k]+q3[k])*t*t*t));
}
function hash(n){return ((Math.sin(n*127.1+311.7)*43758.5453)%1+1)%1;}
function furColor(u,v){
 // Repeatable, non-uniform rosettes; no random calls at render time.
 const U=u*14,V=v*12,iu=Math.floor(U),iv=Math.floor(V);
 let ring=0,center=0;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  const i=iu+a,j=iv+b,wrap=((j%12)+12)%12,k=i*53+wrap*149;
  const dx=U-i-.18-.62*hash(k),dy=V-j-.18-.62*hash(k+37);
  const d=Math.hypot(dx,dy*1.15),r=.22+.09*hash(k+12);
  ring=Math.max(ring,Math.exp(-(((d-r)/.066)**2))*(.72+.28*hash(k+3)));
  center=Math.max(center,Math.exp(-((d/.12)**2))*.22);
 }
 const pale=.72*ramp(.54,.94,Math.sin(v*PI*2-PI/2)*.5+.5);
 return fur.clone().lerp(cream,pale).lerp(ink,clamp(ring*.94+center));
}
function shell(sample,p,axis="x",paint=true,Nu=64,Nv=64,target=bronze){
 const xyz=[],colors=[],idx=[];
 for(let i=0;i<=Nu;i++)for(let j=0;j<=Nv;j++){
  const u=i/Nu,v=j/Nv,theta=v*2*PI;
  xyz.push(...sample(u,theta));
  const color=paint?furColor(u,v).lerp(target,p):new THREE.Color("white");
  colors.push(color.r,color.g,color.b);
 }
 for(let i=0;i<Nu;i++)for(let j=0;j<Nv;j++){
  const a=i*(Nv+1)+j,b=a+Nv+1;
  if(axis==="x")idx.push(a,a+1,b,a+1,b+1,b);
  else idx.push(a,b,a+1,a+1,b,b+1);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));
 g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}
function useGeo(make,deps){const g=useMemo(make,deps);useEffect(()=>()=>g.dispose(),[g]);return g;}
function Body({p,bob,cycle,roof=false}){
 const g=useGeo(()=>shell((u,a)=>{
  const cat=profile(roof?CATROOF:CAT,u),car=profile(roof?CARROOF:CAR,u);
  cat[1]+=bob+.022*Math.sin(cycle*2+u*PI);cat[2]+=bob;
  const [x,lo,hi,w]=vec(cat,car,p),cos=Math.cos(a),sin=Math.sin(a);
  const exp=mix(1,roof?.70:.47,p);
  const sy=Math.sign(cos)*Math.abs(cos)**exp,sz=Math.sign(sin)*Math.abs(sin)**exp;
  const arch=roof?0:p*.045*Math.exp(-(((Math.abs(x)-1.4)/.32)**2));
  return [x,(lo+hi)/2+(hi-lo)*.5*sy+arch,Math.max(.006,w)*sz];
 },p,"x",true,64,64,roof?new THREE.Color("#382e2b"):bronze),[p,bob,cycle,roof]);
 return <mesh geometry={g} castShadow receiveShadow><meshPhysicalMaterial vertexColors color="white" roughness={mix(.77,.22,p)} metalness={mix(0,.70,p)} clearcoat={p*.8} clearcoatRoughness={.24} side={THREE.DoubleSide}/></mesh>;
}
function Ball({pos,scale,color,roughness=.65,metalness=0,rotation=[0,0,0]}){
 return <mesh position={pos} scale={scale} rotation={rotation} castShadow><sphereGeometry args={[1,32,20]}/><meshPhysicalMaterial color={color} roughness={roughness} metalness={metalness} clearcoat={metalness*.7}/></mesh>;
}
function Head({p,bob,cycle}){
 const h=1-ramp(.12,.95,p),q=ramp(.15,.92,p);
 const pos=vec([1.51,1.87+bob,.0],[2.12,.65,0],q);
 return <>
  {h>.015&&<>
   <Ball pos={pos} scale={vec([.50,.52,.45],[.025,.025,.025],q).map(v=>v*Math.max(h,.015)**.35)} color={fur.clone().lerp(bronze,p)} roughness={mix(.82,.3,p)}/>
   <Ball pos={[pos[0]+.31*h,pos[1]-.17*h,0]} scale={[.29*h,.22*h,.30*h]} color="#bd955d"/>
   <Ball pos={[pos[0]+.52*h,pos[1]-.14*h,0]} scale={[.075*h,.085*h,.13*h]} color="#31241f"/>
   {[-1,1].map(s=><React.Fragment key={s}>
    <Ball pos={[pos[0]-.19*h,pos[1]+.43*h,s*.31*h]} scale={[.15*h,.20*h,.095*h]} color="#a77138" rotation={[0,0,s*.14]}/>
    <Ball pos={[pos[0]-.11*h,pos[1]+.44*h,s*.35*h]} scale={[.075*h,.13*h,.045*h]} color="#50382a"/>
    <Ball pos={[pos[0]+.23*h,pos[1]+.10*h,s*.345*h]} scale={[.105*h,.075*h,.048*h]} color="#c2a15d" rotation={[0,s*.45,0]}/>
    <Ball pos={[pos[0]+.265*h,pos[1]+.10*h,s*.374*h]} scale={[.037*h,.055*h,.033*h]} color="#1e1a15"/>
   </React.Fragment>)}
  </>}
  <Fascia p={p}/>
 </>;
}
function Fascia({p}){
 const a=ramp(.34,.95,p);if(a<.001)return null;
 return <group position={[mix(1.62,2.20,a),mix(1.36,.63,a),0]} scale={[a,a,a]}>
  <mesh rotation={[0,PI/2,0]}><boxGeometry args={[1.07,.35,.095]}/><meshStandardMaterial color="#17191c" roughness={.43} metalness={.4}/></mesh>
  {Array.from({length:13},(_,i)=><mesh key={i} position={[.055,0,(i-6)*.079]}><boxGeometry args={[.023,.29,.012]}/><meshStandardMaterial color="#565052" metalness={.75} roughness={.23}/></mesh>)}
  {[-1,1].map(s=><group key={s} position={[-.045,.18,s*.70]} rotation={[0,s*-.24,0]}>
    <mesh><boxGeometry args={[.12,.105,.35]}/><meshStandardMaterial color="#17191b" roughness={.2}/></mesh>
    <mesh position={[.069,.018,0]}><boxGeometry args={[.025,.035,.28]}/><meshStandardMaterial color="#dceeff" emissive="#c4e7ff" emissiveIntensity={1.6}/></mesh>
  </group>)}
  <mesh position={[.073,.04,0]} rotation={[0,PI/2,0]}><circleGeometry args={[.065,32]}/><meshStandardMaterial color="#b4a195" metalness={.7} roughness={.22}/></mesh>
 </group>;
}
function Leg({i,p,bob,t}){
 const rear=i<2,side=i%2===0?1:-1;
 const [reach,lift]=stride(i,t);
 const rootX=rear?-1.03:.91,rootZ=side*(rear?.34:.38);
 const axleX=rear?-1.44:1.43,axleZ=side*.82,r=.43;
 const stepX=rootX+.53*reach,stepY=.025+.36*lift;
 const kneeX=rootX+(rear?.17:-.24)+.20*reach,ankleX=mix(kneeX,stepX,.66)-(rear?.10:.08);
 const cat=[[stepX,stepY+.04,.07,.07],[stepX,stepY+.105,.15,.13],[ankleX,stepY+.28,.105,.10],[kneeX,.57+bob,.13,.12],[kneeX,.89+bob,.19,.16],[rootX,1.17+bob,.26,.24],[rootX,1.48+bob,.18,.18],[rootX,1.61+bob,.025,.02]];
 const g=useGeo(()=>shell((u,a)=>{
  const [cx,cy,rx,rz]=profile(cat,u);
  const wy=r*(2*u),wx=r*Math.sqrt(Math.max(0,1-((wy-r)/r)**2));
  return [mix(cx,axleX,p)+mix(Math.max(.008,rx),wx,p)*Math.cos(a),
   mix(cy,wy,p),mix(rootZ,axleZ,p)+mix(Math.max(.008,rz),.125*Math.sin(PI*u)**.30,p)*Math.sin(a)];
 },p,"y",true,48,48),[i,p,t,bob]);
 // A closed leg cage deforms into the tyre volume; only when aligned
 // does the detailed rolling tyre/rim take its place.
 const wheel=ramp(.76,.985,p),opaque=1-ramp(.90,.997,p);
 return <>
 {opaque>.001&&<mesh geometry={g} castShadow><meshPhysicalMaterial vertexColors roughness={mix(.82,.55,p)} metalness={p*.12} transparent={opaque<.999} opacity={opaque} depthWrite={opaque>.85} side={THREE.DoubleSide}/></mesh>}
 {wheel>.002&&<Wheel x={axleX} z={axleZ} side={side} p={wheel} angle={spin(t)} y={r}/>}
 </>;
}
function Wheel({x,y,z,side,p,angle}){
 return <group position={[x,y,z]} scale={[p,p,p]} rotation={[0,0,-angle]}>
  <mesh castShadow><torusGeometry args={[.315,.115,24,64]}/><meshStandardMaterial color="#1b1b1c" roughness={.83}/></mesh>
  <mesh rotation={[PI/2,0,0]}><cylinderGeometry args={[.28,.28,.21,48]}/><meshStandardMaterial color="#333438" metalness={.74} roughness={.34}/></mesh>
  <mesh position={[0,0,side*.117]}><torusGeometry args={[.27,.022,10,48]}/><meshStandardMaterial color="#c2b9ae" metalness={.88} roughness={.23}/></mesh>
  {Array.from({length:5},(_,k)=><group key={k} rotation={[0,0,k*2*PI/5]}>
    <mesh position={[0,.154,side*.129]} rotation={[0,0,-.17]}><boxGeometry args={[.055,.23,.034]}/><meshStandardMaterial color="#ada6a0" metalness={.85} roughness={.24}/></mesh>
  </group>)}
  <mesh position={[0,0,side*.145]} rotation={[PI/2,0,0]}><cylinderGeometry args={[.08,.08,.03,32]}/><meshStandardMaterial color="#8c8a86" metalness={.75} roughness={.3}/></mesh>
  <Ball pos={[0,0,side*.16]} scale={[.075,.075,.025]} color="#77777b" metalness={.65} roughness={.28}/>
 </group>;
}
function Tail({p,t,bob}){
 const k=1-ramp(.02,.85,p);
 const g=useGeo(()=>{
  const pts=Array.from({length:25},(_,i)=>{const u=i/24;return new THREE.Vector3(-1.36-k*(1.02*u),1.52+bob+k*(.30*Math.sin(u*PI*1.55)+.13*u*Math.sin(t*7-u*3)),.06+k*.25*Math.sin(u*PI*1.5+t*4));});
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,Math.max(.002,.086*k),12,false);
 },[k,t,bob]);
 return k>.006?<mesh geometry={g} castShadow><meshStandardMaterial color="#a6733d" roughness={.8}/></mesh>:null;
}
function Camera({t,p}){
 const {camera}=useThree();
 // A single continuous, modest camera arc. Framing accounts for portrait width.
 camera.position.set(mix(7.7,7.1,p),mix(3.9,3.0,p),mix(11.9,11.3,p)-.30*ramp(3.5,5,t));
 camera.lookAt(.02,mix(1.05,.82,p),0);camera.updateProjectionMatrix();return null;
}
function Scene({t}){
 const p=ramp(1.24,3.65,t),cycle=2*PI*(t/period+.15);
 const bob=(-.055*Math.cos(2*cycle-.25)+.009*Math.sin(cycle-.2))*(1-p);
 return <>
  <color attach="background" args={["#121517"]}/>
  <fog attach="fog" args={["#121517",18,52]}/>
  <Camera t={t} p={p}/>
  <ambientLight intensity={.68}/>
  <hemisphereLight args={["#d7e7fa","#594132",1.20]}/>
  <directionalLight position={[4,8,5]} intensity={3.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-normalBias={.035}/>
  <directionalLight position={[-5,4,-3]} color="#ffd6a8" intensity={2.2}/>
  <directionalLight position={[1,3,-6]} color="#9ac8ef" intensity={1.8}/>
  <mesh rotation={[-PI/2,0,0]} receiveShadow position={[0,-.018,0]}><planeGeometry args={[100,100]}/><meshStandardMaterial color="#36383a" roughness={.89}/></mesh>
  {Array.from({length:15},(_,i)=><mesh key={i} position={[((i*3.2-t*3.2-p*t*1.9)%48+48)%48-24,.004,-2.4]} rotation={[-PI/2,0,0]}><planeGeometry args={[1.35,.055]}/><meshStandardMaterial color="#7b7e7d" roughness={1}/></mesh>)}
  <group>
    <Tail p={p} t={t} bob={bob}/>
    <Body p={p} bob={bob} cycle={cycle}/>
    <Body p={p} bob={bob} cycle={cycle} roof/>
    {[0,1,2,3].map(i=><Leg key={i} i={i} p={p} t={t} bob={bob}/>)}
    <Head p={p} bob={bob} cycle={cycle}/>
  </group>
 </>;
}
export const Jaguar3D=()=>{
 const frame=useCurrentFrame(),{width,height,fps}=useVideoConfig();
 return <AbsoluteFill style={{background:"#121517"}}><ThreeCanvas width={width} height={height} camera={{fov:42,near:.1,far:100}} shadows gl={{antialias:true,alpha:false}}><Scene t={frame/fps}/></ThreeCanvas></AbsoluteFill>;
};
