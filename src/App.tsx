import { useEffect, useState } from 'react';
import { BookOpen, Calculator, FlaskConical, Globe2, Trophy, Flame, Star, Home, UserRound, Settings, ChevronRight, Sparkles, X, CheckCircle2 } from 'lucide-react';

type Q = { prompt:string; options:string[]; answer:number; explain:string };
type Lesson = { title:string; description:string; questions:Q[] };
import curriculum from './content/curriculum-ms.json';

const subjectMeta:Record<string,{icon:any;color:string;detail:string}>={
 'Matematik':{icon:Calculator,color:'#fce6a8',detail:'Nombor, bentuk dan penyelesaian masalah'},
 'Bahasa Inggeris':{icon:BookOpen,color:'#dcd3ff',detail:'Huruf, bacaan dan komunikasi'},
 'Sains':{icon:FlaskConical,color:'#c9f0df',detail:'Pemerhatian dan penerokaan alam'},
 'Dunia di Sekeliling Kita':{icon:Globe2,color:'#ffd8e5',detail:'Diri, komuniti dan persekitaran'}
};
const subjects=curriculum.subjects.map((subject:any)=>({
 name:subject.name, ...(subjectMeta[subject.name]||{icon:BookOpen,color:'#dcd3ff',detail:'Explore and practise new skills'}),
 lessons:subject.modules.map((module:any)=>({
  title:module.title,description:module.objectives.join(' · '),
  questions:module.practice.filter((q:any)=>q.type==='mcq').map((q:any)=>({prompt:q.question,options:q.choices,answer:q.answer,explain:q.explanation||''}))
 }))
}));
const allLessons=subjects.flatMap((s:any)=>s.lessons.map((l:any)=>({...l,subject:s.name})));
const loadProgress=()=>{try{return JSON.parse(localStorage.getItem('smartkids-progress')||'{}')}catch{return {}}};
type Language = 'ms'|'en'|'zh'|'ta';
const languageNames:Record<Language,string>={ms:'Bahasa Melayu',en:'English',zh:'中文简体',ta:'தமிழ்'};
const loadLanguage=():Language=>{try{const value=localStorage.getItem('smartkids-language');return value==='ms'||value==='en'||value==='zh'||value==='ta'?value:'en'}catch{return 'en'}};
export default function App(){
 const [language,setLanguage]=useState<Language>(loadLanguage); const [tab,setTab]=useState('Home'); const [active,setActive]=useState<{subject:string;lesson:Lesson}|null>(null);
 const [progress,setProgress]=useState<Record<string,number>>(loadProgress); const [question,setQuestion]=useState(0); const [chosen,setChosen]=useState<number|null>(null); const [score,setScore]=useState(0); const [finished,setFinished]=useState(false);
 useEffect(()=>{localStorage.setItem('smartkids-progress',JSON.stringify(progress))},[progress]); useEffect(()=>{localStorage.setItem('smartkids-language',language)},[language]);
 const doneCount=Object.keys(progress).length; const total=allLessons.length;
 const start=(subject:string,lesson:Lesson)=>{setActive({subject,lesson});setQuestion(0);setChosen(null);setScore(0);setFinished(false)};
 const close=()=>setActive(null);
 const current=active?.lesson.questions[question];
 const choose=(n:number)=>{if(chosen!==null||!current)return;setChosen(n);if(n===current.answer)setScore(v=>v+1)};
 const next=()=>{if(!active)return;if(question+1<active.lesson.questions.length){setQuestion(v=>v+1);setChosen(null)}else{setFinished(true);setProgress(p=>({...p,[active.lesson.title]:Math.max(p[active.lesson.title]||0,score+(chosen===current?.answer?1:0))}))}};
 return <div className="app"><aside className="sidebar"><div className="brand"><span className="brand-mark"><Sparkles size={22}/></span><span>SmartKids<span className="brand-sub">ACADEMY</span></span></div><nav>{[['Home',Home],['My Learning',BookOpen],['Achievements',Trophy],['My Profile',UserRound]].map(([label,Icon]:any)=><a key={label} className={tab===label?'active':''} onClick={()=>setTab(label)}><Icon size={19}/> {label}</a>)}</nav><div className="side-note"><div className="note-icon">🌈</div><b>Keep learning!</b><p>Every little step makes you stronger.</p></div><a className="settings" onClick={()=>setTab('Settings')}><Settings size={18}/> Settings</a></aside><main><header><div><p className="eyebrow">YOUR LEARNING SPACE</p><h1>Good morning, learner! <span>☀️</span></h1><p className="subheading">Ready for another day of discovery?</p></div><div className="profile"><select aria-label="App language" value={language} onChange={e=>setLanguage(e.target.value as Language)}>{(Object.keys(languageNames) as Language[]).map(code=><option key={code} value={code}>{languageNames[code]}</option>)}</select><div className="streak"><Flame size={18} fill="#ff9c55" color="#ff9c55"/><b>{doneCount}</b><span>lessons done</span></div><div className="avatar">🦊</div></div></header>
 {tab!=='Home'&&<div className="notice"><b>{tab}</b>{tab==='My Learning'?<p>{doneCount} of {total} lessons completed. Choose a subject below to continue.</p>:tab==='Achievements'?<p>⭐ {doneCount} lessons completed. Keep practising to earn more stars!</p>:tab==='My Profile'?<p>Your learning progress is saved on this device.</p>:<p>Progress is stored locally in this browser. Clearing browser data may erase it.</p>}<button onClick={()=>setTab('Home')}>Back to Home</button></div>}
 <section className="hero"><div><span className="pill"><Sparkles size={14}/> TODAY'S ADVENTURE</span><h2>Small steps,<br/>big discoveries!</h2><p>Your learning journey is waiting. Let's make today count.</p><button onClick={()=>{setTab('My Learning');start(allLessons.find(l=>!progress[l.title])?.subject||subjects[0].name,allLessons.find(l=>!progress[l.title])||subjects[0].lessons[0])}}>Continue learning <ChevronRight size={17}/></button></div><div className="hero-art">🚀<span>✨</span><i>⭐</i></div></section>
 <section className="stats"><div><span className="stat-icon purple"><Star size={19}/></span><div><b>{doneCount*10}</b><small>Stars earned</small></div></div><div><span className="stat-icon peach">🏅</span><div><b>{Math.floor(doneCount/3)}</b><small>Badges collected</small></div></div><div><span className="stat-icon mint">📚</span><div><b>{doneCount}/{total}</b><small>Lessons completed</small></div></div></section>
 <section className="section-head"><div><h2>Choose your adventure</h2><p>Pick a subject and keep growing.</p></div><button className="text-button" onClick={()=>setTab('My Learning')}>View all <ChevronRight size={16}/></button></section>
 {(tab==='Home'||tab==='My Learning')&&<section className="subjects">{subjects.map(s=>{const Icon=s.icon;const completed=s.lessons.filter((l:any)=>progress[l.title]!==undefined).length;return <article className="subject clickable" key={s.name} onClick={()=>setTab(s.name)}><div className="subject-icon" style={{background:s.color}}><Icon size={25}/></div><div className="subject-info"><h3>{s.name}</h3><p>{s.detail}</p><div className="progress"><span style={{width:(completed/s.lessons.length*100)+'%'}}/></div><small>{completed}/{s.lessons.length} lessons completed</small></div><ChevronRight className="arrow" size={19}/></article>})}</section>}
 {subjects.filter(s=>tab===s.name).map(s=><section key={s.name}><div className="section-head"><div><h2>{s.name} lessons</h2><p>Learn, answer and check your understanding.</p></div></div><div className="subjects">{s.lessons.map((l:any)=><article className="mission clickable" key={l.title} onClick={()=>start(s.name,l)}><div className="mission-emoji">{progress[l.title]!==undefined?'✅':'📘'}</div><div><b>{l.title}</b><p>{l.description}</p><span>{progress[l.title]!==undefined?'Completed · practise again':`${l.questions.length} questions · Practice`}</span></div><button aria-label={'Open '+l.title}><ChevronRight/></button></article>)}</div></section>)}
 {active&&<div className="overlay" onClick={close}><section className="dialog" onClick={e=>e.stopPropagation()}><button className="close" onClick={close} aria-label="Close"><X/></button>{finished?<><div className="dialog-emoji">🎉</div><h2>Lesson complete!</h2><p>You got {score} out of {active.lesson.questions.length} correct.</p><p>{score===active.lesson.questions.length?'Excellent work!':'Good practice. Try again to improve your score.'}</p><button className="primary" onClick={close}>Back to lessons <ChevronRight size={17}/></button></>:<><div className="dialog-emoji">🧠</div><small>{active.subject} · Question {question+1} of {active.lesson.questions.length}</small><h2>{active.lesson.title}</h2><p>{current?.prompt}</p><div className="answers">{current?.options.map((option,i)=><button key={option} className={'answer '+(chosen!==null&&i===current.answer?'correct':chosen===i?'incorrect':'')} disabled={chosen!==null} onClick={()=>choose(i)}>{option}{chosen!==null&&i===current.answer&&<CheckCircle2 size={17}/>}</button>)}</div>{chosen!==null&&<p className="feedback">{chosen===current?.answer?'Correct! ':'Not quite. '}{current?.explain}</p>}<button className="primary" disabled={chosen===null} onClick={next}>{question+1===active.lesson.questions.length?'Finish lesson':'Next question'} <ChevronRight size={17}/></button></>}</section></div>}
 </main></div>}
