(() => {
const get=id=>document.getElementById(id)
const plates=[['A','The original 11 m walk passes east of the courtyard.'],['X','The extra strip of planting cuts off the old walk. The blue room still occupies the west passage.'],['B','The supply room moves one metre west. A 13 m route opens beside it.']]
function show(i) {
 document.querySelectorAll('.view button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 document.querySelectorAll('.plate img').forEach((b,k)=>b.hidden=k!==i)
 get('caption').textContent=plates[i][1]
}
document.querySelectorAll('.view button').forEach((b,i)=>b.onclick=()=>show(i))
const board=get('board'),msg=get('msg')
function layout(u,v){
 const walls=Array(96).fill('')
 function rect(x,y,w,h,n){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)walls[12*j+i]=n}
 rect(0,0,3,3,'Gallery');rect(0,5,3,3,'Workshop');rect(9,0,3,4,'Reading');rect(4,2,5,4,'Court')
 walls[6]='Exit';walls[90]='Entry'
 if (u>10||v>6||u<0||v<0)return {error:'The room would extend beyond the site.'}
 for(let j=v;j<v+2;j++)for(let i=u;i<u+2;i++)if(walls[j*12+i])return {error:'That move overlaps '+walls[j*12+i].toLowerCase()+' space.'}
 rect(u,v,2,2,'Supply')
 let q=[[90]],seen=new Set([90]),path=[]
 while(q.length){
  let p=q.shift(),i=p[p.length-1]
  if(i===6){path=p;break}
  for(let j of [i-1,i-12,i+1,i+12]){
   if(j<0||j>95||Math.abs(j%12-i%12)>1||seen.has(j)||walls[j]&&j!==6)continue
   seen.add(j);q.push([...p,j])
  }
 }
 return {walls,path,move:Math.abs(u-2)+Math.abs(v-3)}
}
function attempt(u,v) {
 const a=layout(u,v)
 if(a.error){msg.textContent=a.error+' The drawing keeps your previous position.';return}
 target=[u,v]
 const pts=a.path.map(i=>[i%12+.5,Math.floor(i/12)+.5].join(',')).join(' ')
 let parts=a.walls.map((n,i)=>'<rect x="'+i%12+'" y="'+Math.floor(i/12)+'" width="1" height="1" fill="'+({Court:i%12===8?'#bdd16a':'#ced7a9',Supply:'#173b76',Gallery:'#dcd3c3',Workshop:'#dcd3c3',Reading:'#dcd3c3'}[n]||'#fdfaf3')+'" stroke="#142033" stroke-opacity=".12" stroke-width=".025"/>').join('')
 for(let [x,y,n] of [[1.5,1.5,'Gallery'],[1.5,6.5,'Workshop'],[10.5,2,'Reading'],[6.5,4,'Court'],[u+1,v+1,'Supply']])
  parts+='<text x="'+x+'" y="'+(y+.105)+'" font-size=".315" text-anchor="middle" font-weight="bold" fill="'+(n==='Supply'?'white':'#1d2b32')+'">'+n+'</text>'
 if(pts)parts+='<polyline points="'+pts+'" fill="none" stroke="#e83715" stroke-linejoin="round" stroke-width=".135"/>'
 for(let y of [.5,7.5])parts+='<circle cx="6.5" cy="'+y+'" r=".21" fill="#ef4222"/>'
 board.innerHTML=parts
 msg.textContent=!a.path.length?'No through route. Find a gap on the west side.':(a.move===1?'Solved. One metre west is the smallest move.':'A route works, but a smaller move exists.')+' The shortest walk here is '+(a.path.length-1)+' m.'
}
board.onclick=e=>{let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());attempt(Math.floor(p.x),Math.floor(p.y))}
get('reset').onclick=()=>attempt(2,3)
get('reveal').onclick=()=>attempt(1,3)
let target=[2,3]
board.onkeydown=e=>{
 let delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
 if(!delta)return
 e.preventDefault();attempt(target[0]+delta[0],target[1]+delta[1])
}

attempt(2,3)
const doorText=['The door is closed. The orange route is clear.','At 45°, the door crosses the centre of the route.','At 90°, the door reaches almost to the planting.']
const setDoor=i=>{
 document.querySelectorAll('.door .swing').forEach((e,k)=>e.hidden=k!==i)
 document.querySelectorAll('.door button').forEach((e,k)=>e.setAttribute('aria-pressed',i===k))
 get('swingcap').textContent=doorText[i]
}
document.querySelectorAll('.door button').forEach((e,i)=>e.onclick=()=>setDoor(i))
setDoor(0)

show(1)
})()
