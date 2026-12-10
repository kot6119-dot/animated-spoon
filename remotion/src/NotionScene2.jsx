import React from "react";
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

// Notion scene 2: 120 frames, 30 fps, silent. All PNG originals remain untouched.
// Geometry measured on 470 x 836 previews of the exact 941 x 1672 source files.
const W=1080,H=1920,BW=470,BH=836;
const h=React.createElement;
const files=["01-notion-intro.png","02-notion-connect.png","03-notion-connected.png"];
const src=(i)=>staticFile("videos/notion-scene2/"+files[i]);
const clamp=(x)=>Math.max(0,Math.min(1,x));
const mix=(x,a,b,c,d)=>interpolate(x,[a,b],[c,d],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
const smooth=(x)=>{const t=clamp(x);return t*t*(3-2*t);};
const rect=(x,y,w,z)=>({position:"absolute",left:x/BW*W,top:y/BH*H,width:w/BW*W,height:z/BH*H});
const full=(style)=>({position:"absolute",inset:0,width:W,height:H,...style});
const Layer=({children,style})=>h(AbsoluteFill,{style:{overflow:"hidden",...style}},children);
const Picture=({i,style})=>h(Img,{src:src(i),style:full({objectFit:"fill",...style})});
const Crop=({i,b,style,innerStyle,children})=>{
 const [x,y,w,z]=b;
 return h("div",{style:{...rect(x,y,w,z),overflow:"hidden",...style}},
  h(Img,{src:src(i),style:{position:"absolute",left:-x/BW*W,top:-y/BH*H,width:W,height:H,maxWidth:"none",...innerStyle}}),children);
};
const Svg=({children,style})=>h("svg",{viewBox:"0 0 470 836",preserveAspectRatio:"none",style:full({pointerEvents:"none",overflow:"visible",...style})},children);

const Intro=({f})=>{
 const {fps}=useVideoConfig();
 const p=f>=21?1:clamp(spring({frame:f,fps,config:{damping:17,stiffness:155,mass:.72}}));
 const k=1-clamp(p);
 const moving=f<21;
 const tiles=[[8,350,199,244],[263,350,198,244]];
 return h(Layer,null,
  h(Picture,{i:0}),
  moving&&h("div",{style:{...rect(0,348,470,251),background:"linear-gradient(90deg,#081b25,#090e1b 48%,#101126)",maskImage:"linear-gradient(transparent,black 7%,black 93%,transparent)",opacity:1}}),
  moving&&tiles.map((b,i)=>h(Crop,{key:i,i:0,b,style:{
   transform:"perspective(750px) translateX("+((i?1:-1)*20*k)+"px) rotateY("+((i?-1:1)*38*k)+"deg) scale("+(1-.09*k)+")",
   transformOrigin:i?"left center":"right center",borderRadius:28,
   maskImage:"radial-gradient(ellipse at center,black 75%,transparent 100%)"
  }})),
  moving&&h(Crop,{i:0,b:[207,452,56,29],style:{opacity:1-k*.4}}),
  h(Svg,null,[215,235,255].map((x,i)=>h("circle",{key:i,cx:x,cy:467,r:3.2,fill:"#c8e7ff",opacity:.22+.65*Math.max(0,Math.sin((f-i*4)*.4)),style:{filter:"drop-shadow(0 0 4px #b6a4ff)"}})))
 );
};

const Button=({f})=>{
 const p=smooth(Math.max(0,1-Math.abs(f-56)/7));
 const active=p>0;
 const ring=clamp((f-56)/10);
 return h(React.Fragment,null,
  active&&h("div",{style:{...rect(57,557,356,70),background:"linear-gradient(90deg,#163338,#19213a,#292044)",borderRadius:65}}),
  active&&h(Crop,{i:1,b:[59,559,352,66],style:{borderRadius:65,transform:"scale("+ (1-.055*p)+","+(1-.19*p)+")",filter:"brightness("+(1-.28*p)+")"}}),
  f>=56&&f<66&&h(Svg,null,
   h("ellipse",{cx:235,cy:592,rx:18+155*ring,ry:7+43*ring,fill:"none",stroke:"#d9c6ff",strokeWidth:3.8,opacity:(1-ring)*.95,style:{filter:"drop-shadow(0 0 5px #a583ff)"}}))
 );
};
const Connect=({f})=>{
 const {fps}=useVideoConfig();
 const enter=f>=48?1:spring({frame:Math.max(0,f-24),fps,config:{damping:16,stiffness:155,mass:.65}});
 const k=1-enter;
 return h(Layer,null,
  h(Picture,{i:1}),
  Math.abs(k)>.005&&h("div",{style:{...rect(0,239,470,450),background:"linear-gradient(100deg,#0a2028,#080d19 50%,#151125)",maskImage:"linear-gradient(transparent,black 3%,black 97%,transparent)"}}),
  Math.abs(k)>.005&&h(Crop,{i:1,b:[8,242,454,444],style:{transform:"translateY("+58*k+"px) scale("+(1-.09*k)+")",transformOrigin:"50% 60%",opacity:1-.35*Math.max(0,k)}}),
  h(Button,{f})
 );
};

// An opaque light pulse grows from the button and hides the old text before
// the success card appears. Never composite two readable text layers together.
const Transition=({f})=>{
 const grow=smooth((f-66)/9);
 const radius=28+740*grow;
 const fade=1-smooth((f-75)/9);
 return h(Layer,null,
  f<75?h(Connect,{f}):h(Success,{f}),
  h(Svg,null,
   h("defs",null,h("radialGradient",{id:"notion-button-pulse",cx:"50%",cy:"50%",r:"50%"},
    h("stop",{offset:"0%",stopColor:"#203b49"}),
    h("stop",{offset:"65%",stopColor:"#181c36"}),
    h("stop",{offset:"100%",stopColor:"#27234b"}))),
   h("circle",{cx:235,cy:592,r:radius,fill:"url(#notion-button-pulse)",opacity:fade}),
   f<75&&h("circle",{cx:235,cy:592,r:radius,fill:"none",stroke:"#dacaff",strokeWidth:4,opacity:.8,style:{filter:"drop-shadow(0 0 8px #b5a4ff)"}})
  )
 );
};
const tick="M207 426 L225 445 L266 405";
const Tick=({f})=>{
 const p=smooth((f-84)/15);
 if(p>=1)return null;
 return h(Svg,null,
  h("defs",null,h("linearGradient",{id:"notion-tick-green",gradientUnits:"userSpaceOnUse",x1:235,y1:396,x2:235,y2:455},
   h("stop",{offset:"0%",stopColor:"#01e34b"}),h("stop",{offset:"36%",stopColor:"#01c52b"}),h("stop",{offset:"62%",stopColor:"#02a91f"}),h("stop",{offset:"100%",stopColor:"#017d13"}))),
  h("path",{d:tick,fill:"none",stroke:"url(#notion-tick-green)",strokeWidth:20,strokeLinecap:"round",strokeLinejoin:"round"}),
  h("path",{d:tick,fill:"none",stroke:"#fff",strokeWidth:15.2,strokeLinecap:"round",strokeLinejoin:"round",pathLength:1,strokeDasharray:"1 1",strokeDashoffset:1-p,opacity:p===0?0:1})
 );
};
const Particles=({f})=>{
 const p=clamp((f-92)/23);
 if(f<92||p>=1)return null;
 return h(Svg,null,Array.from({length:8},(_,i)=>{
  const a=i*2.399963229728653;
  const v=25+(i%4)*8;
  const r=72+v*p;
  const opacity=Math.sin(Math.PI*p)*(1-p*.25);
  return h("circle",{key:i,cx:235+Math.cos(a)*r,cy:427+Math.sin(a)*r,r:(1.5+(i%3)*.75)*(1-.4*p),fill:i%3===0?"#e9fff3":"#48ff9a",opacity,style:{filter:"drop-shadow(0 0 3px #40ff9a)"}});
 }));
};
const Success=({f})=>h(Layer,null,h(Picture,{i:2}),h(Tick,{f}),h(Particles,{f}));
export const NotionScene2=()=>{
 const f=useCurrentFrame();
 if(f<24)return h(Intro,{f});
 if(f<66)return h(Connect,{f});
 if(f<84)return h(Transition,{f});
 return h(Success,{f});
};
