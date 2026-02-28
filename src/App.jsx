import { useState, useEffect, useRef, useCallback } from "react";

const pad = n => String(n).padStart(2,'0');
const todayKey = () => new Date().toISOString().split('T')[0];
const dateKey = (o=0) => { const d=new Date(); d.setDate(d.getDate()+o); return d.toISOString().split('T')[0]; };
const ymdKey = (y,m,d) => `${y}-${pad(m+1)}-${pad(d)}`;
const fullDate = k => new Date(k+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const medDate = k => new Date(k+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
const weekKey = () => { const d=new Date(); d.setDate(d.getDate()-d.getDay()); return d.toISOString().split('T')[0]; };
const dayLabel = o => o===0?'Today':o===-1?'Yesterday':o===1?'Tomorrow':medDate(dateKey(o));
const greet = () => { const h=new Date().getHours(); return h<5?'Still up?':h<12?'Good morning':h<17?'Good afternoon':h<21?'Good evening':'Good night'; };
const isWD = k => { const d=new Date(k+'T12:00:00').getDay(); return d>0&&d<6; };
const isWE = k => !isWD(k);
const dow = k => new Date(k+'T12:00:00').getDay();

const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS_S=['Su','Mo','Tu','We','Th','Fr','Sa'];
const CONFETTI=['#38bdf8','#34d399','#a78bfa','#fb923c','#f472b6','#facc15'];
const POMO=25*60,BRK=5*60;
const RECUR=[{id:'daily',label:'Every day',sub:'Repeats daily'},{id:'weekdays',label:'Weekdays',sub:'Mon – Fri'},{id:'weekly',label:'Weekly',sub:'Same day weekly'},{id:'weekend',label:'Weekends',sub:'Sat & Sun'}];
const ENERGY=[{id:'low',emoji:'🌙',label:'Low energy',sub:'Easy wins first',col:'#a78bfa'},{id:'medium',emoji:'⚡',label:'Regular day',sub:'Balanced approach',col:'#38bdf8'},{id:'high',emoji:'🔥',label:'Full power',sub:'Hardest tasks first',col:'#34d399'}];
const TIME_CHIPS={0:['🌙 Wind down','📖 Read tonight','🗓️ Plan tomorrow'],5:['☀️ Morning routine','🧘 Meditate','💪 Workout'],9:['📧 Emails','🎯 Deep work','📞 Team sync'],12:['🍽️ Lunch','🚶 Walk','📝 Review notes'],15:['✉️ Follow-ups','📊 Weekly review','🎯 Focus block'],18:['🍳 Cook dinner','🛒 Groceries','📔 Journal'],21:['🌙 Wind down','📖 Read tonight','🗓️ Plan tomorrow']};
const getChips=h=>{const keys=Object.keys(TIME_CHIPS).map(Number).sort((a,b)=>a-b);for(let i=keys.length-1;i>=0;i--)if(h>=keys[i])return TIME_CHIPS[keys[i]];return TIME_CHIPS[5];};

function MonthGrid({year,month,allTasks,selectedKey,todayStr,onSelect}){
  const days=new Date(year,month+1,0).getDate(),first=new Date(year,month,1).getDay();
  const cells=[...Array(first).fill(null),...Array.from({length:days},(_,i)=>i+1)];
  while(cells.length%7!==0)cells.push(null);
  return(<div><div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:2,marginBottom:8}}>{DAYS_S.map(d=><div key={d} style={{textAlign:'center',fontSize:10,fontWeight:600,color:'var(--t3)',letterSpacing:'0.5px',fontFamily:'var(--fb)'}}>{d}</div>)}</div><div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4}}>{cells.map((day,i)=>{if(!day)return<div key={i}/>;const k=ymdKey(year,month,day),t=allTasks[k]||[],has=t.length>0,allDone=has&&t.every(x=>x.done),isSel=k===selectedKey,isT=k===todayStr,isPast=k<todayStr;return(<button key={i} onClick={()=>onSelect(k)} style={{all:'unset',cursor:'pointer',aspectRatio:'1',borderRadius:10,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:3,background:isSel?'var(--accent)':isT?'rgba(56,189,248,0.12)':'var(--card)',border:`1px solid ${isSel?'var(--accent)':isT?'rgba(56,189,248,0.4)':'var(--border)'}`,opacity:isPast&&!has?0.3:1,transition:'all 0.14s'}} onMouseOver={e=>{if(!isSel)e.currentTarget.style.background='var(--hover)';}} onMouseOut={e=>{if(!isSel)e.currentTarget.style.background=isT?'rgba(56,189,248,0.12)':'var(--card)';}}><span style={{fontSize:12,fontWeight:isSel||isT?700:400,fontFamily:'var(--fb)',color:isSel?'#000':isT?'var(--accent)':'var(--t2)',lineHeight:1}}>{day}</span>{has&&<div style={{width:4,height:4,borderRadius:99,background:isSel?'rgba(0,0,0,0.5)':allDone?'var(--green)':'var(--accent)'}}/>}</button>);})}</div></div>);
}

function MiniGrid({year,month,allTasks,selectedKey,todayStr,onSelect}){
  const days=new Date(year,month+1,0).getDate(),first=new Date(year,month,1).getDay();
  const cells=[...Array(first).fill(null),...Array.from({length:days},(_,i)=>i+1)];
  while(cells.length%7!==0)cells.push(null);
  return(<div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:1}}>{cells.map((day,i)=>{if(!day)return<div key={i}/>;const k=ymdKey(year,month,day),t=allTasks[k]||[],has=t.length>0,allDone=has&&t.every(x=>x.done),isSel=k===selectedKey,isT=k===todayStr;return(<div key={i} onClick={e=>{e.stopPropagation();onSelect(k);}} style={{aspectRatio:'1',borderRadius:3,display:'flex',alignItems:'center',justifyContent:'center',background:isSel?'var(--accent)':isT?'rgba(56,189,248,0.2)':'transparent',cursor:'pointer',position:'relative'}}><span style={{fontSize:6,fontWeight:isSel||isT?700:400,fontFamily:'var(--fb)',color:isSel?'#000':isT?'var(--accent)':'var(--t3)',lineHeight:1}}>{day}</span>{has&&<div style={{position:'absolute',bottom:1,left:'50%',transform:'translateX(-50%)',width:2,height:2,borderRadius:99,background:allDone?'var(--green)':'var(--accent)'}}/>}</div>);})}</div>);
}

export default function App(){
  const [data,setData]=useState({tasks:{},recurring:[],reviewed:{},reflections:{},streaks:{current:0,best:0}});
  const [loaded,setLoaded]=useState(false);
  const [selKey,setSelKey]=useState(todayKey());
  const [view,setView]=useState('home');
  const [clock,setClock]=useState(new Date());
  const [showAdd,setShowAdd]=useState(false);
  const [focusTask,setFocusTask]=useState(null);
  const [confetti,setConfetti]=useState([]);
  const [celebrating,setCelebrating]=useState(false);
  const [showReview,setShowReview]=useState(false);
  const [reviewSeen,setReviewSeen]=useState(false);
  const [input,setInput]=useState('');
  const inputRef=useRef(null);
  const prevDone=useRef(false);

  const dk=selKey,allTasks=data.tasks[dk]||[],done=allTasks.filter(t=>t.done),undone=allTasks.filter(t=>!t.done);
  const pct=allTasks.length===0?0:Math.round(done.length/allTasks.length*100);
  const isToday=dk===todayKey(),isFuture=dk>todayKey();

  useEffect(()=>{async function load(){try{const r=await window.storage.get('df7');if(r)setData(JSON.parse(r.value));}catch(_){}setLoaded(true);}load();},[]);
  useEffect(()=>{if(!loaded)return;window.storage.set('df7',JSON.stringify(data)).catch(()=>{});},[data,loaded]);
  useEffect(()=>{const id=setInterval(()=>setClock(new Date()),1000);return()=>clearInterval(id);},[]);

  useEffect(()=>{
    if(!loaded||!data.recurring?.length)return;
    const existing=data.tasks[dk]||[],seeded=new Set(existing.filter(t=>t.fromRecurring).map(t=>t.fromRecurring)),toAdd=[];
    for(const tmpl of data.recurring){
      if(seeded.has(tmpl.id))continue;
      const ok=tmpl.freq==='daily'||(tmpl.freq==='weekdays'&&isWD(dk))||(tmpl.freq==='weekend'&&isWE(dk))||(tmpl.freq==='weekly'&&dow(dk)===tmpl.dow);
      if(ok)toAdd.push({id:Date.now().toString()+Math.random(),title:tmpl.title,done:false,addedAt:Date.now(),fromRecurring:tmpl.id});
    }
    if(toAdd.length)setData(p=>({...p,tasks:{...p.tasks,[dk]:[...(p.tasks[dk]||[]),...toAdd]}}));
  },[loaded,dk,data.recurring]);

  useEffect(()=>{
    if(!loaded)return;
    let cur=0,best=0;const today=todayKey();
    for(let i=0;i<365;i++){const k=dateKey(-i);if(k>today)continue;const t=data.tasks[k]||[];if(t.length>0&&t.every(x=>x.done)){cur++;best=Math.max(best,cur);}else if(k!==today)break;}
    setData(p=>({...p,streaks:{current:cur,best:Math.max(cur,p.streaks?.best||0)}}));
  },[data.tasks,loaded]);

  useEffect(()=>{
    if(!loaded||reviewSeen)return;
    const h=clock.getHours(),today=todayKey();
    if(h>=19&&isToday&&undone.length>0&&!data.reviewed?.[today]){setShowReview(true);setReviewSeen(true);}
  },[clock,loaded,reviewSeen]);

  useEffect(()=>{
    if(allTasks.length===0)return;
    const all=allTasks.every(t=>t.done);
    if(all&&!prevDone.current){prevDone.current=true;setCelebrating(true);setConfetti(Array.from({length:40},(_,i)=>({id:i,x:Math.random()*100,color:CONFETTI[i%6],size:5+Math.random()*9,delay:Math.random()*0.7,dur:2+Math.random()})));setTimeout(()=>{setCelebrating(false);setConfetti([]);},4000);}
    if(!all)prevDone.current=false;
  },[allTasks]);

  function addTask(raw,recurFreq=null){
    const title=(raw||input).trim();if(!title)return;
    const task={id:Date.now().toString(),title,done:false,addedAt:Date.now()};
    if(recurFreq){const tmpl={id:'r'+Date.now(),title,freq:recurFreq,dow:dow(dk),createdAt:Date.now()};setData(p=>({...p,recurring:[...p.recurring,tmpl],tasks:{...p.tasks,[dk]:[...(p.tasks[dk]||[]),{...task,fromRecurring:tmpl.id}]}}));}
    else setData(p=>({...p,tasks:{...p.tasks,[dk]:[...(p.tasks[dk]||[]),task]}}));
    setInput('');inputRef.current?.focus();
  }
  function toggle(id){setData(p=>({...p,tasks:{...p.tasks,[dk]:(p.tasks[dk]||[]).map(t=>t.id===id?{...t,done:!t.done}:t)}}));}
  function remove(id){const task=allTasks.find(t=>t.id===id);setData(p=>({...p,tasks:{...p.tasks,[dk]:(p.tasks[dk]||[]).filter(t=>t.id!==id)},recurring:task?.fromRecurring?p.recurring.filter(r=>r.id!==task.fromRecurring):p.recurring}));}
  function moveToTomorrow(id){const task=allTasks.find(t=>t.id===id);if(!task)return;const tmk=dateKey(1);setData(p=>({...p,tasks:{...p.tasks,[dk]:(p.tasks[dk]||[]).filter(t=>t.id!==id),[tmk]:[...(p.tasks[tmk]||[]),{...task,id:Date.now().toString(),done:false}]}}));}
  function moveAllTomorrow(){const tmk=dateKey(1);setData(p=>({...p,tasks:{...p.tasks,[dk]:(p.tasks[dk]||[]).filter(t=>t.done),[tmk]:[...(p.tasks[tmk]||[]),...undone.map(t=>({...t,id:Date.now().toString()+Math.random(),done:false}))]},reviewed:{...p.reviewed,[todayKey()]:true}}));setShowReview(false);}
  function dismissReview(){setData(p=>({...p,reviewed:{...p.reviewed,[todayKey()]:true}}));setShowReview(false);}
  function applyAIOrder(ordered){setData(p=>({...p,tasks:{...p.tasks,[dk]:ordered}}));}

  const H=clock.getHours(),M=clock.getMinutes(),h12=H%12===0?12:H%12,ampm=H>=12?'PM':'AM';

  if(view==='brain')return <BrainView onAdd={ts=>ts.forEach(t=>addTask(t))} onBack={()=>setView('home')}/>;
  if(view==='plan')return <PlanView tasks={allTasks} dk={dk} onApply={applyAIOrder} onBack={()=>setView('home')}/>;
  if(view==='focus')return <FocusView task={focusTask} undone={undone} onToggle={toggle} onSelect={t=>setFocusTask(t)} onBack={()=>setView('home')}/>;
  if(view==='calendar')return <CalendarView allTasks={data.tasks} selectedKey={selKey} onSelect={k=>{setSelKey(k);setView('home');}} onBack={()=>setView('home')}/>;
  if(view==='week')return <WeekView data={data} onBack={()=>setView('home')} onReflect={()=>setView('reflect')} onDay={k=>{setSelKey(k);setView('home');}}/>;
  if(view==='reflect')return <ReflectView data={data} onBack={()=>setView('week')} onSave={(wk,txt)=>setData(p=>({...p,reflections:{...p.reflections,[wk]:{text:txt,at:Date.now()}}}))} />;

  return(<>
    <Styles/>
    {confetti.map(c=><div key={c.id} style={{position:'fixed',top:0,left:`${c.x}%`,width:c.size,height:c.size,borderRadius:2,background:c.color,zIndex:9999,pointerEvents:'none',animation:`cfall ${c.dur}s ${c.delay}s ease-in forwards`}}/>)}
    {showReview&&<ReviewModal undone={undone} onOne={moveToTomorrow} onAll={moveAllTomorrow} onDismiss={dismissReview}/>}
    {showAdd&&<AddDrawer onAdd={(t,r)=>{addTask(t,r);setShowAdd(false);}} onClose={()=>setShowAdd(false)}/>}
    <div style={{position:'fixed',top:-100,right:-80,width:400,height:400,borderRadius:'50%',background:'radial-gradient(circle,rgba(56,189,248,0.06) 0%,transparent 70%)',pointerEvents:'none',zIndex:0}}/>
    <div style={{position:'fixed',bottom:60,left:-120,width:350,height:350,borderRadius:'50%',background:'radial-gradient(circle,rgba(52,211,153,0.04) 0%,transparent 70%)',pointerEvents:'none',zIndex:0}}/>

    <div style={{maxWidth:480,margin:'0 auto',padding:'0 0 90px',minHeight:'100vh',position:'relative',zIndex:1}}>

      {/* HERO */}
      <div style={{padding:'44px 24px 24px',background:'linear-gradient(180deg,rgba(56,189,248,0.04) 0%,transparent 100%)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:28}}>
          <div>
            <div style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',fontWeight:500}}>{greet()}</div>
            <div style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t2)',marginTop:2}}>{fullDate(dk)}</div>
          </div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            {(data.streaks?.current||0)>0&&<div style={{display:'flex',alignItems:'center',gap:5,background:'rgba(251,146,60,0.1)',border:'1px solid rgba(251,146,60,0.2)',borderRadius:99,padding:'5px 11px'}}><span style={{fontSize:12}}>🔥</span><span style={{fontFamily:'var(--fb)',fontSize:11,fontWeight:700,color:'#fb923c'}}>{data.streaks.current}d</span></div>}
            <button onClick={()=>setView('calendar')} style={{all:'unset',cursor:'pointer',width:36,height:36,borderRadius:10,background:'var(--card)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,transition:'all 0.15s'}} onMouseOver={e=>e.currentTarget.style.borderColor='var(--accent)'} onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}>📅</button>
          </div>
        </div>

        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
          <div>
            <div style={{display:'flex',alignItems:'baseline',gap:6}}>
              <span style={{fontFamily:'var(--fd)',fontSize:60,fontWeight:700,letterSpacing:'-3px',lineHeight:1,background:'linear-gradient(135deg,#e8f4ff 0%,#a0c4e8 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
                {pad(h12)}<span style={{opacity:0.4,animation:'blink 1s step-end infinite'}}>:</span>{pad(M)}
              </span>
              <span style={{fontFamily:'var(--fb)',fontSize:13,fontWeight:700,color:'var(--accent)',paddingBottom:3}}>{ampm}</span>
            </div>
            <div style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)',marginTop:4}}>
              {allTasks.length===0?'Nothing planned yet':pct===100?'All done — incredible 🎉':`${undone.length} task${undone.length!==1?'s':''} remaining`}
            </div>
          </div>
          {allTasks.length>0&&<svg width={76} height={76} viewBox="0 0 76 76">
            <circle cx={38} cy={38} r={30} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={5}/>
            <circle cx={38} cy={38} r={30} fill="none" stroke="url(#rg)" strokeWidth={5} strokeDasharray={`${(pct/100)*188.5} 188.5`} strokeLinecap="round" transform="rotate(-90 38 38)" style={{transition:'stroke-dasharray 0.6s cubic-bezier(0.4,0,0.2,1)',filter:'drop-shadow(0 0 8px rgba(56,189,248,0.5))'}}/>
            <defs><linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#38bdf8"/><stop offset="100%" stopColor="#34d399"/></linearGradient></defs>
            <text x={38} y={35} textAnchor="middle" dominantBaseline="middle" fontFamily="'Outfit',sans-serif" fontSize={15} fontWeight={700} fill="#e8f4ff">{pct}%</text>
            <text x={38} y={50} textAnchor="middle" dominantBaseline="middle" fontFamily="'Manrope',sans-serif" fontSize={9} fill="rgba(160,196,232,0.5)">{done.length}/{allTasks.length}</text>
          </svg>}
        </div>

        <div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:2,scrollbarWidth:'none'}}>
          {[-1,0,1,2].map(o=>{const k=dateKey(o),cnt=(data.tasks[k]||[]).length,active=selKey===k;return(
            <button key={o} onClick={()=>setSelKey(k)} style={{all:'unset',cursor:'pointer',padding:'7px 15px',borderRadius:99,border:`1px solid ${active?'var(--accent)':'var(--border)'}`,background:active?'rgba(56,189,248,0.1)':'transparent',fontFamily:'var(--fb)',fontSize:13,fontWeight:active?600:400,color:active?'var(--accent)':'var(--t3)',whiteSpace:'nowrap',transition:'all 0.15s',flexShrink:0,position:'relative'}}>
              {dayLabel(o)}{cnt>0&&!active&&<span style={{position:'absolute',top:6,right:6,width:4,height:4,borderRadius:99,background:'var(--accent)',opacity:0.5}}/>}
            </button>
          );})}
        </div>
      </div>

      {/* INPUT */}
      <div style={{padding:'0 24px 18px'}}>
        <div style={{display:'flex',gap:8,alignItems:'center',background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,padding:'4px 4px 4px 18px',transition:'border-color 0.2s,box-shadow 0.2s'}}
          onFocusCapture={e=>{e.currentTarget.style.borderColor='rgba(56,189,248,0.4)';e.currentTarget.style.boxShadow='0 0 0 3px rgba(56,189,248,0.08)';}}
          onBlurCapture={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.boxShadow='none';}}>
          <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTask()}
            placeholder={isFuture?`Plan for ${medDate(dk)}…`:'Add a task — hit Enter'}
            style={{flex:1,fontFamily:'var(--fb)',fontSize:15,color:'var(--t)',background:'transparent',lineHeight:1,outline:'none',border:'none'}}/>
          <button onClick={()=>setShowAdd(true)} style={{all:'unset',cursor:'pointer',padding:'8px 11px',border:'1px solid var(--border)',borderRadius:10,fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',transition:'all 0.15s',flexShrink:0}} onMouseOver={e=>e.currentTarget.style.borderColor='var(--accent)'} onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}>↻</button>
          <button onClick={()=>addTask()} style={{all:'unset',cursor:'pointer',width:42,height:42,borderRadius:12,background:'linear-gradient(135deg,#38bdf8,#34d399)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,fontWeight:300,color:'#000',flexShrink:0,boxShadow:'0 4px 14px rgba(56,189,248,0.3)',transition:'all 0.15s'}} onMouseOver={e=>e.currentTarget.style.transform='scale(1.06)'} onMouseOut={e=>e.currentTarget.style.transform='none'}>+</button>
        </div>
      </div>

      {/* CHIPS */}
      {isToday&&<SmartChips hour={H} tasks={allTasks} onAdd={addTask}/>}

      {/* EMPTY */}
      {allTasks.length===0&&<div style={{padding:'0 24px'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:24}}>
          {[{icon:'🧠',title:'Brain Dump',sub:'Chaos → clear tasks',accent:'#a78bfa',id:'brain'},{icon:'⚡',title:'Plan My Day',sub:'AI sorts your day',accent:'#38bdf8',id:'plan'}].map(f=>(
            <button key={f.id} onClick={()=>setView(f.id)} style={{all:'unset',cursor:'pointer',background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,padding:'18px 16px',transition:'all 0.18s',display:'block'}}
              onMouseOver={e=>{e.currentTarget.style.borderColor=f.accent;e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow=`0 8px 24px rgba(0,0,0,0.3)`;}}
              onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='none';}}>
              <div style={{fontSize:24,marginBottom:8}}>{f.icon}</div>
              <div style={{fontFamily:'var(--fb)',fontSize:14,fontWeight:600,color:'var(--t)',marginBottom:3}}>{f.title}</div>
              <div style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',lineHeight:1.4}}>{f.sub}</div>
            </button>
          ))}
        </div>
        <div style={{textAlign:'center',padding:'24px 0',borderTop:'1px solid var(--border)'}}>
          <div style={{fontSize:28,marginBottom:10,opacity:0.2}}>{isFuture?'🗓️':'✦'}</div>
          <p style={{fontFamily:'var(--fd)',fontSize:17,fontWeight:500,color:'var(--t2)',marginBottom:4}}>{isFuture?'Nothing planned yet':'Your day is clear'}</p>
          <p style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)'}}>{isFuture?`Tap above to plan ${medDate(dk)}`:'Type above or use Brain Dump'}</p>
        </div>
      </div>}

      {celebrating&&<div style={{margin:'0 24px 16px',padding:'16px 20px',background:'rgba(52,211,153,0.07)',border:'1px solid rgba(52,211,153,0.2)',borderRadius:14,textAlign:'center'}}>
        <p style={{fontFamily:'var(--fd)',fontSize:17,fontWeight:600,background:'linear-gradient(135deg,#34d399,#38bdf8)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>All done — you crushed it 🎉</p>
      </div>}

      {/* UNDONE */}
      {undone.length>0&&<div style={{padding:'0 24px',marginBottom:22}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <span style={{fontFamily:'var(--fb)',fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t3)'}}>To do</span>
            <span style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:99,padding:'2px 8px',fontFamily:'var(--fb)',fontSize:11,color:'var(--t3)'}}>{undone.length}</span>
          </div>
          {isToday&&<button style={{all:'unset',cursor:'pointer',fontFamily:'var(--fb)',fontSize:11,fontWeight:600,color:'var(--accent)',opacity:0.75,transition:'opacity 0.15s'}} onClick={()=>setView('plan')} onMouseOver={e=>e.currentTarget.style.opacity='1'} onMouseOut={e=>e.currentTarget.style.opacity='0.75'}>⚡ AI prioritize</button>}
        </div>
        {undone.map((t,i)=><TaskCard key={t.id} task={t} idx={i} onToggle={toggle} onDelete={remove} onFocus={()=>{setFocusTask(t);setView('focus');}}/>)}
      </div>}

      {/* DONE */}
      {done.length>0&&<div style={{padding:'0 24px'}}>
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
          <span style={{fontFamily:'var(--fb)',fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t3)'}}>Completed</span>
          <span style={{background:'rgba(52,211,153,0.08)',border:'1px solid rgba(52,211,153,0.15)',borderRadius:99,padding:'2px 8px',fontFamily:'var(--fb)',fontSize:11,color:'var(--green)'}}>{done.length}</span>
        </div>
        {done.map((t,i)=><TaskCard key={t.id} task={t} idx={i} isDone onToggle={toggle} onDelete={remove}/>)}
      </div>}
    </div>
    <BottomNav view={view} onNav={v=>{if(v==='focus')setFocusTask(undone[0]||null);setView(v);}} pending={undone.length>0&&!data.reviewed?.[todayKey()]&&H>=19}/>
  </>);
}

function TaskCard({task,idx,onToggle,onDelete,onFocus,isDone}){
  const [pop,setPop]=useState(false);
  function handle(){setPop(true);setTimeout(()=>setPop(false),350);onToggle(task.id);}
  return(<div style={{display:'flex',alignItems:'center',gap:12,padding:'14px 16px',background:isDone?'rgba(255,255,255,0.015)':'var(--card)',border:'1px solid var(--border)',borderLeft:isDone?'1px solid var(--border)':`3px solid ${pop?'var(--green)':'rgba(56,189,248,0.3)'}`,borderRadius:14,marginBottom:8,animation:'slideIn 0.26s ease both',animationDelay:`${idx*0.04}s`,transition:'all 0.15s'}}
    onMouseOver={e=>{if(!isDone)e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,0.25)';e.currentTarget.style.borderColor=isDone?'rgba(255,255,255,0.07)':'rgba(56,189,248,0.25)';}}
    onMouseOut={e=>{e.currentTarget.style.boxShadow='none';e.currentTarget.style.borderColor=isDone?'var(--border)':'var(--border)';}}>
    <button onClick={handle} style={{all:'unset',cursor:'pointer',width:22,height:22,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,transition:'all 0.2s',background:isDone?'var(--green)':'transparent',border:`1.5px solid ${isDone?'var(--green)':'rgba(255,255,255,0.12)'}`,color:isDone?'#000':'transparent',transform:pop?'scale(1.3)':'scale(1)',boxShadow:isDone?'0 0 10px rgba(52,211,153,0.35)':undefined}}
      onMouseOver={e=>{if(!isDone){e.currentTarget.style.borderColor='var(--accent)';e.currentTarget.style.background='rgba(56,189,248,0.1)';}}}
      onMouseOut={e=>{if(!isDone){e.currentTarget.style.borderColor='rgba(255,255,255,0.12)';e.currentTarget.style.background='transparent';}}}>
      {isDone?'✓':''}
    </button>
    <span style={{flex:1,fontFamily:'var(--fb)',fontSize:14.5,color:isDone?'var(--t3)':'var(--t)',textDecoration:isDone?'line-through':'none',lineHeight:1.4,opacity:isDone?0.45:1}}>
      {task.title}{task.fromRecurring&&<span style={{marginLeft:6,fontSize:10,color:'var(--t3)',opacity:0.5}}>↻</span>}
    </span>
    <div className="ta">
      {!isDone&&onFocus&&<button onClick={onFocus} style={{all:'unset',cursor:'pointer',width:28,height:28,borderRadius:8,background:'rgba(56,189,248,0.07)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,color:'var(--accent)',transition:'background 0.15s'}} onMouseOver={e=>e.currentTarget.style.background='rgba(56,189,248,0.16)'} onMouseOut={e=>e.currentTarget.style.background='rgba(56,189,248,0.07)'}>⊙</button>}
      <button onClick={()=>onDelete(task.id)} style={{all:'unset',cursor:'pointer',width:28,height:28,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,color:'var(--t3)',transition:'all 0.15s'}} onMouseOver={e=>{e.currentTarget.style.background='rgba(248,113,113,0.1)';e.currentTarget.style.color='#f87171';}} onMouseOut={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--t3)';}}>×</button>
    </div>
  </div>);
}

function SmartChips({hour,tasks,onAdd}){
  const chips=getChips(hour),ex=tasks.map(t=>t.title.toLowerCase()),f=chips.filter(c=>!ex.includes(c.replace(/^[\S]+ /,'').toLowerCase()));
  if(!f.length)return null;
  return(<div style={{display:'flex',gap:8,overflowX:'auto',padding:'0 24px 18px',scrollbarWidth:'none'}}>{f.map(c=><button key={c} onClick={()=>onAdd(c)} style={{all:'unset',cursor:'pointer',padding:'8px 14px',borderRadius:99,border:'1px solid var(--border)',background:'var(--card)',fontFamily:'var(--fb)',fontSize:12.5,color:'var(--t3)',whiteSpace:'nowrap',transition:'all 0.15s',flexShrink:0}} onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(56,189,248,0.35)';e.currentTarget.style.color='var(--t)';e.currentTarget.style.transform='translateY(-1px)';}} onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--t3)';e.currentTarget.style.transform='none';}}>{c}</button>)}</div>);
}

function AddDrawer({onAdd,onClose}){
  const [title,setTitle]=useState(''),[recur,setRecur]=useState(null),[show,setShow]=useState(false);
  return(<div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',backdropFilter:'blur(8px)',display:'flex',alignItems:'flex-end',zIndex:300}} onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div style={{background:'#0a1020',borderRadius:'24px 24px 0 0',width:'100%',maxWidth:480,margin:'0 auto',padding:'28px 24px 48px',border:'1px solid rgba(255,255,255,0.07)',borderBottom:'none'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:22}}>
        <span style={{fontFamily:'var(--fd)',fontSize:18,fontWeight:600,color:'var(--t)'}}>Add Task</span>
        <button style={{all:'unset',cursor:'pointer',width:30,height:30,borderRadius:8,background:'var(--card)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--t3)',fontSize:14}} onClick={onClose}>✕</button>
      </div>
      <input value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==='Enter'&&title.trim()&&onAdd(title.trim(),recur)} autoFocus placeholder="Task name…"
        style={{all:'unset',width:'100%',fontFamily:'var(--fb)',fontSize:15,color:'var(--t)',background:'var(--card)',border:'1.5px solid var(--border)',borderRadius:13,padding:'13px 16px',boxSizing:'border-box',marginBottom:14,transition:'border-color 0.2s'}}
        onFocus={e=>e.target.style.borderColor='var(--accent)'} onBlur={e=>e.target.style.borderColor='var(--border)'}/>
      <button style={{all:'unset',cursor:'pointer',fontFamily:'var(--fb)',fontSize:13,color:show?'var(--accent)':'var(--t3)',display:'flex',alignItems:'center',gap:6,marginBottom:show?14:0,transition:'color 0.15s'}} onClick={()=>setShow(s=>!s)}>↻ {show?'Hide repeat':'Repeat this task?'}</button>
      {show&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>{RECUR.map(r=><button key={r.id} onClick={()=>setRecur(recur===r.id?null:r.id)} style={{all:'unset',cursor:'pointer',padding:'12px 14px',borderRadius:12,border:`1.5px solid ${recur===r.id?'var(--accent)':'var(--border)'}`,background:recur===r.id?'rgba(56,189,248,0.07)':'var(--card)',transition:'all 0.15s'}}><div style={{fontFamily:'var(--fb)',fontSize:13,fontWeight:600,color:recur===r.id?'var(--accent)':'var(--t)'}}>{r.label}</div><div style={{fontFamily:'var(--fb)',fontSize:11,color:'var(--t3)',marginTop:2}}>{r.sub}</div></button>)}</div>}
      <button onClick={()=>title.trim()&&onAdd(title.trim(),recur)} style={{all:'unset',cursor:'pointer',width:'100%',textAlign:'center',padding:'14px',background:'linear-gradient(135deg,#38bdf8,#34d399)',color:'#000',borderRadius:13,fontFamily:'var(--fb)',fontSize:15,fontWeight:700,boxSizing:'border-box',opacity:title.trim()?1:0.4,transition:'opacity 0.15s',boxShadow:'0 4px 20px rgba(56,189,248,0.2)'}}>{recur?`Add — ${RECUR.find(r=>r.id===recur)?.label}`:'Add Task'}</button>
    </div>
  </div>);
}

function ReviewModal({undone,onOne,onAll,onDismiss}){
  return(<div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.8)',backdropFilter:'blur(10px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:400,padding:'20px'}}>
    <div style={{background:'#0a1020',borderRadius:22,width:'100%',maxWidth:440,padding:'28px 24px',border:'1px solid rgba(255,255,255,0.07)',animation:'slideUp 0.25s ease',boxShadow:'0 24px 60px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily:'var(--fd)',fontSize:22,fontWeight:600,color:'var(--t)',marginBottom:4}}>End of Day 🌙</div>
      <p style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)',marginBottom:20,lineHeight:1.6}}>{undone.length} unfinished task{undone.length!==1?'s':''}. Move them to tomorrow?</p>
      <div style={{display:'flex',flexDirection:'column',gap:7,marginBottom:22}}>
        {undone.map(t=><div key={t.id} style={{display:'flex',alignItems:'center',padding:'12px 15px',background:'var(--card)',borderRadius:12,border:'1px solid var(--border)',gap:10}}>
          <span style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t)',flex:1}}>{t.title}</span>
          <button onClick={()=>onOne(t.id)} style={{all:'unset',cursor:'pointer',fontFamily:'var(--fb)',fontSize:11,fontWeight:700,color:'var(--accent)',background:'rgba(56,189,248,0.1)',borderRadius:7,padding:'4px 10px',flexShrink:0}}>→ Tomorrow</button>
        </div>)}
      </div>
      <div style={{display:'flex',gap:10}}>
        <button onClick={onAll} style={{all:'unset',cursor:'pointer',flex:1,textAlign:'center',padding:'13px',background:'linear-gradient(135deg,#38bdf8,#34d399)',color:'#000',borderRadius:12,fontFamily:'var(--fb)',fontSize:14,fontWeight:700}}>Move All →</button>
        <button onClick={onDismiss} style={{all:'unset',cursor:'pointer',flex:1,textAlign:'center',padding:'13px',background:'var(--card)',color:'var(--t3)',borderRadius:12,fontFamily:'var(--fb)',fontSize:14,border:'1px solid var(--border)'}}>I'll handle it</button>
      </div>
    </div>
  </div>);
}

function PlanView({tasks,dk,onApply,onBack}){
  const [energy,setEnergy]=useState(null),[loading,setLoading]=useState(false),[plan,setPlan]=useState(null),[error,setError]=useState('');
  const undone=tasks.filter(t=>!t.done);
  async function generate(){if(!energy||!undone.length)return;setLoading(true);setError('');try{const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1000,system:'Calm productivity coach. Order tasks by energy. High=hardest first. Low=easiest first. Return ONLY JSON: {"message":"warm sentence max 15 words","order":["id1","id2",...]}. No markdown.',messages:[{role:'user',content:`Energy: ${energy}\nTasks:\n${undone.map(t=>`${t.id}: ${t.title}`).join('\n')}`}]})});const d=await res.json();const parsed=JSON.parse(d.content?.[0]?.text.replace(/```json|```/g,'').trim()||'{}');const ordered=parsed.order.map(id=>undone.find(t=>t.id===id)).filter(Boolean);setPlan({message:parsed.message,ordered:[...ordered,...undone.filter(t=>!parsed.order.includes(t.id)),...tasks.filter(t=>t.done)]});}catch(e){setError('Could not reach AI.');}setLoading(false);}
  return(<><Styles/><div style={{maxWidth:480,margin:'0 auto',padding:'44px 24px 80px',minHeight:'100vh'}}>
    <button className="back" onClick={onBack} style={{marginBottom:32}}>← Back</button>
    {!plan?(<>
      <div style={{fontFamily:'var(--fd)',fontSize:26,fontWeight:700,color:'var(--t)',marginBottom:6}}>Plan My Day</div>
      <p style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)',marginBottom:26,lineHeight:1.7}}>How's your energy? I'll arrange your tasks so the day flows naturally.</p>
      {undone.length===0?<p style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)'}}>No tasks yet. <button className="back" onClick={onBack}>Add some →</button></p>:(<>
        <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:26}}>
          {ENERGY.map(e=><button key={e.id} onClick={()=>setEnergy(e.id)} style={{all:'unset',cursor:'pointer',padding:'17px 20px',borderRadius:14,border:`1.5px solid ${energy===e.id?e.col:'var(--border)'}`,background:energy===e.id?`${e.col}14`:'var(--card)',display:'flex',alignItems:'center',gap:14,transition:'all 0.18s',boxShadow:energy===e.id?`0 0 20px ${e.col}20`:undefined}}>
            <span style={{fontSize:26}}>{e.emoji}</span>
            <div style={{flex:1}}><div style={{fontFamily:'var(--fb)',fontSize:14,fontWeight:600,color:energy===e.id?e.col:'var(--t)'}}>{e.label}</div><div style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',marginTop:1}}>{e.sub}</div></div>
            {energy===e.id&&<span style={{color:e.col,filter:`drop-shadow(0 0 6px ${e.col})`}}>✓</span>}
          </button>)}
        </div>
        <div style={{marginBottom:20}}><div style={{fontFamily:'var(--fb)',fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t3)',marginBottom:10}}>Your tasks</div>{undone.map(t=><div key={t.id} style={{padding:'10px 14px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:10,marginBottom:6,fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)'}}>{t.title}</div>)}</div>
        {error&&<p style={{fontFamily:'var(--fb)',fontSize:13,color:'#f87171',marginBottom:12}}>{error}</p>}
        <button className="prim" onClick={generate} style={{width:'100%',justifyContent:'center',opacity:energy&&!loading?1:0.4}}>{loading?'Arranging…':'⚡ Build My Plan'}</button>
      </>)}
    </>):(<>
      <div style={{fontFamily:'var(--fd)',fontSize:24,fontWeight:700,color:'var(--t)',marginBottom:8}}>Your Plan ✦</div>
      <div style={{padding:'14px 17px',background:'rgba(56,189,248,0.06)',borderRadius:12,border:'1px solid rgba(56,189,248,0.12)',marginBottom:24}}><p style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t2)',lineHeight:1.7,margin:0}}>{plan.message}</p></div>
      <div style={{fontFamily:'var(--fb)',fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t3)',marginBottom:12}}>Suggested order</div>
      {plan.ordered.filter(t=>!t.done).map((t,i)=><div key={t.id} style={{display:'flex',alignItems:'center',gap:12,padding:'14px 16px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:13,marginBottom:8,animation:'slideIn 0.25s ease both',animationDelay:`${i*0.06}s`}}>
        <span style={{fontFamily:'var(--fd)',fontSize:18,fontWeight:700,color:'var(--t3)',width:22,flexShrink:0,textAlign:'center'}}>{i+1}</span>
        <span style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t)',flex:1}}>{t.title}</span>
        {i===0&&<span style={{fontFamily:'var(--fb)',fontSize:10,fontWeight:700,color:'var(--green)',background:'rgba(52,211,153,0.1)',borderRadius:7,padding:'3px 9px',flexShrink:0}}>Start here</span>}
      </div>)}
      <div style={{display:'flex',gap:10,marginTop:22}}>
        <button className="prim" style={{flex:1,justifyContent:'center'}} onClick={()=>{onApply(plan.ordered);onBack();}}>Apply This Order</button>
        <button onClick={()=>setPlan(null)} style={{all:'unset',cursor:'pointer',padding:'13px 18px',border:'1px solid var(--border)',borderRadius:12,fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)',background:'var(--card)'}}>Try Again</button>
      </div>
    </>)}
  </div></>);
}

function BrainView({onAdd,onBack}){
  const [text,setText]=useState(''),[loading,setLoading]=useState(false),[error,setError]=useState(''),[extracted,setExtracted]=useState([]),[done,setDone]=useState(false);
  async function run(){if(!text.trim())return;setLoading(true);setError('');try{const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:800,system:'Extract actionable tasks. Return ONLY a JSON array of short strings (max 8 words, max 10). No markdown.',messages:[{role:'user',content:text}]})});const d=await res.json();const ts=JSON.parse(d.content?.[0]?.text.replace(/```json|```/g,'').trim()||'[]');setExtracted(ts.filter(Boolean));setDone(true);}catch(e){setError('Could not reach AI.');}setLoading(false);}
  return(<><Styles/><div style={{maxWidth:480,margin:'0 auto',padding:'44px 24px 80px',minHeight:'100vh'}}>
    <button className="back" onClick={onBack} style={{marginBottom:32}}>← Back</button>
    {!done?(<>
      <div style={{fontFamily:'var(--fd)',fontSize:26,fontWeight:700,color:'var(--t)',marginBottom:6}}>Brain Dump 🧠</div>
      <p style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)',marginBottom:22,lineHeight:1.7}}>Type everything swirling in your head. Messy is fine — AI pulls out your real tasks.</p>
      <textarea value={text} onChange={e=>setText(e.target.value)} rows={9} placeholder="Need to call Sarah, report due Friday, car needs oil, groceries, Jake PR review, want to meditate, book dentist..." style={{width:'100%',background:'var(--card)',border:'1.5px solid var(--border)',borderRadius:16,padding:'17px 19px',fontFamily:'var(--fb)',fontSize:15,color:'var(--t)',resize:'none',lineHeight:1.75,outline:'none',boxSizing:'border-box',transition:'border-color 0.2s'}} onFocus={e=>e.target.style.borderColor='var(--accent)'} onBlur={e=>e.target.style.borderColor='var(--border)'}/>
      {error&&<p style={{fontFamily:'var(--fb)',fontSize:13,color:'#f87171',margin:'11px 0'}}>{error}</p>}
      <button className="prim" onClick={run} style={{width:'100%',justifyContent:'center',marginTop:13,opacity:text.trim()&&!loading?1:0.4}}>{loading?'Extracting…':'🧠 Extract My Tasks'}</button>
    </>):(<>
      <div style={{fontFamily:'var(--fd)',fontSize:24,fontWeight:700,color:'var(--t)',marginBottom:5}}>Found {extracted.length} tasks</div>
      <p style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)',marginBottom:20}}>Looking good — add them all to today?</p>
      {extracted.map((t,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'13px 16px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:12,marginBottom:8,animation:'slideIn 0.25s ease both',animationDelay:`${i*0.05}s`}}>
        <span style={{color:'var(--accent)',fontSize:14,flexShrink:0,filter:'drop-shadow(0 0 4px rgba(56,189,248,0.5))'}}>✦</span>
        <span style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t)',flex:1}}>{t}</span>
      </div>)}
      <div style={{display:'flex',gap:10,marginTop:22}}>
        <button className="prim" style={{flex:1,justifyContent:'center'}} onClick={()=>{onAdd(extracted);onBack();}}>Add All to Today</button>
        <button onClick={()=>setDone(false)} style={{all:'unset',cursor:'pointer',padding:'13px 18px',border:'1px solid var(--border)',borderRadius:12,fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)',background:'var(--card)'}}>Start Over</button>
      </div>
    </>)}
  </div></>);
}

function FocusView({task,undone,onToggle,onSelect,onBack}){
  const [t,setT]=useState(POMO),[running,setRunning]=useState(false),[phase,setPhase]=useState('work'),ref=useRef(null);
  useEffect(()=>{if(running){ref.current=setInterval(()=>setT(x=>{if(x<=1){clearInterval(ref.current);setRunning(false);if(phase==='work'){setPhase('break');setT(BRK);}else{setPhase('work');setT(POMO);}return x;}return x-1;}),1000);}return()=>clearInterval(ref.current);},[running,phase]);
  const min=Math.floor(t/60),sec=t%60,total=phase==='work'?POMO:BRK,prog=((total-t)/total)*100,ac=phase==='work'?'#38bdf8':'#34d399';
  return(<><Styles/><div style={{maxWidth:440,margin:'0 auto',padding:'44px 24px',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center'}}>
    <button className="back" onClick={onBack} style={{alignSelf:'flex-start',marginBottom:36}}>← Back</button>
    <div style={{fontFamily:'var(--fb)',fontSize:11,letterSpacing:'2.5px',textTransform:'uppercase',color:'var(--t3)',marginBottom:14}}>{phase==='work'?'Focus time':'Take a breath'}</div>
    <div style={{fontFamily:'var(--fd)',fontSize:80,fontWeight:700,letterSpacing:'-4px',lineHeight:1,marginBottom:12,background:`linear-gradient(135deg,${ac},${phase==='work'?'#a78bfa':'#38bdf8'})`,WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',filter:`drop-shadow(0 0 18px ${ac}40)`}}>{pad(min)}:{pad(sec)}</div>
    <div style={{width:'100%',maxWidth:260,height:4,background:'var(--card)',borderRadius:99,marginBottom:30,overflow:'hidden',border:'1px solid var(--border)'}}><div style={{height:'100%',background:`linear-gradient(90deg,${ac},${phase==='work'?'#a78bfa':'#38bdf8'})`,borderRadius:99,width:`${prog}%`,transition:'width 1s linear',boxShadow:`0 0 10px ${ac}`}}/></div>
    <div style={{display:'flex',gap:12,marginBottom:32}}>
      <button onClick={()=>{setRunning(false);setT(POMO);setPhase('work');}} style={{all:'unset',cursor:'pointer',padding:'11px 22px',border:'1px solid var(--border)',borderRadius:12,fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)',background:'var(--card)'}}>↺ Reset</button>
      <button className="prim" onClick={()=>setRunning(r=>!r)}>{running?'⏸ Pause':'▶ Start'}</button>
    </div>
    {task&&<div onClick={()=>onToggle(task.id)} style={{background:'var(--card)',border:`1.5px solid rgba(56,189,248,0.15)`,borderRadius:18,padding:'20px 22px',width:'100%',marginBottom:14,cursor:'pointer',transition:'border-color 0.15s',boxShadow:'0 4px 20px rgba(0,0,0,0.3)'}} onMouseOver={e=>e.currentTarget.style.borderColor='rgba(56,189,248,0.4)'} onMouseOut={e=>e.currentTarget.style.borderColor='rgba(56,189,248,0.15)'}>
      <div style={{fontFamily:'var(--fb)',fontSize:10,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t3)',marginBottom:7}}>Focusing on</div>
      <div style={{fontFamily:'var(--fd)',fontSize:19,fontWeight:600,color:'var(--t)',lineHeight:1.4}}>{task.title}</div>
      <div style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',marginTop:9}}>Tap to mark complete ✓</div>
    </div>}
    {undone.filter(t=>t.id!==task?.id).slice(0,3).map(t=><div key={t.id} onClick={()=>onSelect(t)} style={{width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 16px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:11,marginBottom:7,cursor:'pointer',transition:'border-color 0.15s'}} onMouseOver={e=>e.currentTarget.style.borderColor='var(--accent)'} onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}><span style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)'}}>{t.title}</span><span style={{fontFamily:'var(--fb)',fontSize:11,color:'var(--t3)',opacity:0.5}}>Switch →</span></div>)}
  </div></>);
}

function CalendarView({allTasks,selectedKey,onSelect,onBack}){
  const today=todayKey(),sd=new Date(selectedKey+'T12:00:00');
  const [yr,setYr]=useState(sd.getFullYear()),[mo,setMo]=useState(sd.getMonth()),[mode,setMode]=useState('month');
  const prevMo=()=>{if(mo===0){setMo(11);setYr(y=>y-1);}else setMo(m=>m-1);};
  const nextMo=()=>{if(mo===11){setMo(0);setYr(y=>y+1);}else setMo(m=>m+1);};
  const selInView=selectedKey&&(()=>{const d=new Date(selectedKey+'T12:00:00');return d.getMonth()===mo&&d.getFullYear()===yr;})();
  const prev=allTasks[selectedKey]||[];
  return(<><Styles/><div style={{maxWidth:480,margin:'0 auto',padding:'36px 24px 80px',minHeight:'100vh'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
      <button className="back" onClick={onBack}>← Back</button>
      <div style={{display:'flex',gap:4}}>
        {['month','year'].map(m=><button key={m} onClick={()=>setMode(m)} style={{all:'unset',cursor:'pointer',fontFamily:'var(--fb)',fontSize:12,fontWeight:600,padding:'6px 14px',borderRadius:99,border:`1px solid ${mode===m?'var(--accent)':'var(--border)'}`,background:mode===m?'rgba(56,189,248,0.1)':'transparent',color:mode===m?'var(--accent)':'var(--t3)',transition:'all 0.15s',textTransform:'capitalize'}}>{m}</button>)}
      </div>
    </div>
    {mode==='month'?(<>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
        <button onClick={prevMo} style={{all:'unset',cursor:'pointer',width:38,height:38,borderRadius:10,background:'var(--card)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,color:'var(--t3)',transition:'border-color 0.15s'}} onMouseOver={e=>e.currentTarget.style.borderColor='var(--accent)'} onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}>‹</button>
        <div style={{textAlign:'center'}}><div style={{fontFamily:'var(--fd)',fontSize:22,fontWeight:600,color:'var(--t)'}}>{MONTHS[mo]}</div><div style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',marginTop:1}}>{yr}</div></div>
        <button onClick={nextMo} style={{all:'unset',cursor:'pointer',width:38,height:38,borderRadius:10,background:'var(--card)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,color:'var(--t3)',transition:'border-color 0.15s'}} onMouseOver={e=>e.currentTarget.style.borderColor='var(--accent)'} onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}>›</button>
      </div>
      <MonthGrid year={yr} month={mo} allTasks={allTasks} selectedKey={selectedKey} todayStr={today} onSelect={onSelect}/>
      {selInView&&<div style={{marginTop:22,padding:'18px 20px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:16}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:prev.length?12:4}}>
          <div><div style={{fontFamily:'var(--fb)',fontSize:10,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--t3)',marginBottom:3}}>Selected</div><div style={{fontFamily:'var(--fd)',fontSize:16,fontWeight:600,color:'var(--t)'}}>{fullDate(selectedKey)}</div></div>
          <button onClick={()=>onSelect(selectedKey)} style={{all:'unset',cursor:'pointer',fontFamily:'var(--fb)',fontSize:12,fontWeight:700,color:'var(--accent)',background:'rgba(56,189,248,0.1)',borderRadius:8,padding:'6px 13px',border:'1px solid rgba(56,189,248,0.2)'}}>Open →</button>
        </div>
        {prev.length===0?<p style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)'}}>Nothing planned. Tap Open to add tasks.</p>:<div style={{display:'flex',flexDirection:'column',gap:5}}>
          {prev.slice(0,4).map(t=><div key={t.id} style={{display:'flex',alignItems:'center',gap:8}}><div style={{width:6,height:6,borderRadius:99,background:t.done?'var(--green)':'var(--accent)',flexShrink:0}}/><span style={{fontFamily:'var(--fb)',fontSize:13,color:t.done?'var(--t3)':'var(--t2)',textDecoration:t.done?'line-through':'none'}}>{t.title}</span></div>)}
          {prev.length>4&&<span style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',marginLeft:14}}>+{prev.length-4} more</span>}
        </div>}
      </div>}
    </>):(<>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:22}}>
        <button onClick={()=>setYr(y=>y-1)} style={{all:'unset',cursor:'pointer',width:38,height:38,borderRadius:10,background:'var(--card)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,color:'var(--t3)'}}>‹</button>
        <div style={{fontFamily:'var(--fd)',fontSize:22,fontWeight:600,color:'var(--t)'}}>{yr}</div>
        <button onClick={()=>setYr(y=>y+1)} style={{all:'unset',cursor:'pointer',width:38,height:38,borderRadius:10,background:'var(--card)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,color:'var(--t3)'}}>›</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        {Array.from({length:12},(_,m)=>{const cnt=Object.entries(allTasks).filter(([k])=>k.startsWith(`${yr}-${pad(m+1)}`)).reduce((s,[,t])=>s+t.length,0);return(<div key={m} onClick={()=>{setMo(m);setMode('month');}} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:'12px 10px',cursor:'pointer',transition:'all 0.15s'}} onMouseOver={e=>e.currentTarget.style.borderColor='rgba(56,189,248,0.35)'} onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
            <div style={{fontFamily:'var(--fb)',fontSize:10,fontWeight:700,color:'var(--accent)',letterSpacing:'0.5px'}}>{MONTHS[m].slice(0,3).toUpperCase()}</div>
            {cnt>0&&<div style={{fontFamily:'var(--fb)',fontSize:9,color:'var(--t3)',background:'rgba(255,255,255,0.05)',borderRadius:99,padding:'1px 6px'}}>{cnt}</div>}
          </div>
          <MiniGrid year={yr} month={m} allTasks={allTasks} selectedKey={selectedKey} todayStr={today} onSelect={onSelect}/>
        </div>);})}</div>
    </>)}
  </div></>);
}

function WeekView({data,onBack,onReflect,onDay}){
  const hm=Array.from({length:14},(_,i)=>{const o=i-13,k=dateKey(o),t=data.tasks[k]||[],p=t.length===0?0:Math.round(t.filter(x=>x.done).length/t.length*100);return{k,o,p,n:t.length};});
  const wk=weekKey(),hasR=!!data.reflections?.[wk];
  return(<><Styles/><div style={{maxWidth:480,margin:'0 auto',padding:'44px 24px 80px'}}>
    <button className="back" onClick={onBack} style={{marginBottom:32}}>← Back</button>
    <div style={{fontFamily:'var(--fd)',fontSize:26,fontWeight:700,color:'var(--t)',marginBottom:3}}>Your Progress</div>
    <p style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)',marginBottom:22}}>14-day completion overview</p>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:22}}>
      {[{l:'Current streak',v:`${data.streaks?.current||0}d`,icon:'🔥',col:'#fb923c'},{l:'Best streak',v:`${data.streaks?.best||0}d`,icon:'⭐',col:'#facc15'}].map(s=><div key={s.l} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:'16px 18px'}}><div style={{fontFamily:'var(--fb)',fontSize:10,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--t3)',marginBottom:5}}>{s.l}</div><div style={{fontFamily:'var(--fd)',fontSize:26,fontWeight:700,color:s.col}}>{s.icon} {s.v}</div></div>)}
    </div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:3,marginBottom:4}}>{['S','M','T','W','T','F','S'].map((d,i)=><div key={i} style={{fontFamily:'var(--fb)',fontSize:9,color:'var(--t3)',textAlign:'center'}}>{d}</div>)}</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4,marginBottom:22}}>
      {hm.map(day=>{const isT=day.o===0,a=day.n===0?0:0.1+(day.p/100)*0.8;return<div key={day.k} onClick={()=>onDay(day.k)} style={{aspectRatio:'1',borderRadius:8,background:day.n===0?'var(--card)':`rgba(56,189,248,${a})`,border:isT?'2px solid var(--accent)':'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',transition:'transform 0.12s',boxShadow:day.p===100?'0 0 8px rgba(52,211,153,0.3)':undefined}} onMouseOver={e=>e.currentTarget.style.transform='scale(1.1)'} onMouseOut={e=>e.currentTarget.style.transform='scale(1)'}>
        {day.n>0&&<span style={{fontFamily:'var(--fb)',fontSize:9,fontWeight:700,color:day.p===100?'var(--green)':'rgba(232,244,255,0.7)'}}>{day.p}%</span>}
      </div>;})}
    </div>
    <button onClick={onReflect} style={{all:'unset',cursor:'pointer',width:'100%',boxSizing:'border-box',padding:'17px 19px',background:hasR?'rgba(56,189,248,0.05)':'var(--card)',border:`1.5px solid ${hasR?'rgba(56,189,248,0.25)':'var(--border)'}`,borderRadius:14,display:'flex',alignItems:'center',gap:14,marginBottom:20,transition:'all 0.15s'}} onMouseOver={e=>e.currentTarget.style.borderColor='rgba(56,189,248,0.4)'} onMouseOut={e=>e.currentTarget.style.borderColor=hasR?'rgba(56,189,248,0.25)':'var(--border)'}>
      <span style={{fontSize:20,filter:'drop-shadow(0 0 5px rgba(56,189,248,0.4))'}}>✦</span>
      <div style={{flex:1}}><div style={{fontFamily:'var(--fb)',fontSize:14,fontWeight:600,color:'var(--t)',marginBottom:1}}>{hasR?'View Weekly Reflection':'Generate Weekly Reflection'}</div><div style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)'}}>AI insights on your week</div></div>
      <span style={{color:'var(--t3)',fontSize:14}}>→</span>
    </button>
    <div style={{fontFamily:'var(--fb)',fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t3)',marginBottom:12}}>Recent days</div>
    {hm.slice().reverse().slice(0,6).map(day=>{const t=data.tasks[day.k]||[];if(!t.length)return null;return<div key={day.k} onClick={()=>onDay(day.k)} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'13px 16px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:12,marginBottom:7,cursor:'pointer',transition:'border-color 0.15s'}} onMouseOver={e=>e.currentTarget.style.borderColor='rgba(56,189,248,0.3)'} onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}><div><div style={{fontFamily:'var(--fb)',fontSize:13,fontWeight:500,color:'var(--t)'}}>{fullDate(day.k)}</div><div style={{fontFamily:'var(--fb)',fontSize:12,color:'var(--t3)',marginTop:1}}>{t.filter(x=>x.done).length}/{t.length} tasks</div></div><div style={{fontFamily:'var(--fd)',fontSize:20,fontWeight:700,color:day.p===100?'var(--green)':'var(--t3)'}}>{day.p}%</div></div>;})}
  </div></>);
}

function ReflectView({data,onBack,onSave}){
  const wk=weekKey(),ex=data.reflections?.[wk],[text,setText]=useState(ex?.text||''),[loading,setLoading]=useState(false),[error,setError]=useState('');
  const generate=useCallback(async()=>{setLoading(true);setError('');const days=Array.from({length:7},(_,i)=>dateKey(-i));const summary=days.map(k=>{const t=data.tasks[k]||[];return`${fullDate(k)}: ${t.filter(x=>x.done).length}/${t.length} done`;}).join('\n');try{const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:500,system:'Warm calm coach. Write 3-4 sentence personal weekly reflection. Specific. Celebrate wins gently. Note a pattern. End with encouragement. Human, not generic.',messages:[{role:'user',content:summary}]})});const d=await res.json();const t=d.content?.[0]?.text||'';setText(t);onSave(wk,t);}catch(e){setError('Could not reach AI.');}setLoading(false);},[data.tasks,wk,onSave]);
  useEffect(()=>{if(!ex&&!text)generate();},[]);
  return(<><Styles/><div style={{maxWidth:480,margin:'0 auto',padding:'44px 24px 80px',minHeight:'100vh'}}>
    <button className="back" onClick={onBack} style={{marginBottom:32}}>← Back</button>
    <div style={{fontFamily:'var(--fd)',fontSize:26,fontWeight:700,color:'var(--t)',marginBottom:3}}>Weekly Reflection ✦</div>
    <p style={{fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)',marginBottom:22}}>Week of {fullDate(wk)}</p>
    {loading&&<div style={{padding:'50px 0',textAlign:'center'}}><div style={{fontFamily:'var(--fb)',fontSize:14,color:'var(--t3)',marginBottom:14}}>Reflecting on your week…</div><div style={{width:44,height:3,background:'var(--card)',borderRadius:99,margin:'0 auto',overflow:'hidden'}}><div style={{width:'55%',height:'100%',background:'var(--accent)',borderRadius:99,animation:'loading 1.2s ease infinite'}}/></div></div>}
    {error&&<p style={{fontFamily:'var(--fb)',fontSize:13,color:'#f87171',marginBottom:14}}>{error}</p>}
    {text&&!loading&&<>
      <div style={{position:'relative',background:'var(--card)',border:'1px solid rgba(56,189,248,0.12)',borderRadius:17,padding:'22px 20px 22px 28px',marginBottom:22,overflow:'hidden',boxShadow:'0 4px 20px rgba(0,0,0,0.3)'}}>
        <div style={{position:'absolute',left:0,top:0,bottom:0,width:3,background:'linear-gradient(180deg,#38bdf8,#34d399)',borderRadius:'2px 0 0 2px'}}/>
        <p style={{fontFamily:'var(--fb)',fontSize:15,color:'var(--t2)',lineHeight:1.85,margin:0}}>{text}</p>
      </div>
      <button onClick={generate} style={{all:'unset',cursor:'pointer',fontFamily:'var(--fb)',fontSize:13,color:'var(--t3)',display:'flex',alignItems:'center',gap:5,transition:'color 0.15s'}} onMouseOver={e=>e.currentTarget.style.color='var(--t)'} onMouseOut={e=>e.currentTarget.style.color='var(--t3)'}>↻ Regenerate</button>
    </>}
  </div></>);
}

function BottomNav({view,onNav,pending}){
  const items=[{id:'home',icon:'◈',label:'Home'},{id:'plan',icon:'⚡',label:'Plan'},{id:'brain',icon:'🧠',label:'Dump'},{id:'focus',icon:'⊙',label:'Focus'},{id:'week',icon:'▦',label:'Week'}];
  return(<div style={{position:'fixed',bottom:0,left:0,right:0,zIndex:200}}><div style={{maxWidth:480,margin:'0 auto',background:'rgba(5,8,20,0.9)',backdropFilter:'blur(24px)',borderTop:'1px solid rgba(255,255,255,0.05)',padding:'10px 0 calc(12px + env(safe-area-inset-bottom,0px))'}}>
    <div style={{display:'flex',justifyContent:'space-around'}}>
      {items.map(item=>{const active=view===item.id;return(<button key={item.id} onClick={()=>onNav(item.id)} style={{all:'unset',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:4,padding:'6px 18px',borderRadius:12,transition:'all 0.15s',position:'relative'}}>
        {active&&<div style={{position:'absolute',top:-10,left:'50%',transform:'translateX(-50%)',width:24,height:2,borderRadius:99,background:'linear-gradient(90deg,#38bdf8,#34d399)',boxShadow:'0 0 8px rgba(56,189,248,0.5)'}}/>}
        <span style={{fontSize:16,transition:'all 0.15s',filter:active?'drop-shadow(0 0 5px rgba(56,189,248,0.6))':'none',opacity:active?1:0.3}}>{item.icon}</span>
        <span style={{fontFamily:'var(--fb)',fontSize:9,fontWeight:700,letterSpacing:'0.5px',textTransform:'uppercase',color:active?'var(--accent)':'rgba(255,255,255,0.25)',transition:'color 0.15s'}}>{item.label}</span>
        {item.id==='home'&&pending&&<span style={{position:'absolute',top:2,right:10,width:6,height:6,background:'#f87171',borderRadius:99,boxShadow:'0 0 6px rgba(248,113,113,0.5)'}}/>}
      </button>);})}
    </div>
  </div></div>);
}

function Styles(){
  return(<><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Manrope:wght@300;400;500;600;700&display=swap" rel="stylesheet"/><style>{`
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    :root{--bg:#070a1a;--card:#0d1326;--hover:#121a30;--border:rgba(255,255,255,0.06);--accent:#38bdf8;--green:#34d399;--t:#e8f4ff;--t2:#a0c4e8;--t3:#4a6a8a;--fd:'Outfit',sans-serif;--fb:'Manrope',sans-serif;}
    html,body{background:var(--bg);color:var(--t);min-height:100vh;}
    *{-webkit-font-smoothing:antialiased;}
    ::placeholder{color:var(--t3);}
    ::-webkit-scrollbar{display:none;}
    input,button{all:unset;}
    @keyframes slideIn{from{opacity:0;transform:translateY(8px) scale(0.98)}to{opacity:1;transform:none}}
    @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
    @keyframes cfall{from{transform:translateY(-10px) rotate(0deg);opacity:1}to{transform:translateY(95vh) rotate(720deg);opacity:0}}
    @keyframes loading{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:0.2}}
    .back{font-family:var(--fb);font-size:14px;color:var(--t3);cursor:pointer;display:inline-block;transition:color 0.15s;}
    .back:hover{color:var(--t);}
    .prim{display:inline-flex;align-items:center;gap:8px;padding:13px 24px;border-radius:13px;font-family:var(--fb);font-size:14px;font-weight:700;background:linear-gradient(135deg,#38bdf8,#34d399);color:#000;cursor:pointer;transition:all 0.15s;box-shadow:0 4px 20px rgba(56,189,248,0.22);}
    .prim:hover{transform:scale(1.02);box-shadow:0 6px 28px rgba(56,189,248,0.32);}
    .ta{display:flex;gap:4px;opacity:0;transition:opacity 0.15s;flex-shrink:0;}
    div:hover>.ta{opacity:1;}
  `}</style></>);
}
