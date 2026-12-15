import type {Props} from './main'
import {Visualizer} from './Visualizer'
import {Quiz} from './Quiz'
import {Sparkles,Waypoints,BrainCircuit} from 'lucide-react'
import {Review} from './Review'
export const features={'Analysis':Sparkles,Visualizer:Waypoints,'Quiz Lab':BrainCircuit}
export {Review}
export function Feature({page,ctx,select}:{page:string,ctx:Props,select:(id:string)=>void}){
const {r,rows}=ctx
if(page==='Visualizer')return <Visualizer initial={sessionStorage.topic}/>
if(page==='Quiz Lab')return <Quiz {...ctx}/>
return <section className="card">{!r?<p>Import a completed solution first.</p>:<><select aria-label="Choose submission" value={r.id} onChange={e=>select(e.target.value)}>{rows.map(v=><option key={v.id} value={v.id}>{v.title} · {new Date(v.date).toLocaleString()}</option>)}</select><Review {...ctx} r={r} key={r.id}/></>}</section>
}
export {Connections} from './Connections'









