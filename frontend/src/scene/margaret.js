import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { sin, cos, PI, exp, sqrt } = Math
const v = (x,y,z) => new T.Vector3(x,y,z)
const gauss = (x,y,w,h) => exp(-((x/w)**2 + (y/h)**2))
const color = hex => new T.Color(hex)
const material = (hex, props) => new T.MeshStandardMaterial({color:hex, roughness:.74, ...props})

function put(parent, object, x=0, y=0, z=0) {
  object.position.set(x,y,z)
  parent.add(object)
  return object
}
function group(parent,...xyz) { return put(parent,new T.Group(),...xyz) }
function mesh(parent,geometry,mat,...xyz) {
  const obj = put(parent,new T.Mesh(geometry,mat),...xyz)
  obj.castShadow = obj.receiveShadow = true
  return obj
}
function oval(parent,mat,x,y,z,w,h,d,detail=32) {
  const item = mesh(parent,new T.SphereGeometry(1,detail,Math.ceil(detail*.75)),mat,x,y,z)
  item.scale.set(w,h,d)
  return item
}
// Sweep a section along a spline, varying its radius to taper individual locks and features.
function sweep(parent,mat,points,radius,steps=32,sides=10) {
  const curve = new T.CatmullRomCurve3(points.map(p=>v(...p)))
  const geo = new T.TubeGeometry(curve,steps,1,sides,false)
  const attr = geo.attributes.position
  const normal = geo.attributes.normal
  for (let i=0;i<=steps;i++) {
    const t=i/steps, c=curve.getPointAt(t), r=typeof radius==='function'?radius(t):radius
    for(let j=0;j<=sides;j++){
      const k=i*(sides+1)+j
      attr.setXYZ(k,c.x+r*normal.getX(k),c.y+r*normal.getY(k),c.z+r*normal.getZ(k))
    }
  }
  geo.computeVertexNormals()
  return mesh(parent,geo,mat)
}

function faceDepth(x,y) {
  const a=Math.abs(x)
  const base=.89*sqrt(Math.max(0,1-(x/.95)**2-(y/1.12)**2))
  return base + .075*gauss(a-.45,y+.23,.27,.22) - .07*gauss(a-.36,y-.02,.23,.15)
    +.085*gauss(x,y+.55,.42,.31)+.11*gauss(x,y+.89,.32,.16)
    +.17*gauss(x,y+.07,.102,.32)+.225*gauss(x,y+.259,.146,.137)
    +.093*gauss(a-.14,y+.294,.07,.068)
}
function sculpt(parent) {
  const geo=new T.SphereGeometry(1,180,144)
  const pos=geo.attributes.position
  const colors=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)*.95,y=pos.getY(i)*1.12,z=pos.getZ(i)
    const a=Math.abs(x)
    const c=color('#f4bb96')
    if(z>0) {
      const blush=gauss(a-.52,y+.255,.23,.18)*.8+gauss(x,y+.258,.154,.115)*.53
      const shade=.32*gauss(a-.36,y-.017,.267,.175)+.22*gauss(x,y+.347,.18,.038)+.21*gauss(x,y+.69,.16,.055)
      c.lerp(color('#db6653'),blush).lerp(color('#86382c'),shade)
    }
    c.multiplyScalar(.76+.24*Math.max(0,z))
    colors.push(c.r,c.g,c.b)
    pos.setXYZ(i,x,y,z>0?faceDepth(x,y):z*.94)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  mesh(parent,geo,material('white',{vertexColors:true}))
}

function hairstyle(head) {
  const silver=material('#e1dcd2'), white=material('#faf3e6'), shadow=material('#bab5b0')
  oval(head,shadow,0,.31,-.29,1.078,1.115,.89,56)
  oval(head,silver,.075,1.24,-.46,.646,.512,.52,48)
  for (let i=0;i<9;i++) {
    const a=PI*2*i/9
    const roll=oval(head,i%3?silver:white,.075+.394*cos(a),1.24+.288*sin(a),-.405,.27,.26,.41)
    roll.rotation.z=a
  }
  for (const side of [-1,1]) {
    const left=side<0
    const points=left?[[.21,1.03,.47],[-.07,.976,.635],[-.48,.839,.59],[-.8,.66,.38],[-.94,.31,.126],[-.9,-.12,-.17]]
      :[[.117,1.05,.48],[.415,.93,.58],[.705,.725,.475],[.866,.53,.29],[.943,.23,.095],[.85,-.12,-.21]]
    for(let i=0;i<6;i++) {
      const p=points.map(([x,y,z],j)=>[x+side*i*.017,y+.061*i,z-i*.09])
      sweep(head,i===0?white:silver,p,t=>.014+(.192+i*.011)*sin(PI*t)**.46,40,18)
    }
    for(let i=0;i<16;i++) {
      const u=i/16
      const p=points.map(([x,y,z],j)=>[x+side*(.02+u*.18),y+u*.32-.107,z+.145-u*.28])
      sweep(head,i%3===1?shadow:white,p,t=>.012*sin(PI*t),24,5)
    }
    const sideburn=oval(head,silver,side*.88,.204,.084,.136,.39,.26)
    sideburn.rotation.z=-side*.16
  }
}

function features(head) {
  const pearl=material('#fff2d3',{roughness:.27})
  const metal=material('#9b5f30',{roughness:.3,metalness:.28})
  const rim=material('#59372a',{roughness:.36})
  const wrinkle=material('#ce8668')
  const eyelash=material('#48291f')
  const eyes=[], brows=[]
  for (const s of [-1,1]){
    oval(head,material('#eaa681'),s*.923,-.162,-.003,.163,.244,.122)
    oval(head,material('#ce8063'),s*.977,-.153,.095,.071,.128,.032)
    oval(head,metal,s*.968,-.353,.081,.087,.087,.066)
    oval(head,pearl,s*.968,-.355,.119,.076,.076,.068)
    const eye=group(head,s*.357,.012,.784)
    eye.rotation.y=s*.32
    oval(eye,material('#fff4df'),0,0,0,.182,.134,.094)
    const pupil=group(eye,0,0,.075)
    oval(pupil,eyelash,0,0,0,.108,.119,.034)
    oval(pupil,material('#735338'),0,-.007,.013,.097,.107,.032)
    oval(pupil,material('#211713',{roughness:.26}),0,.006,.029,.076,.09,.03)
    const shine=new T.MeshBasicMaterial({color:0xfffef6})
    oval(pupil,shine,.031,.059,.059,.026,.026,.011,14)
    oval(pupil,shine,-.043,-.036,.057,.011,.011,.007,12)
    sweep(eye,eyelash,[[-.185,0,.016],[-.108,.109,.044],[0,.135,.032],[.115,.111,.04],[.189,.006,.018]],t=>.006+.013*sin(t*PI))
    eyes.push({eye,pupil})
    const brow=group(head,.365*s,.352,.801)
    brow.rotation.y=s*.41
    sweep(brow,material('#87736a'),[[-s*.18,-.035,.028],[-s*.082,.02,.043],[s*.056,.028,.024],[s*.18,-.023,-.008]],t=>.007+.029*sin(PI*t)**.56)
    brows.push(brow)
    for (const [x,y,w,dy] of [[.354,-.167,.14,-.028],[.608,.011,.07,.026],[.608,-.036,.057,-.016],[.287,-.524,.04,-.077]]) {
      const pts=Array.from({length:9},(_,i)=>{
        const t=i/4-1, a=(x+w*t)*s, b=y+dy*(x===.354?1-t*t:t)
        return [a,b,faceDepth(a,b)+.003]
      })
      sweep(head,wrinkle,pts,t=>.006*sin(PI*t),12,6)
    }
    oval(head,material('#a15242'),.109*s,-.319,faceDepth(.109,-.319),.035,.015,.01).rotation.y=s*.5
    const glasses=group(head,s*.387,-.018,.981)
    glasses.rotation.y=s*.185
    const lens=mesh(glasses,new T.TorusGeometry(.326,.019,12,80),rim)
    lens.scale.y=.876
    const glass=oval(glasses,material('#e6fcf9',{transparent:true,opacity:.066,depthWrite:false,roughness:.15}),0,0,0,.316,.278,.013)
    glass.castShadow=false
    oval(glasses,metal,s*.332,.044,0,.047,.029,.029)
    sweep(head,metal,[[s*.72,.027,.914],[s*.82,.044,.82],[s*.95,.072,.255],[s*.98,.034,-.017]],.016)
    for(let i=0;i<6;i++){
      const x=(.54+.077*cos(i*4.4)+i*.009)*s, y=-.26+.055*sin(i*2.1)
      oval(head,material('#d28464'),x,y,faceDepth(x,y),.009,.009,.007,8)
    }
  }
  sweep(head,metal,[[-.073,.01,1.043],[0,.055,1.064],[.073,.01,1.043]],.019)
  for(const y of [.455,.513]){
    const pts=Array.from({length:11},(_,i)=>{const x=(i-5)*.054,b=y+.02*(x/.27)**2;return [x,b,faceDepth(x,b)]})
    sweep(head,material('#df9d7d'),pts,t=>.005*sin(t*PI))
  }
  const mouth=group(head,0,-.553,faceDepth(0,-.553)+.006)
  const inside=oval(mouth,material('#5a2927'),0,0,0,.18,.018,.013)
  const lips=[-1,1].map(s=>sweep(mouth,material(s>0?'#ac4c47':'#ce7565'),
    [[-.261,.068,-.067],[-.13,.013+s*.017,-.013],[0,s*.02,.007],[.13,.013+s*.017,-.013],[.261,.068,-.067]],
    t=>.003+(s>0?.021:.026)*sin(PI*t),32))
  return {eyes,brows,inside,lips,mouth}
}

function knit(hex) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#a2a2a2'
  ctx.fillRect(0,0,128,128)
  for(let y=-1;y<=8;y++)for(let x=0;x<8;x++)for(const dir of [-1,1]){
    ctx.lineWidth=5
    ctx.lineCap='round'
    ctx.strokeStyle=dir===1?'#777':'#ddd'
    ctx.beginPath()
    ctx.moveTo(x*16+8,y*16)
    ctx.lineTo(x*16+8+dir*5,y*16-14)
    ctx.stroke()
  }
  const bumpMap=new T.CanvasTexture(canvas)
  bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping
  bumpMap.repeat.set(18,9)
  const fabric=document.createElement('canvas')
  fabric.width=fabric.height=128
  const tex=fabric.getContext('2d')
  tex.fillStyle='#ffffff'
  tex.fillRect(0,0,128,128)
  tex.globalAlpha=.135
  tex.drawImage(canvas,0,0)
  const map=new T.CanvasTexture(fabric)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.copy(bumpMap.repeat)
  return material(hex,{map,bumpMap,bumpScale:.06})
}

function attire(root) {
  const seat=knit('#95a498')
  const back=mesh(root,new RoundedBoxGeometry(4.65,3.87,.91,7,.451),seat,0,-2.04,-1.25)
  back.rotation.x=-.11
  const torso=group(root)
  const wool=knit('#547a6b'), trim=material('#749285'), ivory=knit('#fff5e6')
  oval(torso,material('#e2a080'),0,-1.15,-.147,.43,.662,.44)
  oval(torso,ivory,0,-2.54,-.055,1.49,1.25,.84,56)
  for (const s of [-1,1]){
    const side=oval(torso,wool,s*.9,-2.73,-.02,.795,1.46,.838,48)
    side.rotation.z=s*.33
    const arm=oval(torso,wool,s*1.536,-2.82,-.043,.55,1.255,.652,40)
    arm.rotation.z=s*.318
    sweep(torso,trim,[[s*.39,-1.353,.156],[s*.615,-1.484,.45],[s*.48,-1.77,.675],[s*.242,-2.39,.79],[s*.117,-3.38,.694]],t=>.043+.03*sin(t*PI))
    sweep(torso,ivory,[[s*.4,-1.209,-.172],[s*.49,-1.25,.18],[s*.35,-1.404,.445],[-s*.054,-1.476,.487]],.112)
  }
  for (const s of [-1, 1]) {
    sweep(root,material('#afbaaa'),[[s*2.094,-3,-.786],[s*2.094,-.838,-.786],[s*1.98,-.532,-.79],[s*1.67,-.35,-.816],[0,-.35,-.814]],.018)
  }
  const gold=material('#bb883d',{metalness:.35,roughness:.31})
  const pearl=material('#fcf2da',{roughness:.27})
  const chain=[]
  for(let i=0;i<=24;i++){
    const t=(i-12)/12
    const p=[.565*t,-1.922+.603*t*t,.766-.544*t*t]
    chain.push(p)
    if(i%2===0)oval(torso,pearl,...p,.041,.041,.041,14)
  }
  sweep(torso,gold,chain,.009)
  oval(torso,gold,0,-2.03,.792,.086,.109,.03)
  oval(torso,material('#427366'),0,-2.03,.817,.065,.087,.018)
  return torso
}

export function createMargaret(scene) {
  const torso=attire(scene)
  const head=group(torso)
  sculpt(head)
  hairstyle(head)
  const {eyes,brows,inside,lips,mouth}=features(head)
  const follow=T.MathUtils.damp
  let open=0
  return function pose({time:t,dt,phase,mood,pointer,beat,still}) {
    const attentive=phase==='listening', talking=phase==='speaking', thinking=phase==='processing'
    const guarded=mood==='guarded', comfortable=mood==='reassured'
    const breathe=still?0:sin(t*1.64)
    torso.position.y=.018*breathe
    head.position.z=follow(head.position.z,attentive?.17:guarded?-.09:0,4,dt)
    head.rotation.y=follow(head.rotation.y,pointer.x*.115+(thinking?-.135:guarded?.075:0)+.014*breathe,4,dt)
    head.rotation.z=follow(head.rotation.z,attentive?-.095:thinking?.052:guarded?.03:-.054+.016*breathe,3,dt)
    const nod=attentive?Math.max(0,sin(t*1.93))**6*.078:0
    head.rotation.x=follow(head.rotation.x,.006+nod+pointer.y*.06+(talking?.025*sin(t*5):0),5,dt)
    const blink=still?1:1-.97*Math.max(0,cos(t*1.54+1))**300
    eyes.forEach(({eye,pupil},i)=>{
      eye.scale.y=blink*(guarded?.74:.884)
      pupil.position.x=follow(pupil.position.x,(i?-.022:.022)+pointer.x*.024+(thinking?-.044:0),9,dt)
      pupil.position.y=follow(pupil.position.y,(thinking?-.017:0)-pointer.y*.022,9,dt)
      brows[i].position.y=follow(brows[i].position.y,.352+(attentive?.039:guarded?-.029:0)+.008*breathe,6,dt)
      brows[i].rotation.z=follow(brows[i].rotation.z,(i?1:-1)*(guarded?-.2:attentive?-.11:0),5,dt)
    })
    open=follow(open,talking?(.36+.28*sin(t*18)+.12*sin(t*27)+beat*.23):0,20,dt)
    inside.scale.y=.009+open*.073
    inside.position.y=-open*.021
    lips[0].position.y=-open*.092
    lips[1].position.y=open*.042
    mouth.scale.x=follow(mouth.scale.x,guarded?.75:comfortable?1.12:1,5,dt)
    mouth.scale.y=follow(mouth.scale.y,guarded?.52:comfortable?1.18:1,5,dt)
  }
}
