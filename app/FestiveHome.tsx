"use client";
import {useEffect} from 'react';
export default function FestiveHome(){
  useEffect(()=>{
    if(location.pathname!=='/' || location.hash || Date.now()>=Date.parse('2027-01-04T22:00:00Z'))return;
    const s=document.createElement('script');s.src='/seasonal/2027/greeting.js';s.async=true;
    const mount=()=>{if(!s.isConnected && location.pathname==='/' && !location.hash)document.body.appendChild(s)};
    mount();
    return ()=>{s.remove();window.dispatchEvent(new Event('brand-festive-dismiss'));};
  },[]);
  return null;
}
