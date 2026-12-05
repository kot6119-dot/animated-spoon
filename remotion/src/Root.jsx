import React from "react";
import {AbsoluteFill, Composition, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {RemotionRoot as Scene2Root} from "../scene-archive/GPT_GitHub_scene2_v2.jsx";

const W=1080,H=1920;
const cards=[
 {file:"01-create-repository.png",start:0,end:60},
 {file:"02-repository-created.png",start:60,end:90},
 {file:"03-chatgpt-command.png",start:90,end:150},
 {file:"04-terminal-ready.png",start:150,end:210},
];
const asset=(f)=>staticFile("videos/gpt-github-scene3/"+f);
const clamp=(v)=>Math.min(1,Math.max(0,v));
const mix=(x,a,b,c,d)=>interpolate(x,[a,b],[c,d],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
const pulse=(t,a,b)=>Math.sin(Math.PI*clamp((t-a)/(b-a)));
const box=(x,y,w,h)=>({position:"absolute",left:x*W,top:y*H,width:w*W,height:h*H,pointerEvents:"none"});
const Outline=({x,y,w,h,alpha,color="#36dfff"})=><div style={{...box(x,y,w,h),border:"4px solid "+color,borderRadius:25,boxShadow:"0 0 25px "+color+",inset 0 0 22px "+color,opacity:alpha}}/>;
const Ring=({x,y,t,start,color="#60ffad"})=>{const p=clamp((t-start)/14);return t<start||p>=1?null:<div style={{...box(x,y,0,0),width:40+145*p,height:40+145*p,border:"5px solid "+color,borderRadius:"50%",transform:"translate(-50%,-50%)",opacity:1-p,boxShadow:"0 0 22px "+color}}/>;};
const Cover=({x,y,w,h,opacity=1,color="#080f1c",radius=0})=><div style={{...box(x,y,w,h),background:color,opacity,borderRadius:radius}}/>;
const Glow=({file,x,y,w,h,opacity})=><AbsoluteFill style={{pointerEvents:"none",clipPath:`inset(${100*y}% ${100*(1-x-w)}% ${100*(1-y-h)}% ${100*x}%)`,mixBlendMode:"screen",opacity}}><Img src={asset(file)} style={{width:W,height:H,filter:"brightness(1.35) blur(5px)"}}/></AbsoluteFill>;
const TextReveal=({t})=>{
 const lines=[{y:.307,w:.67},{y:.355,w:.755},{y:.403,w:.69},{y:.451,w:.56},{y:.495,w:.55}];
 return <>{lines.map((l,i)=>{const p=mix(t,3+i*5,12+i*5,0,1);return <Cover key={i} x={.16+l.w*p} y={l.y} w={l.w*(1-p)} h={.037} color="linear-gradient(90deg,#071440,#190a46)"/>;})}</>;
};
const FinalLog=({t})=>{
 const rows=[["Подготовка",.424],["Установка",.463],["Команды",.503],["Готово",.543]];
 return <>
  {rows.map(([label,y],i)=>{const reveal=mix(t,2+i*5,7+i*5,0,1);return <React.Fragment key={label}><div style={{...box(.65,y,.23,.023),fontFamily:"Arial,sans-serif",fontSize:23,color:"#a9d8f7",textAlign:"right",opacity:reveal,whiteSpace:"nowrap"}}>{label}</div><Cover x={.105} y={y-.006} w={.79} h={.036} opacity={1-reveal} color="#101b2a" radius={5}/></React.Fragment>;})}
  {[.591,.627,.662,.696].map((y,i)=>{const p=mix(t,8+i*5,13+i*5,0,1);return <Cover key={i} x={.105+.80*p} y={y} w={.80*(1-p)} h={.025} color="#0a111b"/>;})}
  <div style={{...box(.20,.327,.60,.023),font:"24px Arial,sans-serif",color:"#addbfa",opacity:mix(t,5,13,0,1)}}>Сборка и тестирование</div>
  <Cover x={.045} y={.754} w={.91} h={.153} color="#090f1d" radius={36} opacity={1-mix(t,26,43,0,1)}/>
  <Outline x={.045} y={.754} w={.91} h={.153} color="#34ff9a" alpha={.55*pulse(t,32,54)}/>
 </>;
};
const Card=({card,i,frame})=>{
 const {fps}=useVideoConfig();
 const t=frame-card.start,d=card.end-card.start;
 const enter=i===0?1:mix(t,-3,4,0,1);
 const exit=i===3?1:mix(t,d-3,d+4,1,0);
 if(enter*exit<=0)return null;
 const e=1-enter,l=1-exit;
 const scale=1-.025*e+.012*l;
 const bounce=i===1?spring({frame:Math.max(0,t),fps,config:{damping:16,stiffness:150,mass:.7}}):1;
 return <AbsoluteFill style={{opacity:enter*exit,background:"#070d1a",justifyContent:"center",alignItems:"center",overflow:"hidden"}}>
 <div style={{position:"relative",width:W,height:H,transform:`perspective(2000px) translateY(${i===1?12*(1-bounce):0}px) scale(${scale})`,filter:`blur(${Math.max(e,l)*4}px)`}}>
 <Img src={asset(card.file)} style={{width:W,height:H,objectFit:"contain",display:"block"}}/>
 {i===0&&<>
  <Outline x={.077} y={.379} w={.849} h={.049} alpha={pulse(t,0,21)} />
  <Outline x={.077} y={.589} w={.850} h={.054} alpha={pulse(t,17,39)}/>
  <Outline x={.365} y={.821} w={.564} h={.085} color="#5aff97" alpha={pulse(t,34,58)}/>
  <Ring x={.864} y={.877} t={t} start={44}/>
 </>}
 {i===1&&<>
  <Cover x={.065} y={.638} w={.87} h={.26} radius={40} opacity={1-mix(t,0,9,0,1)} color="#080f1c"/>
  <Glow file={card.file} x={.075} y={.64} w={.85} h={.26} opacity={.35*pulse(t,7,27)}/>
 </>}
 {i===2&&<>
  <TextReveal t={t}/>
  <Cover x={.265} y={.661} w={.31} h={.087} opacity={1-mix(t,26,35,0,1)} color="#080e20" radius={50}/>
  {[.372,.434,.497].map((x,k)=><div key={k} style={{...box(x-.018,.692,.036,.02),borderRadius:"50%",background:"#99e5ff",boxShadow:"0 0 22px #59ddff",opacity:mix(t,31,36,0,1)*(.24+.65*(.5+.5*Math.sin((t-k*5)*.29)))}}/>)}
  <Ring x={.874} y={.916} t={t} start={29} color="#6cdcff"/>
 </>}
 {i===3&&<FinalLog t={t}/>}
 </div></AbsoluteFill>;
};
const Main=()=>{const frame=useCurrentFrame();return <AbsoluteFill style={{backgroundColor:"#070d1a"}}>{cards.map((card,i)=><Card key={card.file} card={card} i={i} frame={frame}/>)}</AbsoluteFill>;};
export const RemotionRoot=()=> <><Composition id="Main" component={Main} durationInFrames={210} fps={30} width={W} height={H}/><Scene2Root/></>;
