const about=[
 ['About Greenleaf','We chose the name Greenleaf for the first new leaf on an old tree. For us, it captures the pleasure of discovering something new in a tradition that has grown for centuries.','Co-owner','Lin Chen','Mandarin teacher and curriculum designer. Lin brings everyday conversations into the classroom.','Wei Zhang','Artist and philosophy educator. Wei leads workshops on brushwork and classical texts.','Portrait coming soon'],
 ['关于青叶','老树新发的第一片绿叶，给了我们「青叶」这个名字。在绵延数百年的传统中，每一次学习都能带来新的发现。','联合创办人','陈琳','普通话教师与课程设计师，善于把生活中的对话带入课堂。','张伟','艺术家与哲学教师，主持笔墨与经典研读工作坊。','照片待更新'],
 ['關於青葉','老樹新發的第一片綠葉，給了我們「青葉」這個名字。在綿延數百年的傳統中，每一次學習都能帶來新的發現。','聯合創辦人','陳琳','華語教師與課程設計師，善於把生活中的對話帶入課堂。','張偉','藝術家與哲學教師，主持筆墨與經典研讀工作坊。','照片待更新']
]
export default function About({lang}){
 const a=about[lang]
 return <main className="about">
   <div><h1>{a[0]}<em>.</em></h1><p>{a[1]}</p></div>
   {[3,5].map(n=><figure key={n}>
     <svg role="img" aria-label={a[7]} viewBox="0 0 200 220" fill="currentColor">
       <circle cx="100" cy="85" r="39"/><circle cx="100" cy="221" r="85"/>
     </svg>
     <h3>{a[n]}</h3><figcaption><strong>{a[2]}</strong><br/>{a[n+1]}</figcaption>
   </figure>)}
 </main>
}
