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
   h("g",{opacity:label,transform:"rotate(-5 268 654)",fill:"#ffe343",fontFamily:"Arial, sans-serif",fontStyle:"italic",fontWeight:700,fontSize:19},
    h("text",{x:188,y:640},"Пишем прямо"),
    h("text",{x:226,y:664},"в чате")),
   click>0&&h("circle",{cx:367,cy:548,r:23+9*click,fill:"none",stroke:"#d9c7ff",strokeWidth:2,opacity:click*.85,style:{filter:"drop-shadow(0 0 6px #b49bff)"}})
  )
 );
};
const Second=({f})=>{
 const enter=p(f,0,8),mark=p(f,9,33);
 const angle=360*p(f,34,62);
 const spinning=f>=34&&f<62;
 return h(Layer,null,h(Pic,{i:1}),
  enter<1&&h("div",{style:{...clipRect(80,391,282,129),background:"#17213e",opacity:1-enter,borderRadius:12}}),
  h(Svg,null,
   h("rect",{x:93,y:489,width:220*mark,height:25,rx:5,fill:"#ffe239",opacity:.19}),
   draw("M95 516 Q198 519 310 516",mark,{strokeWidth:2.8}),
   draw("M119 624 Q159 606 199 589",p(f,43,55),{strokeWidth:3,opacity:.92}),
   draw("M184 590 L200 588 L193 601",p(f,50,57),{strokeWidth:3,opacity:.92})
  ),
  spinning&&h(Crop,{i:1,b:[64,640,60,60],style:{borderRadius:"50%",transform:"rotate("+angle+"deg)",transformOrigin:"center"}})
 );
};
// The brain is a flattened source image. A feathered, locally displaced
// duplicate provides restrained 2.5D parallax without cutting the labels.
const brainPath="M104 324 C101 284 126 254 157 243 C184 233 213 228 240 231 C269 226 298 232 322 248 C343 261 361 290 367 320 C373 342 366 366 348 378 L337 384 C343 399 327 414 302 420 L268 420 L270 441 L251 442 L243 414 C224 407 207 401 197 393 C175 401 155 386 150 372 C118 378 101 354 104 324 Z";
const neural=[[149,324],[162,289],[186,264],[215,257],[299,315],[318,294],[326,334],[299,360],[272,379]];
const flowA="M142 467 C200 424 236 469 295 488";
const flowB="M323 547 C250 592 181 551 135 522";
const flow=(d,t,color,key)=>h("g",{key},
 h("path",{d,pathLength:1,fill:"none",stroke:color,strokeWidth:4,strokeLinecap:"round",strokeDasharray:".12 1",strokeDashoffset: .12-1.12*t,opacity:.6,style:{filter:"drop-shadow(0 0 5px "+color+")"}}),
 h("path",{d,pathLength:1,fill:"none",stroke:"#e6fbff",strokeWidth:1.4,strokeLinecap:"round",strokeDasharray:".08 1",strokeDashoffset:.08-1.08*t,opacity:.85}));
const Third=({f})=>{
 const depth=Math.sin(Math.PI*cl(f/44)),scan=p(f,2,33);
 const y=440-215*scan;
 const scanA=pulse(f,1,36);
 return h(Layer,null,
  h(Pic,{i:2}),
  h(Crop,{i:2,b:[94,224,280,220],style:{transform:"translate("+(2.8*depth)+"px,"+(-4.5*depth)+"px) scale("+(1+.012*depth)+")",transformOrigin:"50% 55%",maskImage:"radial-gradient(ellipse at center, black 65%, transparent 100%)"}}),
  h(Svg,null,
   h("defs",null,
    h("clipPath",{id:"ns3-brain"},h("path",{d:brainPath})),
    h("linearGradient",{id:"ns3-scan",x1:0,y1:0,x2:0,y2:1},
     h("stop",{offset:"0%",stopColor:"#5cefff",stopOpacity:0}),
     h("stop",{offset:"50%",stopColor:"#7df6ff",stopOpacity:.7}),
     h("stop",{offset:"100%",stopColor:"#5cefff",stopOpacity:0}))),
   h("g",{clipPath:"url(#ns3-brain)",opacity:scanA},
    h("rect",{x:94,y:y-12,width:282,height:24,fill:"url(#ns3-scan)"}),
    h("line",{x1:96,y1:y,x2:374,y2:y,stroke:"#b8fcff",strokeWidth:1.6,opacity:.8})),
   neural.map(([x,y],i)=>h("circle",{key:i,cx:x,cy:y,r:2.4+1.2*pulse(f,5+i*2,15+i*2),fill:i<4?"#afffff":"#ffe2ff",opacity:.65*pulse(f,5+i*2,15+i*2),style:{filter:"drop-shadow(0 0 4px #92eaff)"}})),
   f>=9&&f<=34&&flow(flowA,p(f,9,34),"#a5f7ff","a"),
   f>=14&&f<=40&&flow(flowB,p(f,14,40),"#ffc0ff","b")
  )
 );
};
export const NotionScene3=()=>{
 const f=useCurrentFrame();
 if(f<81)return h(First,{f});
 if(f<165)return h(Second,{f:f-81});
 return h(Third,{f:f-165});
};
