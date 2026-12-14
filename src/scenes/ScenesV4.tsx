import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip, Panel} from '../components/Motion';
import {cuts, wordStart} from '../timing';
import {theme, toFrames} from '../theme';

const light = theme.colors.ink;
const green = theme.colors.hero;
const bg = theme.colors.bg;
const ease = theme.ease.out;
const pos = (frame: number, fps: number, start: number, duration = 0.18) => interpolate(frame, [toFrames(fps, start), toFrames(fps, start + duration)], [0, 1], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const Title: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <div style={{fontFamily: theme.fonts.display, fontWeight: 900, letterSpacing: -2, lineHeight: 0.97, color: light, ...style}}>{children}</div>;
const Plain: React.FC = () => <AbsoluteFill style={{background: bg}} />;
const At: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; duration?: number}> = ({at, children, style, duration = 0.18}) => {const f = useCurrentFrame(); const {fps} = useVideoConfig(); const p = pos(f, fps, at, duration); return <div style={{...style, opacity: p, transform: `translateY(${(1-p)*19}px) scale(${0.98+p*0.02})`}}>{children}</div>};

const RuleBadge: React.FC<{number: number}> = ({number}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const p = pos(f, fps, 0.33, 0.33);
  return <div style={{position: 'absolute', left: 86 + p*0, top: 505-p*280, width: 910-p*760, textAlign: p > 0.8 ? 'left' : 'center', zIndex: 8, transform: `scale(${1-p*0.3})`, transformOrigin: 'left top'}}>
    <div style={{fontFamily: theme.fonts.body, fontSize: 48, letterSpacing: 7, fontWeight: 900, color: light}}>RULE</div>
    <div style={{fontFamily: theme.fonts.display, fontSize: 390-p*205, fontWeight: 900, lineHeight: 0.84, color: green}}>{number}</div>
  </div>;
};

export const HookV4: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f/fps;
  const offsets = [0, -420, -830, -1260];
  const k = Math.min(3, Math.floor(t/0.92));
  const move = k === 0 ? 0 : interpolate(f, [toFrames(fps,k*0.92),toFrames(fps,k*0.92+0.18)], [offsets[k-1],offsets[k]], {easing: theme.ease.inOut, extrapolateLeft:'clamp', extrapolateRight:'clamp'});
  const bridge = pos(f,fps,3.53,0.28);
  const titleOut = 1-pos(f,fps,3.35,0.22);
  const words = [
    {text:'BREAKING',at:wordStart(1,'breaking'),x:82,y:845,size:132},
    {text:'THREE',at:wordStart(1,'three'),x:360,y:1020,size:151,color:green},
    {text:'RULES',at:wordStart(1,'rules'),x:546,y:1195,size:135},
  ];
  return <AbsoluteFill><Plain />
    <div style={{position:'absolute',left:75,top:260,width:930,opacity:titleOut}}><Title style={{fontSize:113}}><span style={{color:green}}>DIFFERENT</span><br/>IN EVERY<br/>SHOT?</Title></div>
    <div style={{position:'absolute',left:70,top:810-bridge*490,width:2750,height:470,transform:`translateX(${move}px) scale(${1-bridge*0.2})`,transformOrigin:'left top',display:'flex',gap:20}}>
      {Array.from({length:8},(_,i)=><div key={i} style={{width:330,height:435,flex:'0 0 330px',borderRadius:18,overflow:'hidden',border:`2px solid ${light}50`,background:'#222'}}><Img src={staticFile(`assets/face_${i+1}.png`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>)}
    </div>
    {bridge>0 && <div style={{position:'absolute',left:78,top:615,opacity:bridge,fontFamily:theme.fonts.body,fontSize:27,letterSpacing:3,fontWeight:800,color:theme.colors.muted}}>THE FIX STARTS HERE</div>}
    {words.map(w=><div key={w.text} style={{position:'absolute',left:w.x,top:w.y,fontFamily:theme.fonts.display,fontSize:w.size,fontWeight:900,lineHeight:1,letterSpacing:-4,color:w.color??light,opacity:t>=w.at?1:0,transform:`scale(${t>=w.at?1:0.88})`,transformOrigin:'left center',zIndex:2}}>{w.text}</div>)}
  </AbsoluteFill>;
};

const StepCard: React.FC<{file:string; label:string; keyWord:string; x:number; y:number; at:number}> = ({file,label,keyWord,x,y,at}) => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const p=pos(f,fps,at,0.22);
  return <div style={{position:'absolute',left:x,top:y,width:430,opacity:p,transform:`translateY(${(1-p)*17}px) scale(${0.97+p*0.03})`,transformOrigin:'top left'}}>
    <div style={{width:430,height:230,overflow:'hidden',border:`2px solid ${light}55`,borderRadius:18,background:theme.colors.surface}}><Img src={staticFile(`assets/${file}`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
    <div style={{marginTop:12,fontFamily:theme.fonts.display,fontSize:50,fontWeight:900,whiteSpace:'nowrap',color:light}}>EVERY <span style={{color:green}}>{keyWord}</span></div>
    <div style={{fontFamily:theme.fonts.body,fontSize:21,letterSpacing:2,color:theme.colors.muted}}>{label}</div>
  </div>;
};

export const RuleOneV4: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const t=f/fps;
  return <AbsoluteFill><Plain/><RuleBadge number={1}/>
    {t>=0.64 && t<2.55 && <div style={{position:'absolute',inset:0,overflow:'hidden'}}><Clip file="speaker_rule1.mp4" start={0}/><div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,rgba(0,0,0,.24),transparent 52%,rgba(0,0,0,.3))'}}/></div>}
    {t>=2.55 && <>
      <div style={{position:'absolute',left:260,top:250,fontFamily:theme.fonts.body,fontSize:31,fontWeight:800,letterSpacing:4,color:theme.colors.muted}}>MAKE A</div>
      <div style={{position:'absolute',left:260,top:300}}><Title style={{fontSize:85}}>CHARACTER SHEET</Title></div>
      <StepCard file="v4_hero.png" label="FRONT / SIDE / BACK" keyWord="HERO" x={85} y={400} at={wordStart(2,'every')-cuts.rule1}/>
      <StepCard file="v4_location.png" label="SAME PLACE, CLEAR REFERENCE" keyWord="LOCATION" x={325} y={685} at={wordStart(2,'every',1)-cuts.rule1}/>
      <StepCard file="v4_object.png" label="ONE RECOGNIZABLE PROP" keyWord="OBJECT" x={565} y={970} at={wordStart(2,'every',2)-cuts.rule1}/>
    </>}
  </AbsoluteFill>;
};

export const RuleTwoV4: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const t=f/fps;
  const transferAt=wordStart(3,'last')-cuts.rule2; const move=pos(f,fps,transferAt,0.38);
  const first = t>=0.15 && t<1.65;
  const frozen = t>=1.65;
  const second = t>=transferAt+0.38;
  return <AbsoluteFill><Plain/><RuleBadge number={2}/>
    <div style={{position:'absolute',left:305,top:290,width:710}}><Title style={{fontSize:64}}>START FROM THE<br/><span style={{color:green}}>LAST FRAME</span></Title></div>
    <div style={{position:'absolute',left:65,top:610,width:455,height:505}}><Panel style={{width:'100%',height:'100%'}}>{first && <Sequence from={toFrames(fps,0.15)}><Clip file="continuity_example.mp4"/></Sequence>}{frozen && <Img src={staticFile('assets/continuity_transfer.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/>}</Panel><div style={{fontFamily:theme.fonts.body,fontSize:28,fontWeight:800,color:light,marginTop:17}}>SHOT A · LAST FRAME</div></div>
    <div style={{position:'absolute',left:560,top:610,width:455,height:505}}><Panel style={{width:'100%',height:'100%'}}>{second ? <Sequence from={toFrames(fps,transferAt+0.38)}><Clip file="continuity_example.mp4" start={1.5}/></Sequence> : <div style={{height:'100%',display:'grid',placeItems:'center',fontFamily:theme.fonts.body,fontSize:27,color:theme.colors.muted}}>NEXT SHOT</div>}</Panel><div style={{fontFamily:theme.fonts.body,fontSize:28,fontWeight:800,color:light,marginTop:17}}>SHOT B · START FRAME</div></div>
    {t>=transferAt && t<transferAt+0.39 && <div style={{position:'absolute',left:65+move*495,top:610,width:455,height:505,border:`5px solid ${green}`,borderRadius:30,overflow:'hidden',zIndex:5,boxShadow:`0 0 45px ${green}44`,transform:`scale(${1-move*0.04})`}}><Img src={staticFile('assets/continuity_transfer.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>}
    <div style={{position:'absolute',left:76,top:1200,fontFamily:theme.fonts.body,fontSize:24,letterSpacing:2,color:theme.colors.muted}}>CONTINUITY EXAMPLE · SAME SOURCE CLIP</div>
  </AbsoluteFill>;
};

export const RuleThreeV4: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const t=f/fps;
  const selection=t>=2.23;
  const we=wordStart(5,'throw')-cuts.rule3;
  const forty=wordStart(5,'forty')-cuts.rule3;
  const of=wordStart(5,'of')-cuts.rule3;
  return <AbsoluteFill><Plain/><RuleBadge number={3}/>
    {!selection && <>
      <div style={{position:'absolute',left:305,top:298,width:700}}><Title style={{fontSize:62}}>NEVER TAKE<br/>THE <span style={{color:green}}>FIRST TAKE</span></Title></div>
      {t>=0.55 && <div style={{position:'absolute',left:80,top:625,width:920,height:585}}><Panel style={{width:'100%',height:'100%'}}><Img src={staticFile('assets/v4_reject_closeup.png')} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${1+0.035*pos(f,fps,0.55,1.68)})`}}/></Panel><div style={{position:'absolute',left:24,top:23,fontFamily:theme.fonts.body,fontSize:24,color:light,background:'#000b',padding:'8px 12px'}}>SOURCE FOOTAGE · REJECTED TAKE</div></div>}
    </>}
    {selection && <>
      <div style={{position:'absolute',left:84,top:300,width:912,height:465,overflow:'hidden',borderRadius:20,border:`2px solid ${light}44`}}><Img src={staticFile('assets/reject_thumbs.png')} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
      <At at={we} style={{position:'absolute',left:82,top:830}}><Title style={{fontSize:76}}>WE THROW AWAY</Title></At>
      <At at={forty} style={{position:'absolute',left:82,top:940}}><Title style={{fontSize:140,color:green}}>UP TO 40%</Title></At>
      <At at={of} style={{position:'absolute',left:82,top:1120,width:925}}><Title style={{fontSize:68}}>OF WHAT WE GENERATE</Title></At>
    </>}
  </AbsoluteFill>;
};

export const PayoffV4: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const t=f/fps;
  const n=wordStart(6,'thirty')-cuts.payoff;
  return <AbsoluteFill><Plain/>
    <div style={{position:'absolute',left:70,top:260,width:940,height:425}}><Panel style={{width:'100%',height:'100%'}}><Clip file="alien_film.mp4" start={15}/></Panel></div>
    <div style={{position:'absolute',left:70,top:725,width:940,height:425}}><Panel style={{width:'100%',height:'100%'}}><Clip file="water_film.mp4" start={3}/></Panel></div>
    {t>=n && <At at={n} style={{position:'absolute',left:120,top:1160,width:840,textAlign:'center',background:'#070A08d9',borderRadius:16,padding:'10px 0'}}><Title style={{fontSize:112,color:green}}>30M+ <span style={{fontSize:70,color:light}}>VIEWS</span></Title></At>}
  </AbsoluteFill>;
};

export const SchoolV4: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const t=f/fps;
  const lesson=t>=1.42;
  return <AbsoluteFill><Plain/>
    {!lesson && <><div style={{position:'absolute',inset:0}}><Clip file="speaker_lume.mp4"/></div><div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,#000b,transparent 55%,#0008)'}}/>
      <div style={{position:'absolute',left:82,top:270,width:930}}><Title style={{fontSize:83}}>WE ARE<br/><span style={{color:green}}>LUME</span> STUDIO</Title></div>
    </>}
    {lesson && <>
      <div style={{position:'absolute',left:80,top:245}}><Title style={{fontSize:82}}>SCHOOL BY <span style={{color:green}}>LUME</span></Title></div>
      <div style={{position:'absolute',left:73,top:465,width:934,height:680}}><Panel style={{width:'100%',height:'100%'}}><Sequence from={toFrames(fps,1.42)}><Clip file="classroom_source.mp4" start={5} objectFit="cover"/></Sequence></Panel></div>
      <div style={{position:'absolute',left:82,top:1190,fontFamily:theme.fonts.body,fontSize:27,fontWeight:800,letterSpacing:2,color:theme.colors.muted}}>REAL SCHOOL PAGE · SOURCE FOOTAGE</div>
    </>}
  </AbsoluteFill>;
};

export const CreatorsV4: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const t=f/fps;
  const fake=wordStart(8,'fake')-cuts.creators; const gurus=wordStart(8,'gurus')-cuts.creators;
  const z=1+0.12*pos(f,fps,fake,0.17)+0.14*pos(f,fps,gurus,0.17);
  return <AbsoluteFill style={{overflow:'hidden'}}><div style={{width:'100%',height:'100%',transform:`scale(${z})`,transformOrigin:'50% 43%'}}><Clip file="speaker_creators.mp4"/></div>
    <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,#0008,transparent 55%,#0009)'}}/>
    <div style={{position:'absolute',left:80,top:285,width:920}}><Title style={{fontSize:91}}>{t<fake?'REAL CREATORS':'NO '+(t>=fake?'FAKE ':'')+(t>=gurus?'GURUS':'')}</Title></div>
  </AbsoluteFill>;
};

export const CallToActionV4: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const t=f/fps;
  const link=wordStart(10,'The')-cuts.cta; const below=wordStart(10,'below')-cuts.cta;
  const shrink=pos(f,fps,link-0.08,0.25);
  return <AbsoluteFill><Plain/>
    <div style={{position:'absolute',left:75,top:280,width:930,textAlign:'center',fontFamily:theme.fonts.body,fontWeight:900,fontSize:42,letterSpacing:5,color:light}}>SCHOOL BY <span style={{color:green}}>LUME</span></div>
    <div style={{position:'absolute',left:78,top:485,width:924,textAlign:'center',transform:`translateY(${-shrink*110}px) scale(${1-shrink*0.28})`}}><Title style={{fontSize:270,color:green}}>$39</Title><Title style={{fontSize:86}}>/ MONTH</Title></div>
    {t>=link && <><At at={link} style={{position:'absolute',left:85,top:850,width:910,textAlign:'center'}}><Title style={{fontSize:92}}>THE LINK, IT’S</Title></At>
      <At at={below} style={{position:'absolute',left:85,top:965,width:910,textAlign:'center'}}><Title style={{fontSize:105,color:green}}>RIGHT BELOW</Title></At>
      <At at={below} style={{position:'absolute',left:460,top:1370}}><svg width="160" height="220" viewBox="0 0 160 220"><path d="M80 15v160M28 130l52 52 52-52" fill="none" stroke={green} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/></svg></At>
    </>}
    <At at={3.0} style={{position:'absolute',left:146,top:1230,width:788,textAlign:'center'}}><Title style={{fontSize:61}}>JOIN SCHOOL BY LUME</Title></At>
  </AbsoluteFill>;
};
