import React,{useMemo,useEffect} from "react";
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as T from "three";

// Jaguar-8/wire8/motion.py: retain its screen-space cages, phases, gait,
// key75 front transition and wheel footprints. Depth is reconstructed
// from assumed cross sections; the source contains no measured 3D data.
const P=Math.PI, clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x));};
const ramp=(a,b,t)=>ease((t-a)/(b-a)), lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const period=.603, KEY=Math.round(30*(1.24+.75*(3.65-1.24)))/30;
const point=(x,y,z=0)=>[(x-360)/100,(650-y)/100,z];
const cat=[[114,546],[135,465],[193,415],[260,405],[328,411],[400,390],[457,396],[501,427],[534,465],[561,518],[570,569],[560,603],[522,661],[463,691],[388,696],[302,663],[245,650],[195,656],[139,631],[113,596],[114,546]];
const car=[[32,694],[54,629],[112,596],[176,546],[259,523],[368,530],[438,550],[518,605],[589,615],[646,642],[680,687],[688,748],[690,807],[677,826],[590,831],[408,833],[275,833],[174,798],[76,753],[39,729],[32,694]];
const faceCat=[[-1,-.28],[-.83,-.75],[-.43,-.97],[.12,-1],[.72,-.79],[.96,-.41],[.97,.04],[.81,.38],[.71,.69],[.43,.97],[.06,.92],[-.58,.57],[-.94,.18],[-1,-.28]];
const grille=[[-1,-.37],[-.94,-.83],[-.56,-.97],[0,-1],[.65,-.95],[.94,-.77],[1,-.35],[.94,.46],[.82,.88],[.38,1],[-.33,1],[-.8,.89],[-.95,.49],[-1,-.37]];
function spline(p,n=9,closed=false){
 const v=closed?p.slice(0,-1):p, out=[];
 for(let i=0;i<(closed?v.length:v.length-1);i++){
  const get=j=>v[closed?(j+v.length)%v.length:Math.max(0,Math.min(v.length-1,j))];
  const [a,b,c,d]=[get(i-1),get(i),get(i+1),get(i+2)];
  for(let j=0;j<n;j++){const t=j/n;out.push(b.map((q,k)=>q+.5*t*(c[k]-a[k]+t*(2*a[k]-5*q+4*c[k]-d[k]+t*(3*q-a[k]-3*c[k]+d[k])))));}
 }
 out.push(closed?out[0]:v[v.length-1]);return out;
}
function interp(x,pts,k){let i=0;while(i<pts.length-2&&pts[i+1][0]<x)i++;return mix(pts[i][k],pts[i+1][k],clamp((x-pts[i][0])/Math.max(1e-8,pts[i+1][0]-pts[i][0])));}
function stride(i,t){const p=((t/period+[.038,.538,.5,0][i]+.15)%1+1)%1,s=.535;if(p<s)return [1-2*p/s,0];const a=(p-s)/(1-s),d=2*(1-s)/s;return [-1-d*a+(2+d)*a*a*(3-2*a),Math.sin(P*a)**2*(1.3-.60*a)];}
function rotation(t){const a=Math.max(0,(t-3.18)/1.68),b=Math.min(a,1);return 7.65*t+6.65*1.68*(b**3-.5*b**4+Math.max(0,a-1));}
function state(t){
 const mid=ramp(1.34,2.64,t),cycle=2*P*(t/period+.15),bob=(-10*Math.cos(2*cycle-.25)+1.4*Math.sin(cycle-.2))*(1-mid);
 const rear=.5-.5*Math.cos(P*clamp((t-1.24)/1.31));
 let fore=.5-.5*Math.cos(P*clamp((t-2.21)/1.44));
 if(t>2.49&&t<3.65){const old=.5-.5*Math.cos(P*(KEY-2.21)/1.44);fore+=(.736-old)*ramp(2.49,KEY,t)*(1-ramp(KEY,3.65,t));}
 const z=clamp((t-3.19)/1.8),accel=z**3*(2-z);
 return {t,mid,cycle,bob,rear,fore,accel};
}
function key75(t,start,at,end,velocity=1){
 if(t<=start)return 0;if(t>=end)return 1;
 const slope=velocity*Math.min(at/(KEY-start),(1-at)/(end-KEY));
 if(t<KEY){const dt=KEY-start,x=(t-start)/dt;return at*ease(x)-slope*dt*x**3*(1-x)*(4-3*x);}
 const dt=end-KEY,x=(end-t)/dt;return 1-((1-at)*ease(x)-slope*dt*x**3*(1-x)*(4-3*x));
}
// Quad surface and corresponding iso-lines, not triangulated WireframeGeometry.
function gridGeo(fn,nu,nv,stepU=2,stepV=2){
 const pos=[],tri=[],lines=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)pos.push(...fn(i/nu,j/nv*2*P));
 const id=(i,j)=>i*(nv+1)+j;
 const line=(a,b)=>{lines.push(...pos.slice(3*a,3*a+3),...pos.slice(3*b,3*b+3));};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=id(i,j),b=id(i+1,j);tri.push(a,b,a+1,b,b+1,a+1);}
 for(let i=0;i<=nu;i+=stepU)for(let j=0;j<nv;j++)line(id(i,j),id(i,j+1));
 for(let j=0;j<nv;j+=stepV)for(let i=0;i<nu;i++)line(id(i,j),id(i+1,j));
 const solid=new T.BufferGeometry();solid.setAttribute("position",new T.Float32BufferAttribute(pos,3));solid.setIndex(tri);solid.computeVertexNormals();
 const wire=new T.BufferGeometry();wire.setAttribute("position",new T.Float32BufferAttribute(lines,3));return [solid,wire];
}
function Cage({fn,nu=48,nv=48,stepU=3,stepV=4,color="#4b5964"}){
 const [solid,wire]=useMemo(()=>gridGeo(fn,nu,nv,stepU,stepV),[fn,nu,nv,stepU,stepV]);
 useEffect(()=>()=>{solid.dispose();wire.dispose();},[solid,wire]);
 return <><mesh geometry={solid}><meshBasicMaterial color="#f4f6f7" side={T.DoubleSide} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={2}/></mesh><lineSegments geometry={wire}><lineBasicMaterial color={color} transparent opacity={.88}/></lineSegments></>;
}
function Trace({pts,color="#303b44",closed=false}){
 const g=useMemo(()=>new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p))),[pts]);useEffect(()=>()=>g.dispose(),[g]);
 return closed?<lineLoop geometry={g}><lineBasicMaterial color={color}/></lineLoop>:<line geometry={g}><lineBasicMaterial color={color}/></line>;
}
function slice(poly,x){
 const hits=[];for(let i=0;i<poly.length-1;i++){const [a,b]=[poly[i],poly[i+1]];if(x>=Math.min(a[0],b[0])&&x<=Math.max(a[0],b[0])&&Math.abs(a[0]-b[0])>1e-6)hits.push(mix(a[1],b[1],(x-a[0])/(b[0]-a[0])));}
 return hits.length?[Math.min(...hits),Math.max(...hits)]:null;
}
function Body({s}){
 const {t,mid,cycle,bob}=s;
 const p=cat.map((a,j)=>{const u=(a[0]-114)/456,f=ramp(1.30+u*.79,2.57+u*.92,t);return lerp([a[0]+Math.sin(cycle)*6*(1-u),a[1]+bob+Math.cos(cycle*2+u*P)*6*(1-mid)],car[j],f);});
 p[p.length-1]=p[0];const poly=spline(p,12,true);
 const xmin=Math.min(...poly.map(a=>a[0])),xmax=Math.max(...poly.map(a=>a[0]));
 return <Cage nu={72} nv={56} stepU={3} stepV={4} fn={(u,a)=>{
  const x=mix(xmin+.02,xmax-.02,u),[lo,hi]=slice(poly,x)||[650,650],r=(hi-lo)/2;
  const zWidth=mix(.85,1.35,mid)*Math.sqrt(Math.max(0,Math.sin(P*u)))*Math.min(1,r/65);
  const c=Math.cos(a),sn=Math.sin(a),e=mix(1,.70,mid);
  return point(x,(hi+lo)/2+r*Math.sign(c)*Math.abs(c)**e,zWidth*Math.sign(sn)*Math.abs(sn)**e);
 }}/>;
}
function Leg({i,k,s}){
 const {t,cycle,bob}=s,rear=i<2,near=i%2===0;
 const [tx,ground,rw,rh]=[[76,790,39,89],[156,773,38,86],[211,880,53,107],[593,860,48,102]][i];
 const [ph,lift]=stride(i,t),reach=stride(i,t+.044)[0],phase=cycle+P*[.076,1.076,1,0][i],push=Math.cos(phase-1.6),load=Math.max(0,push)**2,relax=1-ramp(.02,.58,k);
 const a=k>0?(ramp(-.16,.74,k)-ramp(-.16,.74,0))/(1-ramp(-.16,.74,0)):0;
 const px=mix([171,248,411,472][i]+ph*[88,85,101,98][i],tx,a),py=ground-[72,69,87,82][i]*lift*(1-a);
 const rootx=[171,230,377,442][i]+relax*((rear?12:22)*reach+5*push),rooty=[430,466,461,501][i]+bob+45*k+(rear?0:24)*ramp(2,2.52,t)+(9*load-7*lift)*relax;
 let keys;
 if(rear){const knee=rootx+10+(28*ph+20*reach+25*lift+7*load)*relax,hock=px*.62+knee*.38-32-14*lift*relax;
 keys=[[0,rootx,0],[.04,rootx,37],[.16,rootx-1,61],[.32,rootx*.54+knee*.46,65],[.49,knee,52],[.595,knee*.54+hock*.46,43],[.73,hock+4,27],[.81,hock+8,23],[.88,px-13,19],[.927,px-4,30],[.959,px+2,32],[.99,px+7,24],[1,px+7,0]];
 }else{const elbow=rootx-23+(23*ph+22*reach-21*lift-10*load)*relax,wrist=.24*elbow+.76*px-25+relax*lift*(12+17*reach);
 keys=[[0,rootx,0],[.044,rootx,44],[.16,rootx-2,66],[.33,rootx*.55+elbow*.45,71],[.46,elbow,56],[.57,.78*elbow+.22*wrist,48],[.705,.39*elbow+.61*wrist,43],[.83,wrist,33],[.877,px-17,35],[.918,px-6,45],[.956,px,47],[.988,px+5,36],[1,px+6,0]];}
 const profile=spline(keys),top=mix(rooty,ground-rh*2,k),zc=(near?1:-1)*mix(.64,1.05,k);
 const ring=(u,theta)=>{
  const v=.5-.5*Math.cos(P*u);
  let x=interp(v,profile,1)+clamp((v-.865)/.135)*lift*relax*(-11+17*ph);
  let r=interp(v,profile,2)*(near?1:.83);
  x=mix(x,tx+10,k);r=mix(r,(rw+10)*Math.sin(P*u),k);
  // Add independent depth along each leg, rather than duplicate its outline.
  const dep=mix(r*.009,.25*Math.sin(P*u),k);
  return point(x+r*Math.cos(theta),mix(top,py,v),zc+dep*Math.sin(theta)+k*.50*Math.sin(P*u)*Math.cos(theta));
 };
 const f=k*ramp(.25,.82,k),ry=py-rh*k-26*(1-k)**2,hub=tx+10-10*k,angle=rotation(t)+i*.3;
 const rim=(theta,rad=1)=>point(hub+rw*f*rad*Math.cos(theta),ry+rh*f*rad*Math.sin(theta),zc+.32*f+.50*f*rad*Math.cos(theta));
 return <><Cage fn={ring} nu={48} nv={40} stepU={3} stepV={4}/>
 {f>.015&&<>{[1,.92,.79,.72,.19,.105].map(r=><Trace key={r} closed pts={Array.from({length:64},(_,j)=>rim(j*2*P/64,r))}/>)}
 {Array.from({length:5},(_,j)=>{const q=angle+j*2*P/5;return <Trace key={j} closed pts={[[q-.44,.17],[q-.09,.52],[q+.06,.74],[q+.24,.74],[q+.12,.5],[q+.32,.17]].map(([a,r])=>rim(a,r))}/>;})}</>}
 </>;
}
function Tail({s}){
 const k=1-ramp(1.32,2.13,s.t);if(k<.005)return null;
 const center=u=>[170-130*k*Math.sin(1.86*u),536+s.bob+k*(72*Math.sin(3.83*u)+u*(17*Math.sin(6.6*s.t-2.8*u)+7*Math.sin(s.cycle-3*u)))];
 return <Cage nu={40} nv={24} stepU={3} stepV={4} fn={(u,a)=>{
  const c=center(u),b=center(Math.min(1,u+.001)),d=center(Math.max(0,u-.001)),dx=b[0]-d[0],dy=b[1]-d[1],len=Math.hypot(dx,dy)||1,r=mix(23,13,u)*k;
  return point(c[0]-dy/len*r*Math.cos(a),c[1]+dx/len*r*Math.cos(a),.18+.33*k*Math.sin(P*u)+r/100*Math.sin(a));
 }}/>;
}
function Face({s}){
 const {t,mid,bob,cycle}=s,f=key75(t,2.45,.68,3.54,1.52),q=key75(t,2.53,.48,3.56,1.58),h=1-.896*q;
 const x=mix(521+19*mid+2*Math.cos(cycle)*(1-mid),524,f),y=mix(542+bob*.29+50*mid,722,f);
 const badge=ramp(3.13,3.52,t),nose=1-key75(t,2.88,.105,3.41,1.65),ear=1-key75(t,2.69,.44,3.42,1.66),u=key75(t,2.47,.76,3.51,1.7);
 const outline=faceCat.map((a,j)=>{const angles=[-2.89,-2.36,-1.92,-1.46,-.91,-.44,.04,.48,.86,1.24,1.67,2.14,2.75,2*P-2.89],v=angles[j];return lerp([a[0]*119,a[1]*137],[125*Math.cos(v),125*Math.sin(v)],badge);});
 const shape=spline(outline,6,true);
 const headZ=1.05+.43*(1-h);
 const oval=(cx,cy,rx,ry,z)=>Array.from({length:64},(_,j)=>point(cx+rx*Math.cos(j*2*P/64),cy+ry*Math.sin(j*2*P/64),z));
 const facePoint=(dx,dy,z=.75)=>point(x+dx*h,y+dy*h,headZ+z*h);
 return <>
 {u>.002&&<Cage nu={24} nv={40} stepU={3} stepV={4} fn={(v,a)=>{const j=a/(2*P)*(grille.length-1),i=Math.min(grille.length-2,Math.floor(j)),p=lerp(grille[i],grille[i+1],j-i),r=Math.sin(P*v);return point(mix(x,524,u)+122*(.33+.67*u)*p[0]*r,mix(y,739,u)+51*(.49+.51*u)*p[1]*r,1.25+.29*Math.cos(P*v));}}/>}
 <Cage nu={36} nv={72} stepU={3} stepV={4} fn={(v,a)=>{
  const j=a/(2*P)*(shape.length-1),i=Math.min(shape.length-2,Math.floor(j)),p=lerp(shape[i],shape[i+1],j-i),r=Math.sin(P*v);
  return point(x+p[0]*h*r,y+p[1]*h*r,headZ+.78*h*Math.cos(P*v));
 }}/>
 {ear>.01&&[-1,1].map(side=><Cage key={side} nu={20} nv={24} stepU={4} stepV={4} fn={(v,a)=>{const r=Math.sin(P*v);return facePoint(side*(82+ear*23*r*Math.cos(a)),-92-ear*(30+30*Math.cos(P*v)),.27+ear*.20*r*Math.sin(a));}}/>)}
 {nose>.025&&<>
 {[-1,1].map(side=>{const ex=side<0?-31:79,ey=side<0?-17:-20;return <React.Fragment key={side}><Trace closed pts={oval(x+ex*h,y+ey*h,22*h*nose,10*h*nose,headZ+.79*h)}/><Trace closed pts={oval(x+ex*h,y+ey*h,7*h*nose,7*h*nose,headZ+.8*h)}/></React.Fragment>;})}
 <Cage nu={24} nv={32} stepU={4} stepV={4} fn={(v,a)=>{const r=Math.sin(P*v)*nose;return facePoint(48+42*r*Math.cos(a),58+34*r*Math.sin(a),.62+.42*nose*Math.cos(P*v));}}/>
 <Trace closed pts={[[-23,-10],[-16,-16],[0,-14],[17,-16],[22,-11],[13,0],[0,13],[-12,0]].map(([a,b])=>facePoint(48+a*nose,58+b*nose,1.07))}/>
 </>}
 {[-1,1].map(side=>{const k=key75(t,side<0?2.55:2.67,side<0?.65:.51,3.47,1.65);if(k<.001)return null;const cx=524+(side<0?-193:138),cy=side<0?690:691,l=side<0?3.08:1.19;return <Trace key={side} closed pts={[[-22,-15],[-13,-11],[3,-7],[21,1],[16,8],[4,10],[-14,6]].map(([a,b])=>point(cx+a*l*k,cy+b*k,1.48))}/>;})}
 </>;
}
function View({s}){
 const {camera}=useThree();
 // Original composition is preserved at the centre of a portrait frame.
 // Small yaw reveals the inferred depth, no full orbit yet.
 const a=.105*Math.sin(s.t*P/5);
 camera.position.set(13*Math.sin(a),.12,13*Math.cos(a));
 camera.lookAt(0,0,0);camera.updateProjectionMatrix();return null;
}
function Scene({s}){
 const scale=.95+.083*s.accel;
 return <><color attach="background" args={["#fafafa"]}/><View s={s}/>
 <group position={[(22*s.accel-16*s.mid)/100,-9*s.accel/100,0]} scale={[scale,scale,scale]}>
 <Tail s={s}/><Leg i={1} k={s.rear} s={s}/><Leg i={3} k={s.fore} s={s}/><Body s={s}/><Leg i={0} k={s.rear} s={s}/><Leg i={2} k={s.fore} s={s}/><Face s={s}/>
 </group></>;
}
const JaguarWire=()=>{const f=useCurrentFrame(),{width,height,fps}=useVideoConfig();return <AbsoluteFill style={{background:"#fafafa"}}><ThreeCanvas width={width} height={height} camera={{fov:56,near:.1,far:100}} gl={{antialias:true,alpha:false}}><Scene s={state(f/fps)}/></ThreeCanvas></AbsoluteFill>;};
const Root=()=> <Composition id="JaguarWire" component={JaguarWire} durationInFrames={150} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
