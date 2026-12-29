'use client'
import Landscape from './Landscape'
import {useCopy} from './Site'

export default function Home(){
 const {lang,t,translations:copy}=useCopy()
 return <main className="home">
     <section>
       <h1>Greenleaf Inc<em>.</em></h1>
       <p>{t[2]}</p>
       {t.slice(6,9).map(([title,body],i)=>
         <details key={i} name="index">
           <summary><small>0{i+1}</small>{title}<span>{copy[lang?0:1][6+i][0]}</span><i/></summary>
           <article><strong>{t[4]} · </strong>{body}</article>
         </details>)}
     </section>
     <Landscape/>
 </main>
}
