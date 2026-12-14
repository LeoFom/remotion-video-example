import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {captionWords, cuts} from '../timing';
import {theme, toFrames} from '../theme';

const layouts: number[][] = [
  [6, 5], [4, 3], [2, 4, 3, 3, 2], [2, 4, 5, 5], [2, 6], [4, 3, 4], [5, 5, 4], [4, 5, 5], [2, 5], [6], [6],
];

const groups = layouts.flatMap((sizes, phrase) => {
  const words=captionWords.filter(w=>w.phrase===phrase);
  let index=0;
  return sizes.map(size=>{
    const part=words.slice(index,index+size); index+=size;
    return part.length ? {phrase, index:index-size, start:part[0].start, end:part[part.length-1].end, text:part.map(w=>w.text).join(' ')} : null;
  }).filter((value): value is {phrase:number;index:number;start:number;end:number;text:string}=>value!==null);
});

export const ReadingCaptionsV4: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const time=frame/fps;
  if(time>=cuts.voiceEnd) return null;
  const current=groups.find(g=>time>=g.start && time<g.end);
  if(!current) return null;
  // Full motion text replaces only the exact spoken segments it covers.
  if((current.phrase===1 && current.index>=4)
    || (current.phrase===2 && current.index===0)
    || current.phrase===5
    || (current.phrase===7 && current.index===0)
    || current.phrase===10) return null;
  const p=Math.min(1,Math.max(0,(frame-toFrames(fps,current.start))/4));
  return <div style={{position:'absolute',left:81,top:1430,width:864,minHeight:180,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',pointerEvents:'none',zIndex:50,opacity:p}}>
    <span style={{fontFamily:theme.fonts.body,fontSize:58,fontWeight:850,lineHeight:1.14,color:theme.colors.ink,textShadow:'0 4px 15px #000,0 0 4px #000',maxWidth:'100%'}}>{current.text}</span>
  </div>;
};
