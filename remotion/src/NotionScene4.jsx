import React from "react";
import {AbsoluteFill,Img,staticFile,useCurrentFrame} from "remotion";
// Scene 4: 195 frames / 6.5 s. Original PNGs remain untouched.
// Positions use the 470 x 836 coordinate grid of the approved cards.
const W=1080,H=1920,BW=470,BH=836;
const names=["01-skills-intro.png","02-create-fishing-skill.png","03-fishing-skill-result.png"];
const src=i=>staticFile("videos/notion-scene4/"+names[i]);
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const ramp=(f,a,b)=>ease((f-a)/(b-a));
const pulse=(f,a,b)=>Math.sin(Math.PI*clamp((f-a)/(b-a)));
const full={position:"absolute",inset:0,width:W,height:H};
const box=(x,y,w,h)=>({position:"absolute",left:x/BW*W,top:y/BH*H,width:w/BW*W,height:h/BH*H});
const Base=({i,children})=><AbsoluteFill style={{background:"#061021",overflow:"hidden"}}><Img src={src(i)} style={{...full,objectFit:"fill"}}/>{children}</AbsoluteFill>;
const Vector=({children})=><svg viewBox="0 0 470 836" preserveAspectRatio="none" style={{...full,pointerEvents:"none"}}>{children}</svg>;
const Outline=({x,y,w,h,c,a,r=14})=>a<=0?null:<rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={2.2} opacity={a} style={{filter:"drop-shadow(0 0 6px "+c+")"}}/>;
const Ring=({x,y,f,a,b,c="#bdfdff"})=>{const q=clamp((f-a)/(b-a));return f<a||f>=b?null:<circle cx={x} cy={y} r={7+24*q} fill="none" stroke={c} strokeWidth={2} opacity={(1-q)*.9} style={{filter:"drop-shadow(0 0 5px "+c+")"}}/>;};
const Flow=({d,f,a,b,color="#b0faff"})=>f<a||f>=b?null:<g opacity={Math.min(1,2*pulse(f,a,b))}><path d={d} pathLength="1" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray=".25 1" strokeDashoffset={.25-1.25*ramp(f,a,b)} style={{filter:"drop-shadow(0 0 6px "+color+")"}}/><path d={d} pathLength="1" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeDasharray=".14 1" strokeDashoffset={.14-1.14*ramp(f,a,b)}/></g>;
const Region=({i,x,y,w,h,scale=1})=><div style={{...box(x,y,w,h),overflow:"hidden",transform:"scale("+scale+")",transformOrigin:"center",borderRadius:28}}><Img src={src(i)} style={{position:"absolute",left:-x/BW*W,top:-y/BH*H,width:W,height:H,maxWidth:"none"}}/></div>;
const First=({f})=><Base i={0}>
  <Region i={0} x={16} y={477} w={438} h={170} scale={1+.016*pulse(f,12,39)}/>
  <Vector>
    <Flow d="M211 90 L263 90" f={f} a={2} b={23}/>
    <Outline x={19} y={481} w={432} h={164} c="#9cefff" a={.70*pulse(f,12,39)} r={19}/>
    <Outline x={22} y={674} w={426} h={123} c="#ffc0ff" a={.65*pulse(f,35,59)} r={20}/>
  </Vector>
</Base>;
const Second=({f})=><Base i={1}><Vector>
  <Flow d="M235 335 L235 366" f={f} a={1} b={13}/>
  <Outline x={31} y={375} w={410} h={103} c="#a3ffcd" a={.9*pulse(f,6,21)} r={16}/>
  <Outline x={31} y={490} w={410} h={111} c="#ffb3f6" a={.85*pulse(f,17,35)} r={16}/>
  <Outline x={67} y={619} w={334} h={67} c="#ffd2b6" a={.83*Math.max(pulse(f,29,38),pulse(f,39,48))} r={25}/>
  <Flow d="M234 692 L234 721" f={f} a={44} b={55}/>
  <Outline x={23} y={725} w={423} h={84} c="#9effc6" a={.9*pulse(f,49,60)} r={19}/>
  <Ring x={397} y={765} f={f} a={50} b={60} c="#8fffbb"/>
</Vector></Base>;
// Exact quadrilaterals from the flattened third approved card.
// Animate only these cropped photo surfaces; cover their original silhouettes
// during the movement, and return to the pristine original when settled.
const top=[[183,372],[458,363],[463,518],[167,529]];
const bottom=[[210,529],[465,537],[459,720],[189,707]];
const poly=pts=>"polygon("+pts.map(([x,y])=>x/BW*100+"% "+y/BH*100+"%").join(",")+")";
const Photo=({points,f,a,b,direction,cx,cy})=>{
 const t=ramp(f,a,b);
 if(t>=1)return null;
 const angle=direction*3.2*(1-t);
 const dx=direction*130*(1-t);
 return <>
  <Vector><polygon points={points.map(p=>p.join(",")).join(" ")} fill="#071326" opacity="1"/></Vector>
  <Img src={src(2)} style={{...full,clipPath:poly(points),transform:"translateX("+dx+"px) rotate("+angle+"deg)",transformOrigin:cx/BW*100+"% "+cy/BH*100+"%",opacity:Math.min(1,t*2.2)}}/>
 </>;
};
const Third=({f})=><Base i={2}>
  <Photo points={top} f={f} a={8} b={26} direction={-1} cx={320} cy={444}/>
  <Photo points={bottom} f={f} a={21} b={41} direction={1} cx={325} cy={623}/>
  <Vector>
    <Outline x={14} y={170} w={441} h={116} c="#a5eaff" a={.7*pulse(f,0,13)} r={20}/>
    <Ring x={427} y={260} f={f} a={3} b={15}/>
    <Outline x={17} y={298} w={436} h={61} c="#e0aaff" a={.7*pulse(f,6,22)} r={22}/>
    <Outline x={40} y={729} w={391} h={84} c="#aaff8c" a={.9*pulse(f,43,62)} r={23}/>
    <Ring x={88} y={772} f={f} a={45} b={65} c="#b9ff9c"/>
  </Vector>
</Base>;
export const NotionScene4=()=>{const f=useCurrentFrame();return f<60?<First f={f}/>:f<120?<Second f={f-60}/>:<Third f={f-120}/>;};
