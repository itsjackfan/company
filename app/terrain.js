// All scene coordinates are fractions of the canvas, measured from the top left.
const { sin, cos, abs, exp, floor, max, min, PI } = Math
const clamp = n => max(0, min(1, n))
const smooth = n => n*n*(3-2*n)

function randomStream(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Smooth periodic value noise for the rock faces and wind-blown mist.
function noiseField(random) {
  const table = Float32Array.from({length: 65536}, () => random() * 2 - 1)
  const at = (x,y) => table[(x&255) + ((y&255)<<8)]
  return (x,y) => {
    const i=floor(x), j=floor(y), a=smooth(x-i), b=smooth(y-j)
    return (1-b)*((1-a)*at(i,j)+a*at(i+1,j)) + b*((1-a)*at(i,j+1)+a*at(i+1,j+1))
  }
}

function pine(random, x, y, height, scarlet) {
  const lean=(random()-.56)*.48
  const dots=[]
  const pace=.74+height+random()*.24
  // Each shoot begins at its parent's tip and records when its own tip arrives.
  function shoot(start,dx,dy,duration,thickness,bend){
    const steps=Math.ceil(Math.hypot(dx,dy)*170)
    for(let i=0;i<=steps;i++){
      const t=i/steps
      const curve=4*t*(1-t)*bend
      dots.push({
        x:start.x+dx*t-curve*dy,
        y:start.y+dy*t+curve*dx,
        ink:.84+random()*.15, red:false, time:start.time+t*duration
      })
      // Older wood thickens behind the growing tip.
      if(thickness>.012){
        dots.push({
          x:start.x+dx*t-curve*dy+(random()-.5)*thickness,
          y:start.y+dy*t+curve*dx+(random()-.5)*thickness*.5,
          ink:.83, red:false, time:start.time+t*duration+1+random()*2
        })
      }
    }
    return {x:start.x+dx,y:start.y+dy,time:start.time+duration}
  }
  function needles(tip,radius){
    for(let i=0;i<66;i++){
      const angle=random()*2*PI, r=Math.sqrt(random())
      const u=r*cos(angle)
      dots.push({
        x:tip.x+u*radius,
        y:tip.y+radius*(r*sin(angle)*.42+u*u*.32),
        ink:.43+random()*.55,red:scarlet,
        time:tip.time+.25+r*1.9+random()**3*4
      })
    }
  }
  let trunk={x:0,y:0,time:0}
  const side=random()<.5?-1:1
  for(let i=1;i<=10;i++){
    const t=i/10
    const nextX=lean*t+.062*sin(t*8)
    trunk=shoot(trunk,nextX-trunk.x,-.1,.76,.063-.05*t,.05*sin(i))
    if(i<3)continue
    const dir=i%2?side:-side
    const length=.075+(1-t)*(.32+random()*.34)
    const split=shoot(trunk,dir*length*.64,-.028,1.1+length*1.7,.024,dir*.16)
    const outer=shoot(split,dir*length*.36,-.067,1.05,.015,dir*.14)
    const inner=shoot(split,-dir*.038,-.095,.93,.009,-dir*.12)
    const twig=shoot(outer,dir*.068,-.036,.74,.008,dir*.1)
    needles(inner,.083+random()*.045)
    needles(outer,.102+random()*.033)
    needles(twig,.073+random()*.043)
  }
  needles(trunk,.093)
  dots.sort((a,b)=>a.time-b.time)
  return {x,y,height,dots,pace,delay:height>.2?0:random()*3.8}
}

export function paintScene(canvas,seed){
  const w=canvas.clientWidth, h=canvas.clientHeight
  if(!w || !h)return ()=>{}
  const random=randomStream(seed), noise=noiseField(random)
  const d=2
  canvas.width=w*d
  canvas.height=h*d
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.scale(d,d)
  const size=min(7.5,w/78,h/65), dx=size*.58/w, dy=size*.91/h
  // Rasterize each character once. Moving mist changes ink density, never the grain.
  const atlas=document.createElement('canvas')
  const font=' "Songti SC", "PingFang SC", "Microsoft YaHei", "Noto Serif CJK SC", serif'
  // Order each range by stroke density, from open sky to deep shadow.
  const ascii=".,':;~-+=x*#%8@"
  const symbols=ascii+'一二三川水江流河波浪海潮湖澄瀑'
  const tone=ink=>floor(clamp(ink)*14)
  const cell=Math.ceil(size*d*1.4)
  atlas.width=cell*symbols.length
  atlas.height=cell*2
  const brush=atlas.getContext('2d')
  brush.textAlign='center'
  brush.textBaseline='middle'
  const colors=['#101820','#bd240c']
  colors.forEach((color,row)=>{
    brush.fillStyle=color
    brush.strokeStyle=color
    // Thicken the darkest glyphs to pool ink on nearby ridges.
    for(let i=0;i<symbols.length;i++){
      const x=(i+.5)*cell, y=(row+.5)*cell
      brush.font=i<ascii.length?'bold '+size*d*1.12+'px monospace':'600 '+size*d+'px'+font
      brush.fillText(symbols[i],x,y)
      if(i%15>=10){
        brush.lineWidth=(i%15-9)*size*d*(i<ascii.length ? .018 : .009)
        brush.strokeText(symbols[i],x,y)
      }
    }
  })
  function stamp(target,x,y,ink,red=false,opacity=1){
    if(ink<.065)return
    const s=cell/d
    target.globalAlpha=opacity*min(1,.18+ink*1.22)
    target.drawImage(atlas,tone(ink)*cell,red?cell:0,cell,cell,Math.round(x-s/2),Math.round(y-s/2),s,s)
  }

  // Cache only the visible pixels of each glyph. Composite the whole grid
  // in one upload instead of issuing thousands of tiny canvas draw calls.
  const width=canvas.width, height=canvas.height
  const frame=ctx.createImageData(width,height)
  const pixels=frame.data
  const samples=brush.getImageData(0,0,atlas.width,cell).data
  const glyphs=Array.from(symbols,(_,index)=>{
    const runs=[]
    for(let j=0;j<cell;j++){
      for(let i=0;i<cell;i++){
        const alpha=samples[4*(j*atlas.width+index*cell+i)+3]
        if(alpha)runs.push(i,j,alpha)
      }
    }
    return new Uint16Array(runs)
  })
  function mark(x,y,ink,red=false,opacity=1,rose=false,water=false){
    if(ink<.065)return
    const glyph=glyphs[(water?ascii.length:0)+tone(ink)]
    const left=Math.round(x*width-cell/2), top=Math.round(y*height-cell/2)
    const strength=opacity*min(1,.18+ink*1.22)
    for(let i=0;i<glyph.length;i+=3){
      const px=left+glyph[i], py=top+glyph[i+1]
      if(px<0||px>=width||py<0||py>=height)continue
      const k=(py*width+px)*4
      const alpha=strength*glyph[i+2]
      pixels[k]=rose?216:red?189:16
      pixels[k+1]=rose?71:red?36:24
      pixels[k+2]=rose?103:red?12:32
      pixels[k+3]+=alpha*(1-pixels[k+3]/255)
    }
  }

  const horizon=.72+random()*.045
  const hero=.58+random()*.18
  const peaks=[]
  function peak(x,top,spread,depth,base=horizon){
    peaks.push({x,top,spread,depth,base,offset:random()*110,lean:(random()-.5)*.23})
  }
  for(let i=0;i<6;i++)peak(.16+i*.16+random()*.08,.29+random()*.23,.24,.41)
  peak(hero+.22,.18+random()*.19,.28,.66)
  peak(hero,.055+random()*.1,.31,.92)
  peak(.26+random()*.11,.32+random()*.14,.21,.82)
  peak(.48+random()*.12,.49+random()*.09,.17,.72)

  const shore=x=>min(.86,.91-.31*exp(-((x-.945)**2)/.035)-.042*noise(14*x,42)-.013*noise(58*x,70))
  // Reserve the full-grown silhouette before planting the next tree. On a
  // steep bank two crowns may share x coordinates but still have clear air.
  const trees=[], bounds=[]
  const redGroup=random()
  function plant(x,height,scarlet){
    const tree=pine(random,x,shore(x)+.005,height,scarlet)
    const extent=height*h
    const box={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity}
    for(const dot of tree.dots){
      const px=x*w+dot.x*extent, py=tree.y*h+dot.y*extent
      box.left=min(box.left,px)
      box.right=max(box.right,px)
      box.top=min(box.top,py)
      box.bottom=max(box.bottom,py)
    }
    const gap=max(size*1.65,w*.017)
    if(bounds.some(other=>max(other.left-box.right,box.left-other.right,
      other.top-box.bottom,box.top-other.bottom)<gap))return false
    bounds.push(box)
    trees.push(tree)
    return true
  }
  const anchor=.855+random()*.064
  plant(anchor,min(.21+random()*.06,.24*w/h),redGroup<.22)
  // Give the scarlet pine its own space before filling in the remaining gaps.
  for(const i of [1,3,0,2,4]){
    const x=.615+i*.088+(random()-.5)*.018
    const height=min(.072+random()*.039,.086*w/h)
    const scarlet=i===1 || abs(x-(.62+.35*redGroup))<.085
    for(const scale of [1,.83,.67]){
      if(plant(x,height*scale,scarlet))break
    }
  }
  // Accumulate fully grown glyphs once. Only newly emerging tips need
  // individual opacity updates, even when a whole hillside is growing.
  for(const tree of trees){
    const extent=tree.height*h
    // Thin clustered needles without moving their attachment points.
    const occupied=new Set()
    tree.dots=tree.dots.filter(dot=>{
      const x=Math.round(dot.x*extent/(size*.59))
      const y=Math.round(dot.y*extent/(size*.86))
      const key=x*1024+y
      if(occupied.has(key))return false
      occupied.add(key)
      dot.x=x*size*.59/extent
      dot.y=y*size*.86/extent
      return true
    })
    const sprite=document.createElement('canvas')
    sprite.width=Math.ceil((extent*2+size*2)*d)
    sprite.height=Math.ceil((extent*1.4+size*2)*d)
    const c=sprite.getContext('2d')
    c.scale(d,d)
    const rootX=sprite.width/(2*d), rootY=sprite.height*.9/d
    const left=tree.x*w-rootX, top=tree.y*h-rootY
    let settled=0, previous=-1
    const fade=.42
    tree.draw=seconds=>{
      const age=(seconds-4.65-tree.delay)/tree.pace
      if(age<previous){
        c.clearRect(0,0,sprite.width/d,sprite.height/d)
        settled=0
      }
      previous=age
      if(age<=0)return
      const dots=tree.dots
      while(settled<dots.length && dots[settled].time+fade<=age){
        const dot=dots[settled++]
        stamp(c,rootX+dot.x*extent,rootY+dot.y*extent,dot.ink,dot.red)
      }
      ctx.globalAlpha=1
      ctx.drawImage(sprite,left,top,sprite.width/d,sprite.height/d)
      for(let i=settled;i<dots.length && dots[i].time<age;i++){
        const dot=dots[i]
        const opacity=smooth((age-dot.time)/fade)
        stamp(ctx,tree.x*w+dot.x*extent,tree.y*h+dot.y*extent,dot.ink,dot.red,opacity)
      }
    }
  }
  const land=[],water=[]
  for(let y=0;y<1;y+=dy){
    for(let x=dx/2;x<1;x+=dx){
      const grain=random()
      let ink=0
      for(const p of peaks){
        const t=(y-p.top)/(p.base-p.top)
        if(t<0||t>1)continue
        const u=x-p.x-t*p.lean
        const ridge=u/(p.spread*(.055+t**1.35)) + .21*noise(y*13,p.offset)+.07*noise(y*56,p.offset)
        if(abs(ridge)>1+.09*grain)continue
        const fold=u*32+noise(x*5,y*5)*1.3+noise(x*15,y*12)*.31
        const rock=.73+.21*ridge+.29*noise(fold,p.offset+y*3)+.16*noise(fold*4,y*11)+.28*(grain-.5)
        ink=(rock+.15*abs(ridge))*p.depth*1.48*(1-.79*t**2)
      }
      const bank=shore(x)
      if(x>.585 && y>bank && y<.887+.027*noise(x*9,15)){
        ink=1.02+.27*noise(x*13+y*7,y*4)+.32*(grain-.5)
        land.push({x,y,ink,front:true})
      }else if(y>=horizon){
        // Square water glyphs span two narrow ASCII columns.
        if(floor(x/dx)%2===0)water.push({x,y,grain,phase:noise(x*6,y*310)*4})
      }else if(ink || (y>.16 && y<.67 && grain>.48)){
        // Leave a misty wash behind each crown, fading in as the trees grow.
        let clearing=0
        for(const box of bounds){
          const u=(x*w-(box.left+box.right)/2)/((box.right-box.left)*.68+size)
          const v=(y*h-(box.top+box.bottom)/2)/((box.bottom-box.top)*.68+size)
          clearing=max(clearing,smooth(clamp(1.35-u*u-v*v)))
        }
        land.push({x,y,ink,grain,clearing})
      }
    }
  }
  const sunX=.38+random()*.065, sunY=.15+random()*.065
  const foam=Array.from({length:750},()=>({
    offset:random()*2-1, lift:random()**3, phase:random()*PI*2
  }))
  const ease=t=>smooth(clamp(t))
  // Reveal the disc along a winding front, settling into a regular type grid.
  const radius=min(w,h)*.071
  const sun=[]
  for(let j=-floor(radius/(size*.84));j<=floor(radius/(size*.84));j++){
    for(let i=-floor(radius/(size*.57));i<=floor(radius/(size*.57));i++){
      const x=i*size*.57, y=j*size*.84
      const r=Math.hypot(x,y)/radius
      if(r>1)continue
      const angle=Math.atan2(y,x)
      sun.push({x,y,ink:.69+.28*random()-.09*r,
        delay:.95*r+.14*sin(angle-12*r)*r})
    }
  }
  const flock=[[.09,.29,1],[.15,.245,.78],[.2,.26,.64],[.258,.215,.82],[.135,.323,.58]]
  function drawBirds(seconds){
    ctx.save()
    ctx.fillStyle=colors[0]
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    flock.forEach(([x,y,scale],i)=>{
      const age=seconds-3.1-i*.19
      if(age<=0)return
      const growth=ease(age/1.85)
      const turn=(1-growth)*2*PI+i
      const drift=.024*(1-cos(age*.21))
      const wing=sin(age*1.9+i)*.18
      const unit=min(w*.0085,8)*scale
      ctx.save()
      ctx.translate((x+drift)*w+cos(turn)*(1-growth)*w*.037,
        (y-drift*.3)*h+sin(turn)*(1-growth)*w*.037)
      ctx.rotate(-.17)
      ctx.scale(.35+.65*growth,.35+.65*growth)
      ctx.globalAlpha=.89*growth
      ctx.font='600 '+unit*1.45+'px monospace'
      for(const side of [-1,1]){
        ctx.fillText(side<0?'\\':'/',side*unit*.47,-unit*.25)
        ctx.fillText('~',side*unit*1.29,-unit*(.62+wing))
        ctx.fillText('-',side*unit*2,-unit*(.72+wing*2))
      }
      ctx.restore()
    })
    ctx.restore()
  }
  return seconds=>{
    ctx.clearRect(0,0,w,h)
    pixels.fill(0)
    for(const {x,y,ink,delay} of sun){
      const growth=ease((seconds-delay)/.85)
      if(!growth)continue
      const turn=(1-growth)*PI*.86
      const scale=.4+.6*growth
      mark(sunX+(x*cos(turn)-y*sin(turn))*scale/w,
        sunY+(x*sin(turn)+y*cos(turn))*scale/h,ink,false,.74*growth,true)
    }
    if(seconds<.8)return ctx.putImageData(frame,0,0)

    // Stagger the ridges by distance from the first ripple. Keep the glyphs
    // at full size while their positions unfold away from the waterline.
    const canopy=ease((seconds-5)/8)
    if(seconds>1.1)for(const {x,y,ink,front,grain,clearing} of land){
      const delay=abs(x-.5)*2.25+(front ? .82 : 0)
      const rise=ease((seconds-1.1-delay)/2.65)
      const opacity=ease((rise-abs(horizon-y)*.52)/.45)
      if(!opacity)continue
      const level=horizon+(y-horizon)*(.45+.55*rise)
      if(front){mark(x,level,ink,false,opacity);continue}
      const wind=x-seconds*.012
      const mist=noise(wind*4,y*19)+.36*noise(wind*11,y*51)
      const veil=clamp(.27+mist*.81+.18*sin(y*32+wind*3))
      if(ink)mark(x,level,ink*(1-.49*veil),false,opacity*(1-.82*canopy*clearing))
      else if(veil>.65)mark(x,level,(veil-.65)*grain*.62,false,opacity)
    }
    for(const {x,y,grain,phase} of water){
      const depth=(y-horizon)/(1-horizon)
      const spread=ease((seconds-1-abs(x-.5)*2-depth*.8)/1.8)
      if(!spread)continue
      const wave=sin(x*38+phase+y*350-seconds*1.04)+.58*sin(x*16-y*223+seconds*.59)
      const light=abs(x-sunX+.043*sin(phase+seconds*.43))<.023+depth*.052
      const ink=(wave*.31+.23*grain-.092)*(light?1.54:1)
      mark(x,horizon+(y-horizon)*spread,ink,light,spread,false,true)
    }

    if(seconds<4.4){
      const width=.025+.49*ease((seconds-.8)/2.9)
      const strength=ease((seconds-.8)/.85)*(1-ease((seconds-1.8)/2.6))
      for(const {offset,lift,phase} of foam){
        const x=.5+offset*width
        const crest=sin(x*65+seconds*3)*.006+sin(phase+seconds*2)*.008
        const y=horizon+crest-lift*.052*(1-abs(offset))*(.6+.4*sin(phase+seconds))
        mark(x,y,.24+.3*(1-lift),false,strength*.68,false,true)
      }
    }
    ctx.putImageData(frame,0,0)
    drawBirds(seconds)
    for(const tree of trees)tree.draw(seconds)
  }
}
