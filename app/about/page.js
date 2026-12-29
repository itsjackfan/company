'use client'
import About from '../About'
import {useCopy} from '../Site'

export default function AboutPage(){
 const {lang}=useCopy()
 return <About lang={lang}/>
}
