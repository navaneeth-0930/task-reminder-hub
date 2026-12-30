import {useEffect,useState} from 'react'
import {ListTodo,Bell,Users,Plus,ChevronDown,CalendarPlus,Pencil,Trash2,X,Smartphone} from 'lucide-react'
import {STATUS,SEED,nextAfter,notify,downloadIcs} from './lib'
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const TINT=['bg-rose-50 dark:bg-rose-950/40','bg-sky-50 dark:bg-sky-950/40','bg-amber-50 dark:bg-amber-950/30']
const PILL={'To do':'bg-slate-900/10 dark:bg-white/15','In progress':'bg-amber-300 text-amber-950','Done':'bg-emerald-600 text-white'}
const when=s=>new Date(s).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})

export default function App(){
 const [tasks,setTasks]=useState(()=>load('hub.tasks',SEED))
 const [tab,setTab]=useState('mine'),[filter,setFilter]=useState('All'),[open,setOpen]=useState(null),[edit,setEdit]=useState(null)
 const [perm,setPerm]=useState(()=>window.Android?(window.Android.enabled()?'granted':'default'):window.Notification?.permission??'unsupported')
 const [banner,setBanner]=useState(()=>!window.Android&&!load('hub.hide',false)&&!matchMedia('(display-mode: standalone)').matches)
 const [prompt,setPrompt]=useState(null)
 useEffect(()=>save('hub.tasks',tasks),[tasks])
 useEffect(()=>{const h=e=>{e.preventDefault();setPrompt(e)};addEventListener('beforeinstallprompt',h);return()=>removeEventListener('beforeinstallprompt',h)},[])
 useEffect(()=>{const list=tasks.filter(t=>t.remind&&t.status!=='Done').map(t=>({title:t.title,at:new Date(t.remind).getTime(),freq:t.freq})).filter(x=>!Number.isNaN(x.at));window.Android?.sync(JSON.stringify(list))},[tasks])
 useEffect(()=>{window.onPerm=()=>setPerm(window.Android?.enabled()?'granted':'denied');return()=>{delete window.onPerm}},[])
 // Fires due reminders while the app is running; missed ones fire on next open.
 useEffect(()=>{const tick=async()=>{const now=Date.now()
   for(const t of tasks){
    const due=t.next??(t.remind?new Date(t.remind).getTime():null)
    if(t.status==='Done'||!due||due>now)continue
    if(await notify(t.title,`${t.program}: ${t.due||'reminder'}`,t.id))
     setTasks(a=>a.map(x=>x.id===t.id?{...x,next:nextAfter(t.remind,t.freq)??Number.MAX_SAFE_INTEGER}:x))}}
  tick();const i=setInterval(tick,20000);document.addEventListener('visibilitychange',tick)
  return()=>{clearInterval(i);document.removeEventListener('visibilitychange',tick)}},[tasks,perm])
 const patch=(id,p)=>setTasks(a=>a.map(t=>t.id===id?{...t,...p}:t))
 const ics=t=>downloadIcs(t)||setEdit(t)
 const mine=tasks.filter(t=>t.mine),done=mine.filter(t=>t.status==='Done').length,pct=mine.length?done/mine.length*100:0
 const list=(tab==='mine'?mine:tasks.filter(t=>!t.mine)).filter(t=>filter==='All'||t.status===filter)

 const Card=t=>(<article key={t.id} className={`rounded-3xl p-4 ${TINT[t.tint%3]}`}>
  <div className="flex justify-between gap-2 text-xs"><span className="opacity-70">{t.program}, {t.co==='Solo'?'solo':'with '+(t.co||'no co-lead')}</span>
   <button onClick={()=>patch(t.id,{status:STATUS[(STATUS.indexOf(t.status)+1)%3]})} className={`shrink-0 rounded-full px-3 py-1.5 font-semibold active:scale-90 transition ${PILL[t.status]}`}>{t.status}</button></div>
  <button aria-expanded={open===t.id} onClick={()=>setOpen(open===t.id?null:t.id)} className="flex w-full justify-between items-center gap-2 text-left py-2">
   <h3 className="font-semibold text-lg leading-snug">{t.title}</h3><ChevronDown className={`shrink-0 transition ${open===t.id?'rotate-180':''}`}/></button>
  <p className="text-sm opacity-70">{t.due||'No deadline'} {t.priority==='High'&&<b className="text-rose-600 dark:text-rose-400">(high priority)</b>}</p>
  {(t.date||t.remind)&&<p className="text-xs mt-1 opacity-70">{t.date&&'Due '+when(t.date)} {t.remind&&`Reminder ${when(t.remind)}, ${t.freq.toLowerCase()}`}</p>}
  {open===t.id&&<ul className="mt-3 space-y-2">{t.items.map((it,i)=><li key={i}><label className="flex gap-3 items-center rounded-2xl bg-white/80 dark:bg-white/5 p-3 text-sm">
    <input type="checkbox" className="size-5 accent-[#5b54e8]" checked={it.done} onChange={()=>patch(t.id,{items:t.items.map((x,j)=>j===i?{...x,done:!x.done}:x)})}/>
    <span className={it.done?'line-through opacity-50':''}>{it.text}</span></label></li>)}</ul>}
  <div className="flex gap-2 mt-3 text-sm">
   <button onClick={()=>ics(t)} className="flex-1 flex gap-2 justify-center items-center rounded-xl bg-white dark:bg-white/10 py-2.5"><CalendarPlus size={16}/>Add to Phone Calendar (.ics)</button>
   <button aria-label="Edit task" onClick={()=>setEdit(t)} className="rounded-xl bg-white dark:bg-white/10 px-3"><Pencil size={16}/></button></div>
 </article>)

 return(<div className="mx-auto max-w-md min-h-dvh px-4 pb-32 pt-[calc(env(safe-area-inset-top)+1rem)]">
  <header className="card flex items-center justify-between">
   <div><h1 className="text-2xl font-bold">Hi Navaneeth</h1><p className="text-sm opacity-70">{done}/{mine.length} Completed</p></div>
   <div className="size-20 rounded-full grid place-items-center" style={{background:`conic-gradient(#5b54e8 ${pct}%,#f9a8d4 0 ${pct+8}%,#bae6fd 0)`}}>
    <div className="size-14 rounded-full bg-white dark:bg-[#1d1b2c] grid place-items-center font-bold">{Math.round(pct)}%</div></div>
  </header>
  {banner&&<div className="card mt-3 text-sm relative pr-10"><button aria-label="Dismiss" className="absolute right-3 top-3" onClick={()=>{setBanner(false);save('hub.hide',true)}}><X size={18}/></button>
   <p className="font-semibold flex gap-2"><Smartphone size={18}/>Install on Phone</p><p>Safari: tap Share, then Add to Home Screen.</p><p>Chrome: open the ⋮ menu, then Install app.</p>
   {prompt&&<button className="btn mt-2" onClick={()=>{prompt.prompt();setPrompt(null)}}>Install app</button>}</div>}
  {tab!=='remind'?<>
   <div className="flex gap-2 overflow-x-auto py-3">{['All',...STATUS].map(f=><button key={f} onClick={()=>setFilter(f)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ${filter===f?'bg-[#5b54e8] text-white':'bg-white dark:bg-white/10'}`}>{f}</button>)}</div>
   <h2 className="font-bold mb-2">{tab==='mine'?'My tasks':'Team tasks'}</h2>
   <div className="space-y-3">{list.map(Card)}{!list.length&&<p className="card text-sm">No tasks here. Tap + to add one, or choose another filter.</p>}</div>
  </>:<section className="space-y-3 mt-3">
   <div className="card space-y-2 text-sm"><h2 className="font-bold text-base">Notifications: {perm==='granted'?'on':perm==='denied'?'blocked in browser settings':perm==='unsupported'?'install the app first':'off'}</h2>
    <p>{window.Android?'Reminders arrive even when the app is closed.':'Phone notifications arrive only while the app is running. Add important tasks to your calendar too.'}</p>
    <button className="btn w-full" onClick={async()=>{if(window.Android){window.Android.ask();return}if(!window.Notification)return;const p=await Notification.requestPermission();setPerm(p);if(p==='granted')notify('Reminders are on','This is a test notification','test')}}>Allow and send a test</button></div>
   {tasks.map(t=><div key={t.id} className="card flex justify-between items-center gap-3"><div><p className="font-semibold text-sm">{t.title}</p><p className="text-xs opacity-70">{t.remind?`${when(t.remind)}, ${t.freq.toLowerCase()}`:'No reminder set'}</p></div>
    <button onClick={()=>setEdit(t)} className="text-sm font-semibold text-[#5b54e8] dark:text-indigo-300 shrink-0">{t.remind?'Change':'Set time'}</button></div>)}
  </section>}

  <button aria-label="Add task" onClick={()=>setEdit({id:String(Date.now()),title:'',program:'TinkerHerHack',co:'Solo',due:'',priority:'Medium',status:'To do',mine:tab!=='team',date:'',remind:'',freq:'Once',tint:tasks.length,items:[]})} className="btn fixed bottom-24 right-4 !rounded-full !p-4 shadow-lg"><Plus/></button>
  <nav className="fixed bottom-0 inset-x-0 bg-white dark:bg-[#1d1b2c] shadow-[0_-4px_20px_#0001] pb-[env(safe-area-inset-bottom)]"><div className="mx-auto max-w-md grid grid-cols-3">
   {[['mine','My Tasks',ListTodo],['remind','Reminders',Bell],['team','All Team',Users]].map(([k,l,I])=><button key={k} onClick={()=>setTab(k)} className={`py-3 grid justify-items-center text-xs gap-1 ${tab===k?'text-[#5b54e8] dark:text-indigo-300 font-bold':'opacity-60'}`}><I size={22}/>{l}</button>)}</div></nav>
  {edit&&<Editor task={edit} exists={tasks.some(t=>t.id===edit.id)} close={()=>setEdit(null)}
    onSave={n=>{setTasks(a=>a.some(t=>t.id===n.id)?a.map(t=>t.id===n.id?n:t):[...a,n]);setEdit(null)}}
    onDelete={()=>{setTasks(a=>a.filter(t=>t.id!==edit.id));setEdit(null)}}/>}
 </div>)
}

function Editor({task,exists,close,onSave,onDelete}){
 const [t,setT]=useState(task),[notes,setNotes]=useState(task.items.map(i=>i.text).join('\n')),[sure,setSure]=useState(false)
 const bind=k=>({className:'field',value:t[k],onChange:e=>setT({...t,[k]:e.target.value})})
 const L=(label,el)=><label className="block text-xs font-medium flex-1 min-w-0">{label}{el}</label>
 const sel=(k,o)=><select {...bind(k)}>{o.map(x=><option key={x}>{x}</option>)}</select>
 const submit=()=>{if(!t.title.trim())return
  const changed=t.remind!==task.remind||t.freq!==task.freq
  onSave({...t,next:changed?undefined:t.next,items:notes.split('\n').filter(s=>s.trim()).map(text=>({text,done:!!task.items.find(i=>i.text===text)?.done}))})}
 return(<div className="fixed inset-0 z-10 bg-black/50 flex items-end justify-center">
  <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-white dark:bg-[#1d1b2c] p-5 space-y-3">
   <div className="flex justify-between"><h2 className="font-bold text-lg">{exists?'Edit task':'New task'}</h2><button aria-label="Close" onClick={close}><X/></button></div>
   {L('Title',<input {...bind('title')}/>)}
   <div className="flex gap-2">{L('Program',<input {...bind('program')}/>)}{L('Co-Lead',<input {...bind('co')}/>)}</div>
   <div className="flex gap-2">{L('Deadline label',<input {...bind('due')}/>)}{L('Priority',sel('priority',['High','Medium','Low']))}</div>
   {L('Due date',<input type="datetime-local" {...bind('date')}/>)}
   {L('Reminder time',<input type="datetime-local" {...bind('remind')}/>)}
   <div className="flex gap-2">{L('Repeat',sel('freq',['Once','Daily','Weekly']))}{L('Status',sel('status',STATUS))}</div>
   {L('Checklist, one item per line',<textarea rows="4" className="field" value={notes} onChange={e=>setNotes(e.target.value)}/>)}
   <label className="flex gap-2 text-sm"><input type="checkbox" checked={t.mine} onChange={e=>setT({...t,mine:e.target.checked})}/>This is my task</label>
   <button className="btn w-full disabled:opacity-40" disabled={!t.title.trim()} onClick={submit}>{exists?'Save task':'Create task'}</button>
   {exists&&<button onClick={()=>sure?onDelete():setSure(true)} className="w-full flex gap-2 justify-center text-rose-600 text-sm py-2"><Trash2 size={16}/>{sure?'Tap again to delete':'Delete task'}</button>}
  </div></div>)
}
