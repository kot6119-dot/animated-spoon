import React from "react";
import {Jaguar3D} from "./Jaguar3D.jsx";
import {NotionScene2} from "./NotionScene2.jsx";
import {NotionScene3} from "./NotionScene3.jsx";
import {NotionScene4} from "./NotionScene4.jsx";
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
// Scene 4 v3: geometric card rearrangement, no full-frame crossfades.
const S4ease=(v)=>{const p=clamp(v);return p*p*(3-2*p);};
const S4catBoxes=[
 [14,162,222,187],[234,162,223,187],
 [14,349,222,185],[234,349,223,185],
 [14,533,222,199],[234,533,223,199]
];
const S4endBoxes=[
 [47,144,185,124],[238,144,186,124],
 [47,267,185,116],[238,267,186,116],
 [47,382,185,119],[238,382,186,119]
];
const S4Crop=({file,src,dst,alpha=1,bright=1,radius=18})=>{
 if(alpha<=0)return null;
 const [x,y,w,h]=src,[dx,dy,dw,dh]=dst;
 return <div style={{...s4pos(dx,dy,dw,dh),overflow:"hidden",opacity:alpha,borderRadius:radius,pointerEvents:"none"}}>
  <Img src={scene4Asset(file)} style={{position:"absolute",left:-x/S4W*W*dw/w,top:-y/S4H*H*dh/h,width:W*dw/w,height:H*dh/h,maxWidth:"none",filter:`brightness(${bright})`}}/>
 </div>;
};
const S4Catalog=({frame})=>{
 const {fps}=useVideoConfig();
 const t=frame-20;
 if(frame>=68)return <S4Image file="02-catalog.png"/>;
 return <AbsoluteFill style={{overflow:"hidden"}}>
  <S4Backdrop/>
  <S4Region file="02-catalog.png" y={0} h={155}/>
  <S4Region file="02-catalog.png" y={738} h={98}/>
  {s4rects.map((r,i)=>{
    const f=t-i*7;
    const a=mix(f,0,7,0,1);
    const b=f>=12?1:spring({frame:Math.max(0,f),fps,config:{damping:17,stiffness:215,mass:.55}});
    const gl=pulse(f,0,11);
    return <S4Region key={i} file="02-catalog.png" {...r} alpha={a} scale={.93+.07*b} dy={18*(1-b)} bright={1+.32*gl}/>;
  })}
 </AbsoluteFill>;
};
const S4Rearrange=({frame})=>{
 const p=S4ease((frame-82)/24);
 const header=S4ease((frame-88)/16);
 return <AbsoluteFill>
  <S4Backdrop/>
  <S4Region file="02-catalog.png" y={0} h={155} alpha={1-S4ease((frame-82)/7)}/>
  <S4Region file="02-catalog.png" y={738} h={98} alpha={1-p}/>
  <S4Region file="03-final.png" y={0} h={144} alpha={header}/>
  {S4catBoxes.map((box,i)=>{
    const target=S4endBoxes[i];
    const dst=box.map((v,j)=>v+(target[j]-v)*p);
    const old=p<.76;
    const flare=pulse(frame,94,106);
    return <S4Crop key={i} file={old?"02-catalog.png":"03-final.png"} src={old?box:target} dst={dst} bright={1+.22*flare}/>;
  })}
 </AbsoluteFill>;
};
const S4paths=[
 "M232 113 C222 126 164 119 140 151",
 "M239 113 C250 126 308 119 330 151",
 "M229 113 C216 148 228 189 225 245 Q225 268 218 274",
 "M242 113 C256 148 243 189 245 245 Q245 268 252 274",
 "M140 260 L140 274 M140 377 L140 386",
 "M330 260 L330 274 M330 377 L330 386"
];
// Measured from the actual 470 x 836 final frame, not a rectangular crop.
const S4phoneContour=[[148,514],[164,505],[181,501],[314,501],[332,505],[342,513],[351,527],[350,551],[342,647],[339,671],[333,685],[322,696],[304,701],[270,705],[128,698],[110,692],[101,683],[95,671],[96,659],[103,639],[139,537]];
const S4polygon=(x,y,w,h)=>S4phoneContour.map(([px,py])=>`${(px-x)/w*100}% ${(py-y)/h*100}%`).join(", ");
const S4Phone=({frame})=>{
 const f=frame-130;
 const a=S4ease(f/12);
 const b=S4ease(f/19);
 const mask=`polygon(${S4polygon(90,498,268,214)})`;
 const hole=`polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${S4polygon(0,498,470,220)},${(148/470)*100}% ${(514-498)/220*100}%,0% 0%)`;
 const glow=.40*pulse(f,1,19);
 return <>
  <S4Region file="03-final.png" y={498} h={220} alpha={S4ease((f+4)/20)} style={{clipPath:hole,maskImage:"linear-gradient(to bottom,transparent 0%,black 10%,black 88%,transparent 100%)"}}/>
  <div style={{...s4pos(65,600,340,125),background:"radial-gradient(ellipse,rgba(30,184,255,.55),rgba(20,105,255,.15) 45%,transparent 72%)",opacity:glow,filter:"blur(18px)",pointerEvents:"none"}}/>
  <div style={{position:"absolute",inset:0,filter:`drop-shadow(0 0 ${8+20*glow}px rgba(32,190,255,${glow}))`}}>
   <S4Region file="03-final.png" x={90} y={498} w={268} h={214} alpha={a} dy={92*(1-b)} scale={.94+.06*b} bright={1+.10*pulse(f,4,19)} style={{clipPath:mask,transformOrigin:"50% 65%"}}/>
  </div>
  <S4Region file="03-final.png" y={498} h={220} alpha={S4ease((f-16)/4)}/>
 </>;
};
const S4Title=({alpha=1,dy=0})=><AbsoluteFill style={{opacity:alpha,transform:`translateY(${dy}px)`,pointerEvents:"none"}}>
 <S4Region file="03-final.png" y={718} h={118}/>
 <div style={{...s4pos(38,730,394,76),borderRadius:32,background:"linear-gradient(180deg,#07294c 0%,#06162e 16%,#040f25 48%,#06152e 80%,#062b53 100%)",boxShadow:"0 0 10px 3px #071a32"}}/>
 <div style={{...s4pos(42,732,386,72),display:"flex",alignItems:"center",justifyContent:"center",textAlign:"center",fontFamily:"Arial, sans-serif",fontWeight:800,fontSize:83,lineHeight:".96",letterSpacing:"-1.5px",color:"#f7fbff",textShadow:"0 1px 8px rgba(100,190,255,.25)"}}>Всё это прямо<br/>с телефона</div>
</AbsoluteFill>;
const S4Final=({frame})=>{
 const t=frame-106;
 const title=mix(frame,143,150,0,1);
 return <AbsoluteFill style={{overflow:"hidden"}}>
  <S4Backdrop/>
  <S4Region file="03-final.png" y={0} h={502}/>
  <svg viewBox="0 0 470 836" preserveAspectRatio="none" style={{position:"absolute",inset:0,width:W,height:H,pointerEvents:"none",filter:"drop-shadow(0 0 5px #65f3ff)"}}>
    {S4paths.map((d,i)=>{
      const f=t-1-i*3;
      const duration=i>=4?10:15;
      const p=mix(f,0,duration,0,1);
      if(f<0||p>=1)return null;
      const opacity=Math.min(1,2*pulse(f,0,duration));
      return <g key={i} opacity={opacity}><path d={d} pathLength="1" fill="none" stroke="#36ddff" strokeWidth="5" strokeLinecap="round" strokeDasharray=".23 1" strokeDashoffset={.23-1.23*p}/><path d={d} pathLength="1" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeDasharray=".23 1" strokeDashoffset={.23-1.23*p}/></g>;
    })}
  </svg>
  {frame<150?<S4Phone frame={frame}/>:<S4Image file="03-final.png"/>}
  <S4Title alpha={title} dy={8*(1-title)}/>
 </AbsoluteFill>;
};
const S4Sweep=({frame})=>{
 const p=mix(frame,15,24,0,1);
 if(frame<15||frame>=24)return null;
 return <div style={{position:"absolute",top:(p*1.4-.2)*H,left:0,width:W,height:150,transform:"translateY(-50%)",background:"linear-gradient(180deg,transparent,rgba(42,173,255,.35),rgba(220,251,255,.9),rgba(42,173,255,.35),transparent)",filter:"blur(10px)",pointerEvents:"none"}}/>;
};
const Scene4=()=>{
 const frame=useCurrentFrame();
 const wipe=mix(frame,15,24,0,100);
 return <AbsoluteFill style={{background:"#03091d",overflow:"hidden"}}>
  {frame<24&&<S4Start frame={frame}/>}
  {frame>=15&&frame<82&&<AbsoluteFill style={{clipPath:frame<24?`inset(0 0 ${100-wipe}% 0)`:"none"}}><S4Catalog frame={frame}/></AbsoluteFill>}
  {frame>=82&&frame<106&&<S4Rearrange frame={frame}/>}
  {frame>=106&&<S4Final frame={frame}/>}
  <S4Sweep frame={frame}/>
 </AbsoluteFill>;
};
export const RemotionRoot=()=> <><Composition id="Main" component={Scene4} durationInFrames={210} fps={30} width={W} height={H}/><Composition id="GPTGitHubScene3" component={Main} durationInFrames={210} fps={30} width={W} height={H}/><Scene2Root/><Composition id="NotionScene2" component={NotionScene2} durationInFrames={120} fps={30} width={W} height={H}/><Composition id="NotionScene3" component={NotionScene3} durationInFrames={210} fps={30} width={W} height={H}/><Composition id="NotionScene4" component={NotionScene4} durationInFrames={195} fps={30} width={W} height={H}/><Composition id="Jaguar3D" component={Jaguar3D} durationInFrames={150} fps={30} width={1080} height={1920}/></>;

