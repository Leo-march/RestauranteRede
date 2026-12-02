'use client';
import { useEffect, useRef, useState } from 'react';
export function usePolling<T>(url:string, interval=5000) {
  const [data,setData]=useState<T|null>(null); const [error,setError]=useState(''); const refreshRef=useRef<()=>void>(()=>{});
  const refresh=async()=>{const controller=new AbortController();try{const r=await fetch(url,{cache:'no-store',signal:controller.signal});if(r.status===401){window.location.href='/login';return;}const json=await r.json();if(!r.ok)throw new Error(json.erro||'Erro');setData(json);setError('');}catch(e:any){if(e.name!=='AbortError')setError(e.message);}};
  refreshRef.current=refresh;
  useEffect(()=>{void refresh();const id=setInterval(()=>void refreshRef.current(),interval);return()=>clearInterval(id);},[url,interval]);
  return {data,error,refresh};
}
