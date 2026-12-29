'use client'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {useState,createContext,useContext} from 'react'


const languages=['English','简体中文','繁體中文']
const copy=[
 ['Home','Blog','Explore Chinese culture through language, arts, and philosophy. A place for adult learners at every stage.','Notes on Chinese language, art, and ideas for the curious learner.','Coming soon','The Greenleaf Blog',
 ['Language','Practice Mandarin through everyday exchanges, from greeting a neighbor to ordering tea.'],
 ['Arts','Explore the brushwork shared by calligraphy and landscape painting in a guided studio session.'],
 ['Philosophy','Read short passages from the Analects and discuss how they speak to daily life.'],
 ['The many meanings of 青','A green leaf is 青叶, and a blue sky is 青天. In Chinese, the boundaries of 青 stretch across both colors. In 青春, literally “green spring,” color becomes a way to speak of youth.'],
 ['Where the brush stops','In an ink landscape, bare paper can become a river or a bank of fog. Cover the peaks with your hand, then uncover them. Notice how the blank space takes its shape from the ink around it.'],
 ['Learning with Confucius','A reading of the opening lines of the Analects and the pleasure of returning to what we know.']],
 ['首页','博客','从语言、艺术与哲学走近中华文化。欢迎不同基础的成人学习者在这里相聚。','写给好奇的学习者，漫谈汉语、艺术与思想。','即将推出','青叶博客',
 ['语言','从问候邻居到茶馆点茶，在日常对话中练习普通话。'],['艺术','在书画体验课中，探索书法与山水画相通的笔法。'],['哲学','选读《论语》片段，一起探讨其中的道理与日常生活的联系。'],
 ['一个「青」字，几种颜色','青叶是绿色的，青天是蓝色的。一个「青」字，跨越了蓝与绿的界限。到了「青春」一词里，颜色又成了年华的写照。'],
 ['笔止之处','山水画中的留白，有时是河流，有时是云雾。试着用手遮住山峰，再移开。看看周围的墨迹如何勾勒出空白的形状。'],
 ['跟孔子谈学习','从《论语》开篇读起，体会温习旧知的乐趣。']],
 ['首頁','部落格','從語言、藝術與哲學走近中華文化。歡迎不同基礎的成人學習者在這裡相聚。','寫給好奇的學習者，漫談漢語、藝術與思想。','即將推出','青葉部落格',
 ['語言','從問候鄰居到茶館點茶，在日常對話中練習華語。'],['藝術','在書畫體驗課中，探索書法與山水畫相通的筆法。'],['哲學','選讀《論語》片段，一起探討其中的道理與日常生活的聯繫。'],
 ['一個「青」字，幾種顏色','青葉是綠色的，青天是藍色的。一個「青」字，跨越了藍與綠的界限。到了「青春」一詞裡，顏色又成了年華的寫照。'],
 ['筆止之處','山水畫中的留白，有時是河流，有時是雲霧。試著用手遮住山峰，再移開。看看周圍的墨跡如何勾勒出空白的形狀。'],
 ['跟孔子談學習','從《論語》開篇讀起，體會溫習舊知的樂趣。']]
]
const Language=createContext(0)
export function useCopy(){
 const lang=useContext(Language)
 return {lang,t:copy[lang],translations:copy}
}

export default function Site({initialLang,children}){
 const [lang,setLang]=useState(initialLang)
 const path=usePathname()
 function change(n){
   setLang(n)
   document.documentElement.lang=['en','zh-Hans','zh-Hant'][n]
   document.cookie='greenleaf='+n+'; Path=/; Max-Age=31536000; SameSite=Lax'
 }
 const t=copy[lang]
 return <Language.Provider value={lang}><div className="site">
   <header>
     <Link className="brand" href="/"><b>青葉</b>Greenleaf Inc.</Link>
     <nav>{['/','/blog','/about'].map((href,i)=><Link key={href} href={href} aria-current={path===href?'page':undefined}>{i===2?['About','关于','關於'][lang]:t[i]}</Link>)}
       <label>
         <svg viewBox="0 0 20 20" width="18" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="10" cy="10" r="8.5"/><ellipse cx="10" cy="10" rx="3.8" ry="8.5"/><path d="M2 10h16"/></svg>
         {languages[lang]}⌄
         <select aria-label={['Language','语言','語言'][lang]} value={lang} onChange={e=>change(+e.target.value)}>{languages.map((l,i)=><option key={l} value={i}>{l}</option>)}</select>
       </label>
     </nav>
   </header>
   {children}
   <footer>© 2026 Greenleaf Inc.</footer>
 </div></Language.Provider>
}
