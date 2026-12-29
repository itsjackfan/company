import { cookies } from 'next/headers'
import localFont from 'next/font/local'
import Site from './Site'
import './style.css'

const serif = localFont({
  src: '../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2',
  variable: '--display', weight: '200 900', adjustFontFallback: 'Times New Roman'
})
const sans = localFont({
  src: '../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
  variable: '--sans', weight: '100 900'
})
export const metadata = {title:'Greenleaf Inc. — Chinese Language, Arts & Philosophy'}

export default async function Layout({children}){
  const preference = (await cookies()).get('greenleaf')?.value
  const lang = preference === '1' || preference === '2' ? Number(preference) : 0
  return <html lang={['en','zh-Hans','zh-Hant'][lang]} className={serif.variable+' '+sans.variable}>
    <body><Site initialLang={lang}>{children}</Site></body>
  </html>
}
