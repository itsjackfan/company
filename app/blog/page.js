'use client'
import {useRef} from 'react'
import {useCopy} from '../Site'
import styles from './blog.module.css'

function Cover({index}){
 return <svg className={styles.cover} aria-hidden="true" viewBox="0 0 360 210">
   {index===0 && <>
     <rect width="360" height="210" fill="#cbd4c6"/>
     <g fill="#324c41">
       <path d="M-5 217Q78 112 263 41Q84 118 6 217"/>
       {[ [46,165,-71],[52,158,9],[99,120,-64],[116,111,20],[154,90,-52],[185,77,13],[216,61,-27],[232,55,0] ].map(([x,y,a])=>
         <path key={x} transform={`translate(${x} ${y}) rotate(${a})`} d="M0 0Q32 -21 114 0Q68 -5 0 0Q42 19 114 0Q60 5 0 0"/>)}
     </g>
   </>}
   {index===1 && <>
     <rect width="360" height="210" fill="#e3ded1"/>
     <circle cx="237" cy="65" r="31" fill="#c64930"/>
     <path fill="#a1a39b" d="M0 174L68 107 84 121 127 49 169 103 182 96 232 157 279 110 360 169Z"/>
     <path fill="#536062" d="M0 82L46 104 64 98 111 162 196 180 0 176ZM360 70L317 88 265 169 198 185 360 179Z"/>
     <path fill="#243133" d="M0 119Q45 127 79 171L161 186 0 182ZM360 108L306 170 255 183 360 181Z"/>
     <path stroke="#858780" d="M88 193h126m-23 7h107M4 204h122"/>
   </>}
   {index===2 && <>
     <rect width="360" height="210" fill="#e3c4a7"/>
     <g transform="rotate(-16 180 110)">
       <rect x="87" y="21" width="184" height="246" fill="#333d46"/>
       <path d="M106 21V250M87 44H106M87 88H106M87 132H106M87 176H106" stroke="#ede2c8" strokeWidth="2" fill="none"/>
       <rect x="207" y="36" width="41" height="120" fill="#f5ecd6"/>
       <text x="227" y="70" textAnchor="middle" fontSize="26" fontFamily="serif" fill="#252823">論<tspan x="227" dy="31">語</tspan></text>
       <rect x="220" y="121" width="15" height="16" fill="#af422d"/>
     </g>
   </>}
 </svg>
}

function Entry({index,title,body}){
 const modal=useRef(null)
 const {lang,t}=useCopy()
 return <div>
   <button className={styles.entry} aria-haspopup="dialog" onClick={()=>modal.current.showModal()}>
     <Cover index={index}/>
     <strong>{t[index+6][0]}{index===2 && " · "+t[4]}</strong>
     <span>{title}</span>
   </button>
   <dialog ref={modal} aria-label={title} onClick={event=>{
     if(event.target!==event.currentTarget)return
     const rect=event.currentTarget.getBoundingClientRect()
     const {clientX:x,clientY:y}=event
     if(x<rect.left || x>rect.right || y<rect.top || y>rect.bottom)event.currentTarget.close()
   }}>
     <form method="dialog"><button aria-label={['Close','关闭','關閉'][lang]}>×</button></form>
     <strong>{t[index+6][0]}</strong>
     <h2>{title}</h2>
     <p>{body}</p>
     {index===2 && <strong>{t[4]}</strong>}
   </dialog>
 </div>
}

export default function Blog(){
 const {t}=useCopy()
 return <main className={styles.journal}>
   <h1>{t[5]}<em>.</em></h1>
   <p>{t[3]}</p>
   <div className={styles.gallery}>
     {t.slice(9).map(([title,body],index)=>
       <Entry key={index} {...{title,body,index}}/>)}
   </div>
 </main>
}
