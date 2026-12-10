import React from "react";
import {AbsoluteFill,Img,staticFile,useCurrentFrame} from "remotion";
// V2: 195 frames, 30 fps. The approved PNGs are never modified.
// Geometry measured on the actual 470 x 836 review of each PNG.
const W=1080,H=1920,BW=470,BH=836;
const names=["01-skills-intro.png","02-create-fishing-skill.png","03-fishing-skill-result.png"];
const src=i=>staticFile("videos/notion-scene4/"+names[i]);
const cl=x=>Math.max(0,Math.min(1,x));
const sm=x=>{const t=cl(x);return t*t*(3-2*t);};
const p=(f,a,b)=>sm((f-a)/(b-a));
const pulse=(f,a,b)=>Math.sin(Math.PI*cl((f-a)/(b-a)));
const full={position:"absolute",inset:0,width:W,height:H};
const pos=(x,y,w,h)=>({position:"absolute",left:x/BW*W,top:y/BH*H,width:w/BW*W,height:h/BH*H});
const back="radial-gradient(ellipse at 1% 0%,#123949 0%,transparent 38%),radial-gradient(ellipse at 100% 86%,#151b47 0%,transparent 48%),linear-gradient(170deg,#080e20,#060b1c 48%,#080f22)";
const Stage=({children})=><AbsoluteFill style={{background:back,overflow:"hidden"}}>{children}</AbsoluteFill>;
const Pic=({i,style={}})=><Img src={src(i)} style={{...full,objectFit:"fill",...style}}/>;
const Svg=({children})=><svg viewBox="0 0 470 836" preserveAspectRatio="none" style={{...full,pointerEvents:"none"}}>{children}</svg>;
// A full-width band uses the original pixels; the fixed viewport prevents
// translated photos, labels and borders from crossing into adjacent rows.
const Band=({i,y,h,alpha=1,dx=0,dy=0,bright=1})=>alpha<=0?null:
 <div style={{...pos(0,y,BW,h),overflow:"hidden",opacity:alpha,pointerEvents:"none"}}>
  <div style={{position:"absolute",left:0,top:0,width:W,height:h/BH*H,transform:"translate("+dx+"px,"+dy+"px)"}}>
   <Pic i={i} style={{top:-y/BH*H,filter:bright===1?"none":"brightness("+bright+")"}}/>
  </div>
 </div>;
const Glow=({i,x,y,w,h,a})=>a<=0?null:
 <div style={{...pos(x,y,w,h),overflow:"hidden",opacity:a,maskImage:"linear-gradient(to bottom,transparent,black 11%,black 89%,transparent)",pointerEvents:"none"}}>
  <Pic i={i} style={{left:-x/BW*W,top:-y/BH*H,filter:"brightness(1.24) saturate(1.12)"}}/>
 </div>;
const Ring=({x,y,f,a,b,c="#bdfdff"})=>{const q=cl((f-a)/(b-a));return f<a||f>=b?null:<circle cx={x} cy={y} r={7+23*q} fill="none" stroke={c} strokeWidth="2.3" opacity={(1-q)*.85} style={{filter:"drop-shadow(0 0 5px "+c+")"}}/>;};
const Bolt=({f,a,b,x1,y1,x2,y2})=>{
 if(f<a||f>=b)return null;
 const t=p(f,a,b),o=Math.min(1,2.5*pulse(f,a,b)),x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;
 return <g opacity={o} style={{filter:"drop-shadow(0 0 7px #58eaff)"}}>
  <line x1={x1+(x2-x1)*Math.max(0,t-.27)} y1={y1+(y2-y1)*Math.max(0,t-.27)} x2={x} y2={y} stroke="#41dfff" strokeWidth="6" strokeLinecap="round"/>
  <circle cx={x} cy={y} r="4.7" fill="#eaffff"/>
 </g>;
};
const First=({f})=>{
 // Whole-frame micro push-in avoids duplicated text and cut-out frame seams.
 const z=1+.034*pulse(f,12,43);
 return <Stage>
  <AbsoluteFill style={{transform:"scale("+z+")",transformOrigin:"50% 66%"}}>
   <Pic i={0}/>
   <Glow i={0} x={15} y={665} w={440} h={140} a={.85*pulse(f,37,59)}/>
   <Svg>
    <Bolt f={f} a={1} b={21} x1={205} y1={90} x2={265} y2={90}/>
    <Ring x={267} y={90} f={f} a={15} b={30} c="#c8faff"/>
   </Svg>
  </AbsoluteFill>
 </Stage>;
};
const Second=({f})=>{
 const saved=p(f,43,52);
 return <Stage>
  <Band i={1} y={0} h={712}/>
  <Band i={1} y={712} h={124} alpha={saved} dy={12*(1-saved)} />
  <Glow i={1} x={17} y={368} w={435} h={116} a={pulse(f,2,19)}/>
  <Glow i={1} x={17} y={484} w={435} h={124} a={pulse(f,16,34)}/>
  <Glow i={1} x={29} y={611} w={414} h={85} a={.9*Math.max(pulse(f,29,37),pulse(f,37,45))}/>
  <Glow i={1} x={15} y={719} w={440} h={106} a={saved*.8*pulse(f,45,59)}/>
  <Svg>
   <Bolt f={f} a={1} b={12} x1={235} y1={333} x2={235} y2={366}/>
   <Bolt f={f} a={39} b={49} x1={235} y1={698} x2={235} y2={728}/>
   <Ring x={400} y={770} f={f} a={49} b={60} c="#9cffbf"/>
  </Svg>
 </Stage>;
};
const Third=({f})=>{
 const k=p(f,7,23),o=p(f,23,40),done=p(f,42,54);
 // Move each photo and its matching label as a single row. No overlay
 // crosses the text; no artificial black polygon covers the original.
 // The three strips join the exact original when the animation settles.
 return <Stage>
  <Band i={2} y={0} h={361}/>
  <Band i={2} y={361} h={172} alpha={k} dx={-55*(1-k)}/>
  <Band i={2} y={533} h={190} alpha={o} dx={55*(1-o)}/>
  <Band i={2} y={723} h={113} alpha={done} dy={26*(1-done)}/>
  <Glow i={2} x={18} y={166} w={434} h={124} a={.7*pulse(f,0,13)}/>
  <Glow i={2} x={18} y={295} w={434} h={65} a={.55*pulse(f,5,18)}/>
  <Glow i={2} x={36} y={728} w={400} h={98} a={done*.55*pulse(f,48,68)}/>
  <Svg>
   <Ring x={428} y={260} f={f} a={1} b={13}/>
   <Ring x={90} y={773} f={f} a={53} b={66} c="#b9ff9c"/>
  </Svg>
 </Stage>;
};
export const NotionScene4=()=>{const f=useCurrentFrame();return f<60?<First f={f}/>:f<120?<Second f={f-60}/>:<Third f={f-120}/>;};
