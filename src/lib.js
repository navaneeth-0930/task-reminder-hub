export const STATUS=['To do','In progress','Done']
const mk=(id,title,co,due,priority,notes,tint)=>({id,title,program:'TinkerHerHack',co,due,priority,status:'To do',mine:true,date:'',remind:'',freq:'Once',tint,items:notes.map(text=>({text,done:false}))})
export const SEED=[
 mk('1','Mentor training: topics and speakers','Solo','Before the roadshow','High',['Guiding without writing the code','Supporting first-timers','Cutting project scope'],0),
 mk('2','Select mentors after training','Maria','Before pre-learning starts','Medium',['Attends the full training','Explains patiently','Free both hackathon days'],1),
 mk('3','Pre-learning: topics and speakers','Maria','Mid-January','Medium',['Git and GitHub','Web basics','AI tools','Turning a problem into a small project'],2)]
const STEP={Daily:1,Weekly:7}
export function nextAfter(iso,freq,now=Date.now()){
 if(!STEP[freq])return null
 const d=new Date(iso);while(d.getTime()<=now)d.setDate(d.getDate()+STEP[freq]);return d.getTime()}
export async function notify(title,body,tag){
 if(window.Android){if(tag==='test')window.Android.test();return false}
 if(!('Notification' in window)||Notification.permission!=='granted')return false
 const o={body,tag,icon:'./icon-192.png'}
 const r=await navigator.serviceWorker?.getRegistration()
 r?r.showNotification(title,o):new Notification(title,o);return true}
export function downloadIcs(t){
 const at=t.remind||t.date;if(!at)return false
 const ts=new Date(at).getTime();if(Number.isNaN(ts))return false
 if(window.Android){window.Android.addEvent(t.title,t.program+' | Co-lead: '+t.co,String(ts),t.freq);return true}
 const f=s=>s.replace(/[-:]/g,'').slice(0,13)+'00'
 const esc=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n')
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TaskHub//EN','BEGIN:VEVENT',`UID:${t.id}@taskhub`,
 `DTSTAMP:${f(new Date().toISOString())}Z`,`DTSTART:${f(at)}`,'DURATION:PT30M',`SUMMARY:${esc(t.title)}`,
 `DESCRIPTION:${esc(t.program+' | Co-lead: '+t.co+'\n'+t.items.map(i=>'- '+i.text).join('\n'))}`,
 t.freq!=='Once'&&`RRULE:FREQ=${t.freq.toUpperCase()}`,
 'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${esc(t.title)}`,'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].filter(Boolean)
 const url=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}))
 const a=document.createElement('a');a.href=url;a.download='task-reminder.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true}
