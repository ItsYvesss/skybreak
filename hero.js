// SKYBREAK • articulated portrait, in the original cover's 1672 × 941 space.
// Each piece is painted once. Only the compositor moves the joints afterwards.
;(()=>{
 const stage=document.getElementById('hero')
 if(!window.CSS?.supports('selector(:has(*))')||!stage.animate||!window.Path2D||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const backArm='M855 402 Q764 376 729 408 L740 351 758 304 769 287 817 298 Q866 325 866 307 Q866 295 822 274 L816 256 835 226 Q902 204 874 200 L820 215 Q852 176 833 177 L785 222 Q785 181 763 211 L749 233 729 248 695 290 Q655 326 628 360 Q608 397 598 429 Q597 445 648 473 Q739 540 787 533 L813 480Z'
 const core='M451 941 Q477 845 604 861 Q565 847 582 786 L641 763 672 720 736 703 730 668 760 638 771 547 812 469 Q854 368 905 399 L970 379 1005 277 1091 275 1135 313 Q1220 242 1336 281 L1306 441 1264 564 1189 674 1100 773 1093 822 1050 843 1092 880 1061 916 1085 941Z'
 const reach='M1180 306 Q1235 253 1269 263 Q1325 185 1382 195 L1419 206 Q1435 79 1477 112 Q1491 130 1476 194 L1520 202 Q1565 160 1622 132 Q1652 120 1660 147 L1592 244 1672 249 1672 414 Q1632 399 1598 352 L1550 364 1480 360 1423 402 Q1341 526 1321 482 Q1316 472 1351 416 L1313 418 Q1244 499 1150 476 L1108 397Z'
 const orb='M1480 -10 Q1470 103 1572 150 L1620 126 1643 126 1660 141 1680 132 1680 -10Z'
 const face='M984 269 L970 232 1004 150 1101 104 1165 118 1206 203 1193 260 1130 312 1110 332 1008 294Z'
 const crown='M974 162 Q948 137 925 114 L970 123 949 95 975 104 Q961 60 981 58 Q959 92 1015 85 Q996 71 1028 69 L1000 50 1028 57 1020 36 Q1032 65 1061 61 L1099 78 Q1069 23 1091 22 Q1081 49 1139 71 L1144 94 Q1144 56 1162 53 Q1139 68 1174 109 Q1194 88 1170 79 L1195 90 Q1193 63 1175 57 Q1198 59 1215 133 L1174 180 1142 148 Q1100 130 1048 164 L1002 213Z'
 const back='M1031 126 Q968 90 935 118 L924 102 Q918 118 945 131 Q893 128 890 116 Q890 129 917 137 L898 161 943 145 926 174 963 160 Q911 201 889 173 L908 198 882 212 918 199 942 212 904 233 922 230 898 254 878 248 905 257 903 276 926 249 970 237 1044 158Z'
 const nape='M1029 177 L975 189 Q941 206 899 248 L942 234 913 263 945 251 Q919 298 902 292 L933 290 929 312 950 284 969 279 944 319 961 314 949 343 971 323 976 350 1003 282 985 268 988 241 1025 218Z'
 const temple='M1142 141 L1197 102 Q1206 139 1219 131 L1207 169 Q1242 177 1242 136 L1249 163 1227 193 1205 187 1228 205 1203 198 Q1236 234 1248 201 Q1247 233 1219 225 L1240 244 1210 231 1232 265 1204 249 1200 275 1170 284 Q1192 228 1171 195 L1185 199 Q1193 150 1148 165Z'
 const fringe='M976 221 Q1015 148 1109 127 Q1050 147 1018 214 L1025 236 1005 218 976 245 989 216Z'
 const parts=[orb,backArm,core,reach,face,crown,back,nape,temple,fringe]
 const box=(parent,id)=>{
  const el=document.createElement('div');el.className=id;parent.append(el);return el
 }
 function joint(parent,id,x,y){
  const el=box(parent,id)
  el.style.transformOrigin=x/16.72+'% '+y/9.41+'%'
  return el
 }
 function piece(parent,d,x,y,w,h,base=false){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  el.style.cssText='left:'+x/16.72+'%;top:'+y/9.41+'%;width:'+w/16.72+'%;height:'+h/9.41+'%'
  const ctx=el.getContext('2d')
  ctx.translate(-x,-y)
  if(!base){ctx.save();ctx.clip(new Path2D(d))}
  ctx.drawImage(aceArt,0,0,1672,941)
  if(base){
   // Fill the space behind the moving silhouette, including the edges
   // formerly covered by the outer hair, jersey and fingers.
   ctx.globalCompositeOperation='destination-out'
   ctx.lineJoin='round';ctx.lineWidth=10
   ctx.shadowColor='#000';ctx.shadowBlur=10
   for(const shape of parts){const p=new Path2D(shape);ctx.fill(p);ctx.stroke(p)}
  }
  if(base){
   ctx.shadowBlur=0
   ctx.globalCompositeOperation='destination-over'
   const g=ctx.createLinearGradient(0,0,0,941)
   g.addColorStop(0,'#203142');g.addColorStop(.46,'#112333');g.addColorStop(1,'#102837')
   ctx.fillStyle=g;ctx.fillRect(0,0,1672,941)
  }
  if(!base)ctx.restore()
  parent.append(el)
  return ctx
 }
 function draw(){
  if(!aceArt.naturalWidth)return
  const root=box(stage,'depth')
  const sky=piece(root,null,0,0,1672,941,true)
  sky.globalCompositeOperation='source-over'
  const halo=sky.createRadialGradient(1061,184,170,1061,184,269)
  halo.addColorStop(0,'#23374b');halo.addColorStop(.42,'#213447ed');halo.addColorStop(1,'#23374b00')
  sky.fillStyle=halo;sky.fillRect(786,0,562,460)
  const sphere=joint(root,'orbit',1600,30)
  const ball=piece(sphere,orb,1476,0,196,200)
  ball.globalCompositeOperation='destination-over';ball.fillStyle='#a8700c';ball.strokeStyle='#121f4a';ball.lineWidth=9
  ball.beginPath();ball.arc(1651,-3,164,0,Math.PI*2);ball.fill();ball.stroke()
  const body=joint(root,'breath',866,918)
  piece(joint(body,'windup',853,458),backArm,596,168,289,376)
  const chest=piece(body,core,441,260,914,681)
  chest.fillStyle='#3f2320';chest.fill(new Path2D('M802 418 L834 405 830 463 805 484 786 462Z'))
  // All hair pivots are inside the skull so roots stay attached during gusts.
  const head=joint(body,'focus',1052,310)
  piece(joint(head,'hair nape',998,230),nape,889,164,153,196)
  piece(joint(head,'hair fan',1028,158),back,875,90,181,187)
  piece(head,face,956,100,259,244)
  piece(joint(head,'hair side',1174,174),temple,1138,93,117,201)
  piece(joint(head,'hair topLocks',1090,145),crown,915,16,308,204)
  piece(joint(head,'hair bangs',1066,144),fringe,970,122,150,132)
  piece(joint(body,'reach',1170,378),reach,1100,89,572,415)
  const wind=box(root,'wind')
  for(let i=0;i<18;i++){
   const spark=box(wind,'spark')
   spark.style.cssText='left:'+(40+i*37%69)+'%;top:'+(i*53%111)+'%;animation-duration:'+(2.1+i%6*.34)+'s;animation-delay:-'+(i*.73)+'s'
  }
  stage.classList.add('ready')
 }
 if(aceArt.complete)draw()
 else aceArt.addEventListener('load',draw,{once:true})
})()
