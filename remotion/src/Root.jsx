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

/* GPT + GitHub — scene 4. Original images remain untouched. */
const scene4Asset=(name)=>staticFile("videos/gpt-github-scene4/"+name);
const S4W=470,S4H=836;
const s4pos=(x,y,w,h)=>({position:"absolute",left:x/S4W*W,top:y/S4H*H,width:w/S4W*W,height:h/S4H*H});
const S4Image=({file,style={}})=><Img src={scene4Asset(file)} style={{position:"absolute",inset:0,width:W,height:H,objectFit:"fill",...style}}/>;
const S4Region=({file,x=0,y=0,w=S4W,h=S4H,alpha=1,scale=1,dy=0,bright=1,style={}})=>{
  if(alpha<=0)return null;
  return <div style={{...s4pos(x,y,w,h),opacity:alpha,overflow:"hidden",transform:`translateY(${dy}px) scale(${scale})`,transformOrigin:"center",...style}}>
    <Img src={scene4Asset(file)} style={{position:"absolute",left:-x/S4W*W,top:-y/S4H*H,width:W,height:H,maxWidth:"none",filter:`brightness(${bright})`}}/>
  </div>;
};
const s4rects=[
 {x:4,y:155,w:230,h:195,color:"#bc54ff"},
 {x:236,y:155,w:230,h:195,color:"#28dfff"},
 {x:4,y:350,w:230,h:184,color:"#23f2a4"},
 {x:236,y:350,w:230,h:184,color:"#3b98ff"},
 {x:4,y:534,w:230,h:204,color:"#23f2a4"},
 {x:236,y:534,w:230,h:204,color:"#f2c84b"}
];
const S4Backdrop=()=> <AbsoluteFill style={{background:"radial-gradient(ellipse at 55% 30%,#08172f 0%,#030b20 58%,#03091c 100%)"}}/>;
const S4Start=({frame})=>{
 const zoom=mix(frame,0,20,1,1.035);
 const y=mix(frame,7,21,0,-18);
 const p=.35+.65*Math.pow(Math.sin(Math.PI*clamp((frame-1)/18)),2);
 return <AbsoluteFill style={{overflow:"hidden",background:"#03091d"}}>
  <AbsoluteFill style={{transform:`translateY(${y}px) scale(${zoom})`,transformOrigin:"50% 36%"}}>
   <S4Image file="01-start.png"/>
   <div style={{...s4pos(86,294,46,46),borderRadius:"50%",boxShadow:`0 0 ${12+25*p}px rgba(52,255,115,${.35*p})`,opacity:mix(frame,0,6,0,1)}}/>
   <div style={{...s4pos(20,518,208,260),border:"2px solid #c264ff",borderRadius:55,boxShadow:"0 0 22px #b552ff",opacity:.26*pulse(frame,8,20)}}/>
  </AbsoluteFill>
 </AbsoluteFill>;
};
const S4Catalog=({frame})=>{
 const {fps}=useVideoConfig();
 const t=frame-18;
 return <AbsoluteFill style={{overflow:"hidden"}}>
  <S4Backdrop/>
  <S4Region file="02-catalog.png" y={0} h={155}/>
  <S4Region file="02-catalog.png" y={738} h={98}/>
  {s4rects.map((r,i)=>{
    const f=t-i*10;
    const a=mix(f,0,8,0,1);
    const b=spring({frame:Math.max(0,f),fps,config:{damping:17,stiffness:155,mass:.65}});
    const gl=pulse(f,1,14);
    return <React.Fragment key={i}>
      <S4Region file="02-catalog.png" {...r} alpha={a} scale={.93+.07*b} dy={15*(1-b)} bright={1+.14*gl}/>
      {a>0&&gl>0&&<div style={{...s4pos(r.x+15,r.y+11,r.w-25,r.h-23),borderRadius:48,boxShadow:`0 0 22px ${r.color}`,border:`2px solid ${r.color}`,opacity:.35*gl,pointerEvents:"none"}}/>}
    </React.Fragment>;
  })}
  {t>=58&&<S4Image file="02-catalog.png" style={{opacity:mix(t,58,65,0,1)}}/>}
 </AbsoluteFill>;
};
const S4paths=[
 "M229 112 C219 137 159 121 140 151",
 "M241 112 C251 138 310 121 330 151",
 "M231 112 C217 143 224 158 224 199 L225 247 Q225 267 218 280",
 "M238 112 C250 143 245 158 245 199 L243 247 Q243 267 250 280",
 "M140 377 L140 386",
 "M330 377 L330 386"
];
const S4Final=({frame})=>{
 const {fps}=useVideoConfig();const t=frame-80;
 const chat=mix(t,0,10,0,1);
 const phone=mix(t,55,69,0,1);
 const phoneSpring=spring({frame:Math.max(0,t-55),fps,config:{damping:18,stiffness:145,mass:.8}});
 const title=mix(t,62,70,0,1);
 return <AbsoluteFill style={{overflow:"hidden"}}>
  <S4Backdrop/>
  <S4Region file="03-final.png" y={0} h={42}/>
  <S4Region file="03-final.png" y={42} h={106} alpha={chat} bright={1+.17*pulse(t,1,17)}/>
  <S4Region file="03-final.png" y={148} h={354}/>
  <svg viewBox="0 0 470 836" style={{position:"absolute",inset:0,width:W,height:H,pointerEvents:"none",filter:"drop-shadow(0 0 5px #65f3ff)"}}>
    {S4paths.map((d,i)=>{
      const f=t-10-i*6;
      const duration=i>=4?10:18;
      const p=mix(f,0,duration,0,1);
      return f>=0&&p<1?<path key={i} d={d} pathLength="1" fill="none" stroke="#d9ffff" strokeWidth="2.1" strokeLinecap="round" strokeDasharray=".22 1" strokeDashoffset={.22-1.22*p} opacity={pulse(f,0,duration)}/>:null;
    })}
  </svg>
  <S4Region file="03-final.png" y={502} h={216} alpha={phone} dy={30*(1-phoneSpring)} scale={.96+.04*phoneSpring} bright={1+.12*pulse(t,60,70)}/>
  <S4Region file="03-final.png" y={718} h={118} alpha={title} dy={16*(1-title)}/>
  {t>=70&&<S4Image file="03-final.png" style={{opacity:mix(t,70,73,0,1)}}/>}
 </AbsoluteFill>;
};
const Scene4=()=>{
 const frame=useCurrentFrame();
 const c=mix(frame,12,21,0,1),f=mix(frame,76,84,0,1);
 return <AbsoluteFill style={{background:"#03091d",overflow:"hidden"}}>
  {frame<21&&<AbsoluteFill style={{filter:`blur(${c*3}px)`}}><S4Start frame={frame}/></AbsoluteFill>}
  {frame>=12&&frame<84&&<AbsoluteFill style={{opacity:c,filter:`blur(${f*3}px)`}}><S4Catalog frame={frame}/></AbsoluteFill>}
  {frame>=76&&<AbsoluteFill style={{opacity:f,filter:`blur(${(1-f)*3}px)`}}><S4Final frame={frame}/></AbsoluteFill>}
 </AbsoluteFill>;
};
export const RemotionRoot=()=> <><Composition id="Main" component={Scene4} durationInFrames={210} fps={30} width={W} height={H}/><Composition id="GPTGitHubScene3" component={Main} durationInFrames={210} fps={30} width={W} height={H}/><Scene2Root/></>;

