import React from "react";
import {AbsoluteFill,Img,staticFile,useCurrentFrame} from "remotion";

// 210 frames at 30 fps. Coordinates measured on 470x836 previews
// of the three verified 941x1672 approved PNGs. No source edits.
const h=React.createElement;
const BW=470,BH=836,W=1080,H=1920;
const names=["01-save-instructions.png","02-configure-memory.png","03-memory-ready.png"];
const src=i=>staticFile("videos/notion-scene3/"+names[i]);
const cl=x=>Math.max(0,Math.min(1,x));
const sm=x=>{const t=cl(x);return t*t*(3-2*t)};
const p=(f,a,b)=>sm((f-a)/(b-a));
const pulse=(f,a,b)=>Math.sin(Math.PI*cl((f-a)/(b-a)));
const full={position:"absolute",inset:0,width:W,height:H};
const Layer=({children,style})=>h(AbsoluteFill,{style:{overflow:"hidden",backgroundColor:"#080d25",...style}},children);
const Pic=({i,style})=>h(Img,{src:src(i),style:{...full,objectFit:"fill",...style}});
const Svg=({children,style})=>h("svg",{viewBox:"0 0 470 836",preserveAspectRatio:"none",style:{...full,pointerEvents:"none",overflow:"visible",...style}},children);
const draw=(d,t,extra={})=>h("path",{d,pathLength:1,fill:"none",stroke:"#ffdf36",strokeWidth:4,strokeLinecap:"round",strokeLinejoin:"round",strokeDasharray:"1 1",strokeDashoffset:1-cl(t),...extra});
const clipRect=(x,y,w,z)=>({position:"absolute",left:x/BW*W,top:y/BH*H,width:w/BW*W,height:z/BH*H});
const Crop=({i,b,style,innerStyle})=>{
 const [x,y,w,z]=b;
 return h("div",{style:{...clipRect(x,y,w,z),overflow:"hidden",...style}},h(Img,{src:src(i),style:{position:"absolute",left:-x/BW*W,top:-y/BH*H,width:W,height:H,maxWidth:"none",...innerStyle}}));
};
const First=({f})=>{
 const u=p(f,8,24),arrow=p(f,22,40),label=p(f,37,49),click=pulse(f,60,77);
 return h(Layer,null,h(Pic,{i:0}),
  h(Svg,null,
   draw("M94 506 Q192 511 307 505",u,{strokeWidth:3.7}),
   draw("M258 617 Q298 588 313 522",arrow,{strokeWidth:3.4}),
   draw("M301 531 L313 519 L322 536",p(f,34,42),{strokeWidth:3.4}),
   h("g",{opacity:label,transform:"rotate(-5 268 654)",fill:"#ffe343",fontFamily:"Arial, sans-serif",fontStyle:"italic",fontWeight:700,fontSize:23,textAnchor:"middle"},
    h("text",{x:255,y:642},"Пишем прямо"),
    h("text",{x:255,y:670},"в чате")),
   click>0&&h("circle",{cx:367,cy:548,r:23+9*click,fill:"none",stroke:"#d9c7ff",strokeWidth:2,opacity:click*.85,style:{filter:"drop-shadow(0 0 6px #b49bff)"}})
  )
 );
};
const Second=({f})=>{
 const enter=p(f,0,8),mark=p(f,9,33);
 const angle=360*p(f,34,62);
 const spinning=f>=34&&f<62;
 const gearGlow=pulse(f,61,81);
 return h(Layer,null,h(Pic,{i:1}),
  enter<1&&h("div",{style:{...clipRect(80,391,282,129),background:"#17213e",opacity:1-enter,borderRadius:12}}),
  h(Svg,null,
   h("rect",{x:93,y:489,width:220*mark,height:25,rx:5,fill:"#ffe239",opacity:.19}),
   draw("M95 516 Q198 519 310 516",mark,{strokeWidth:2.8}),
   draw("M119 624 Q159 606 199 589",p(f,43,55),{strokeWidth:3,opacity:.92}),
   draw("M184 590 L200 588 L193 601",p(f,50,57),{strokeWidth:3,opacity:.92})
  ),
  spinning&&h(Crop,{i:1,b:[64,640,60,60],style:{borderRadius:"50%",transform:"rotate("+angle+"deg)",transformOrigin:"center"}}),
  gearGlow>0&&h(Svg,null,
   h("rect",{x:56,y:632,width:77,height:75,rx:19,fill:"none",stroke:"#b8f8ff",strokeWidth:3,opacity:.9*gearGlow,style:{filter:"drop-shadow(0 0 9px #41dfff)"}}),
   h("circle",{cx:94,cy:670,r:26+5*gearGlow,fill:"#a9f5ff",opacity:.14*gearGlow}))
 );
};
// The brain is a flattened source image. A feathered, locally displaced
// duplicate provides restrained 2.5D parallax without cutting the labels.
const brainPath="M104 324 C101 284 126 254 157 243 C184 233 213 228 240 231 C269 226 298 232 322 248 C343 261 361 290 367 320 C373 342 366 366 348 378 L337 384 C343 399 327 414 302 420 L268 420 L270 441 L251 442 L243 414 C224 407 207 401 197 393 C175 401 155 386 150 372 C118 378 101 354 104 324 Z";
const neural=[[149,324],[162,289],[186,264],[215,257],[299,315],[318,294],[326,334],[299,360],[272,379]];
const flowA="M143 468 C182 426 231 447 266 472 Q287 484 306 485";
const flowB="M319 530 C275 583 206 573 164 549 Q141 535 128 517";
const flow=(d,t,color,key)=>h("g",{key},
 h("path",{d,pathLength:1,fill:"none",stroke:color,strokeWidth:7,strokeLinecap:"round",strokeDasharray:".22 1",strokeDashoffset: .22-1.22*t,opacity:.85,style:{filter:"drop-shadow(0 0 8px "+color+")"}}),
 h("path",{d,pathLength:1,fill:"none",stroke:"#e6fbff",strokeWidth:3,strokeLinecap:"round",strokeDasharray:".14 1",strokeDashoffset:.14-1.14*t,opacity:1}));
const Third=({f})=>{
 const depth=Math.sin(Math.PI*cl(f/44)),scan=p(f,2,33);
 const y=440-215*scan;
 const scanA=Math.min(1,1.55*pulse(f,1,36));
 const ready=p(f,30,36)*(1-.40*p(f,39,44));
 return h(Layer,null,
  h(Pic,{i:2}),
  h(Crop,{i:2,b:[94,224,280,220],style:{transform:"translate("+(2.8*depth)+"px,"+(-4.5*depth)+"px) scale("+(1+.012*depth)+")",transformOrigin:"50% 55%",maskImage:"radial-gradient(ellipse at center, black 65%, transparent 100%)"}}),
  h(Svg,null,
   h("defs",null,
    h("clipPath",{id:"ns3-brain"},h("path",{d:brainPath})),
    h("linearGradient",{id:"ns3-scan",x1:0,y1:0,x2:0,y2:1},
     h("stop",{offset:"0%",stopColor:"#5cefff",stopOpacity:0}),
     h("stop",{offset:"50%",stopColor:"#b0ffff",stopOpacity:1}),
     h("stop",{offset:"100%",stopColor:"#5cefff",stopOpacity:0}))),
   h("g",{clipPath:"url(#ns3-brain)",opacity:scanA},
    h("rect",{x:94,y:y-18,width:282,height:36,fill:"url(#ns3-scan)"}),
    h("line",{x1:96,y1:y,x2:374,y2:y,stroke:"#d6ffff",strokeWidth:3.2,opacity:.95,style:{filter:"drop-shadow(0 0 6px #64f8ff)"}})),
   neural.map(([x,y],i)=>h("circle",{key:i,cx:x,cy:y,r:3.0+1.7*pulse(f,5+i*2,15+i*2),fill:i<4?"#afffff":"#ffe2ff",opacity:.9*pulse(f,5+i*2,15+i*2),style:{filter:"drop-shadow(0 0 4px #92eaff)"}})),
   f>=9&&f<=34&&flow(flowA,p(f,9,34),"#a5f7ff","a"),
   f>=14&&f<=40&&flow(flowB,p(f,14,40),"#ffc0ff","b"),
   ready>0&&h("g",{opacity:ready,style:{filter:"drop-shadow(0 0 7px #63efff)"}},
    h("rect",{x:57,y:658,width:56,height:56,rx:13,fill:"none",stroke:"#b4fcff",strokeWidth:2.8}),
    h("path",{d:"M70 685 L81 696 L101 674",fill:"none",stroke:"#e5ffff",strokeWidth:5,strokeLinecap:"round",strokeLinejoin:"round"}))
  )
 );
};
export const NotionScene3=()=>{
 const f=useCurrentFrame();
 if(f<81)return h(First,{f});
 if(f<165)return h(Second,{f:f-81});
 return h(Third,{f:f-165});
};
