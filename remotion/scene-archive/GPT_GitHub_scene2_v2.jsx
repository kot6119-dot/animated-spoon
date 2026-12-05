import React from "react";
import {AbsoluteFill, Composition, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const cards=[
 {file:"01-plugin-catalog.png",start:0,end:24,w:1199,h:1312,click:[.77,.60],accent:"#38d5ff"},
 {file:"02-github-connect.png",start:24,end:66,w:1199,h:1312,click:[.82,.86],accent:"#22ff94"},
 {file:"03-github-login.png",start:66,end:96,w:1254,h:1254,click:[.50,.64],accent:"#22ff94"},
 {file:"04-connected.png",start:96,end:150,w:941,h:1672,accent:"#31dfff"},
];
const mix=(x,a,b,c,d)=>interpolate(x,[a,b],[c,d],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
const clamp=(x)=>Math.min(1,Math.max(0,x));
const asset=(file)=>staticFile("videos/gpt-github/"+file);
const Card=({card,index,frame})=>{
 const {fps}=useVideoConfig();
 const t=frame-card.start, duration=card.end-card.start, last=index===3;
 const enter=index===0?1:mix(t,-3,4,0,1);
 const exit=last?1:mix(t,duration-3,duration+4,1,0);
 const opacity=enter*exit;
 if(opacity<=0)return null;
 const entering=index===0?0:1-enter, leaving=last?0:1-exit;
 const transit=Math.max(entering,leaving);
 const bounce=index===1?spring({frame:Math.max(0,t),fps,config:{damping:16,stiffness:135,mass:.65}}):mix(t,0,9,0,1);
 const scale=(last?1:1+mix(t,0,duration,0,.035))*(1-.07*entering+.045*leaving-(index===1?.035*(1-bounce):0));
 const angle=index===2?(-19*entering+8*leaving):0;
 const w=last?1080:1010,h=w*card.h/card.w;
 const clickT=t-(index===0?14:index===1?25:16);
 const clickDuration=index===1?17:10;
 const ring=clickT>=0&&clickT<clickDuration?1-clickT/clickDuration:0;
 const cursorGlow=card.click?mix(t,4,12,0,1)*mix(t,duration-5,duration+2,1,0):0;
 const successT=t-3;
 const beam=clamp(successT/16);
 const reveal=last?mix(t,11,29,0,1):1;
 const titleReveal=last?mix(t,16,34,0,1):1;
 const pulse=last?Math.sin(Math.PI*clamp((t-19)/25)):0;
 return <AbsoluteFill style={{opacity,justifyContent:"center",alignItems:"center",overflow:"hidden"}}>
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 25% 28%,#20204b 0%,transparent 52%),radial-gradient(ellipse at 90% 76%,#07304c 0%,transparent 48%),#040914"}}/>
  {!last&&<AbsoluteFill style={{backgroundImage:"linear-gradient(rgba(59,139,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(59,139,255,.07) 1px,transparent 1px)",backgroundSize:"85px 85px",backgroundPosition:"0 "+(frame*.8)+"px",maskImage:"radial-gradient(ellipse,#000,transparent 80%)"}}/>}
  <div style={{position:"relative",width:w,height:h,transform:`perspective(1500px) rotateY(${angle}deg) scale(${scale})`,filter:`blur(${transit*5}px)`,boxShadow:last?"none":"0 24px 100px #000c,0 0 70px #2563eb33"}}>
   <Img src={asset(card.file)} style={{width:"100%",height:"100%",display:"block"}}/>
   {card.click&&index!==2&&<div style={{position:"absolute",left:card.click[0]*w,top:card.click[1]*h,width:112,height:112,transform:"translate(-50%,-50%)",borderRadius:"50%",background:`radial-gradient(circle,${card.accent}66 0%,${card.accent}22 34%,transparent 70%)`,opacity:cursorGlow*.8,pointerEvents:"none",mixBlendMode:"screen"}}/>}
   {card.click&&ring>0&&<div style={{position:"absolute",left:card.click[0]*w,top:card.click[1]*h,width:52+126*(1-ring),height:52+126*(1-ring),border:`6px solid ${card.accent}`,borderRadius:"50%",transform:"translate(-50%,-50%)",opacity:ring*.9,boxShadow:`0 0 28px ${card.accent}`}}/>}
   {last&&<>
     <AbsoluteFill style={{background:"#040914",maskImage:"radial-gradient(ellipse 24% 12% at 50% 52%,black 55%,transparent 100%)",opacity:1-reveal,pointerEvents:"none"}}/>
     <AbsoluteFill style={{background:"#040914",maskImage:"linear-gradient(transparent 57%,black 61%,black 76%,transparent 81%)",opacity:1-titleReveal,pointerEvents:"none"}}/>
     <AbsoluteFill style={{pointerEvents:"none",mixBlendMode:"screen",opacity:pulse*.5,maskImage:"radial-gradient(ellipse 22% 11% at 50% 52%,black 55%,transparent 100%)"}}><Img src={asset(card.file)} style={{width:"100%",height:"100%",filter:"brightness(1.45) blur(3px)"}}/></AbsoluteFill>
     <AbsoluteFill style={{pointerEvents:"none",mixBlendMode:"screen",opacity:titleReveal*.28,maskImage:"linear-gradient(transparent 59%,black 63%,black 71%,transparent 75%)"}}><Img src={asset(card.file)} style={{width:"100%",height:"100%",filter:"brightness(1.2) blur(2px)"}}/></AbsoluteFill>
   </>}
   {last&&successT>=0&&<svg width={w} height={h} viewBox="0 0 941 1672" style={{position:"absolute",inset:0,pointerEvents:"none",overflow:"hidden"}}>
    <defs><filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9"/></filter></defs>
    {beam<1&&<g opacity={Math.sin(Math.PI*beam)}><line x1={350} y1={512} x2={350+241*beam} y2={512} stroke="#5af4ff" strokeWidth="10" filter="url(#glow)"/><circle cx={350+241*beam} cy={512} r="13" fill="#66f7ff" filter="url(#glow)"/><circle cx={350+241*beam} cy={512} r="5" fill="white"/></g>}
    {pulse>0&&<circle cx="470" cy="870" r={104+24*pulse} stroke="#3dffb0" strokeWidth="6" opacity={pulse*.85} fill="none" filter="url(#glow)"/>}
   </svg>}
  </div>
  {!last&&<div style={{position:"absolute",bottom:170,width:250,height:4,background:"#243346",borderRadius:5,overflow:"hidden"}}><div style={{width:`${100*frame/150}%`,height:"100%",background:"#48bcff",boxShadow:"0 0 12px #48bcff"}}/></div>}
 </AbsoluteFill>;
};
const Main=()=>{const frame=useCurrentFrame();return <AbsoluteFill style={{backgroundColor:"#040914"}}>{cards.map((card,index)=><Card key={card.file} card={card} index={index} frame={frame}/>)}</AbsoluteFill>;};
export const RemotionRoot=()=> <Composition id="Scene2" component={Main} durationInFrames={150} fps={30} width={1080} height={1920}/>;
