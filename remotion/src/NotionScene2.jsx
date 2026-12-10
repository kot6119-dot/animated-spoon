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
 const p=f>=20?1:spring({frame:f,fps,config:{damping:19,stiffness:180,mass:.62}});
 const k=1-clamp(p);
 const moving=f<20;
 const tiles=[[8,350,199,244],[263,350,198,244]];
 return h(Layer,null,
  h(Picture,{i:0}),
  moving&&h("div",{style:{...rect(0,348,470,251),background:"linear-gradient(90deg,#081b25,#090e1b 48%,#101126)",maskImage:"linear-gradient(transparent,black 7%,black 93%,transparent)",opacity:1}}),
  moving&&tiles.map((b,i)=>h(Crop,{key:i,i:0,b,style:{
   transform:"perspective(1050px) translateX("+((i?1:-1)*15*k)+"px) rotateY("+((i?-1:1)*20*k)+"deg) scale("+(1-.055*k)+")",
   transformOrigin:i?"left center":"right center",borderRadius:28,
   maskImage:"radial-gradient(ellipse at center,black 75%,transparent 100%)"
  }})),
  moving&&h(Crop,{i:0,b:[207,452,56,29],style:{opacity:1-k*.4}}),
  h(Svg,null,[215,235,255].map((x,i)=>h("circle",{key:i,cx:x,cy:467,r:3.2,fill:"#c8e7ff",opacity:.22+.65*Math.max(0,Math.sin((f-i*4)*.4)),style:{filter:"drop-shadow(0 0 4px #b6a4ff)"}})))
 );
};

const Button=({f})=>{
 const p=Math.max(0,1-Math.abs(f-43)/5);
 const active=p>0;
 const ring=clamp((f-43)/14);
 return h(React.Fragment,null,
  active&&h("div",{style:{...rect(57,557,356,70),background:"linear-gradient(90deg,#163338,#19213a,#292044)",borderRadius:65}}),
  active&&h(Crop,{i:1,b:[59,559,352,66],style:{borderRadius:65,transform:"scale("+ (1-.025*p)+","+(1-.12*p)+")",filter:"brightness("+(1-.16*p)+")"}}),
  f>=43&&f<57&&h(Svg,null,
   h("ellipse",{cx:235,cy:592,rx:25+150*ring,ry:9+39*ring,fill:"none",stroke:"#d9c6ff",strokeWidth:2.6,opacity:(1-ring)*.9,style:{filter:"drop-shadow(0 0 5px #a583ff)"}}))
 );
};
const Connect=({f})=>{
 const {fps}=useVideoConfig();
 const enter=f>=39?1:clamp(spring({frame:Math.max(0,f-24),fps,config:{damping:18,stiffness:200,mass:.52}}));
 const k=1-enter;
 return h(Layer,null,
  h(Picture,{i:1}),
  k>.005&&h("div",{style:{...rect(0,239,470,450),background:"linear-gradient(100deg,#0a2028,#080d19 50%,#151125)",maskImage:"linear-gradient(transparent,black 5%,black 95%,transparent)"}}),
  k>.005&&h(Crop,{i:1,b:[8,242,454,444],style:{transform:"perspective(1300px) translateY("+22*k+"px) rotateX("+12*k+"deg) scale("+(1-.055*k)+")",transformOrigin:"50% 60%",maskImage:"radial-gradient(ellipse,black 84%,transparent 100%)"}}),
  h(Button,{f})
 );
};

// The expanding front is a genuinely wavy geometric reveal, not a crossfade.
// The same radial path drives the mask and its short-lived luminous leading edge.
const wavePoints=(p)=>{
 const r=720*smooth(p);
 return Array.from({length:120},(_,i)=>{
  const a=i*Math.PI*2/120;
  const wobble=11*Math.sin(a*8-p*12)*Math.sin(Math.PI*p);
  const rr=Math.max(0,r+wobble);
  return [235+rr*Math.cos(a),592+rr*Math.sin(a)];
 });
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
 return h(Svg,null,Array.from({length:16},(_,i)=>{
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
 const a=smooth((f-23)/7);
 if(f<23)return h(Intro,{f});
 if(f<30)return h(Layer,null,h(Intro,{f}),h(Layer,{style:{clipPath:"inset(0 0 "+(100*(1-a))+"% 0)"}},h(Connect,{f})));
 if(f<58)return h(Connect,{f});
 if(f>=84)return h(Success,{f});
 const p=clamp((f-58)/26);
 const pts=wavePoints(p);
 const poly="polygon("+pts.map(([x,y])=>(x/BW*100).toFixed(3)+"% "+(y/BH*100).toFixed(3)+"%").join(",")+")";
 return h(Layer,null,
  h(Connect,{f}),
  h(Layer,{style:{clipPath:poly}},h(Success,{f})),
  h(Svg,null,h("polygon",{points:pts.map(q=>q.join(",")).join(" "),fill:"none",stroke:"#c5e9ff",strokeWidth:3.6,opacity:.55*Math.sin(Math.PI*p),style:{filter:"drop-shadow(0 0 5px #8ecaff)"}}))
 );
};
