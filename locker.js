// Locker room idle pose, rigged in the original 1774 × 887 coordinate system.
// Cache the joint surfaces once. Only their transforms change during playback.
const mountLocker=(()=>{
 if(!window.Path2D||!window.matchMedia)return ()=>{}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const image=new Image()
 image.src='room.webp'
 let rig
 function prepare(){
  if(rig||!image.naturalWidth||reduce.matches)return
  const root=document.createElement('div')
  root.className='lockerRig'
  root.setAttribute('aria-hidden','true')
  function joint(parent,name,x,y){
   const el=document.createElement('div')
   el.className=name
   el.style.transformOrigin=x/17.74+'% '+y/8.87+'%'
   parent.append(el)
   return el
  }
  function surface(parent,x,y,w,h){
   const canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   canvas.style.cssText='left:'+x/17.74+'%;top:'+y/8.87+'%;width:'+w/17.74+'%;height:'+h/8.87+'%'
   parent.append(canvas)
   const ctx=canvas.getContext('2d')
   ctx.translate(-x,-y)
   return ctx
  }
  function cut(parent,path,...bounds){
   const ctx=surface(parent,...bounds)
   ctx.save()
   ctx.clip(new Path2D(path))
   ctx.drawImage(image,0,0,1774,887)
   ctx.restore()
   return ctx
  }
  const jersey='M725 761 Q740 742 739 712 Q710 720 690 696 Q593 581 582 544 Q557 517 566 504 Q602 453 626 406 L623 402 Q638 380 657 363 L664 343 Q678 328 689 312 Q713 274 745 276 L770 275 812 264 825 256 839 253 851 243 848 193 931 167 938 247 Q962 254 975 266 Q1008 284 1049 291 Q1097 299 1104 387 L1136 450 1130 457 Q1139 497 1161 528 Q1192 571 1180 666 L1172 753 1177 769 1169 800 1169 850 1141 889 1090 889 1097 878 1093 875 1095 846 1100 815 1110 792 1129 771 Q1135 739 1125 693 Q1092 725 1051 715 L1059 771 Q917 794 774 707 L737 738Z M648 513 Q660 488 692 465 L711 471 733 439 764 545 771 579 757 610 765 627 Q757 646 723 653 Q690 623 670 562Z M1033 460 L1052 496 1063 495 Q1091 533 1101 552 Q1056 536 1020 562 L1023 503Z'
  // Use even-odd winding for the empty spaces inside the bent arms.
  const outline=new Path2D(jersey)
  const sky='M760 124L795 84 770 67 841 22 894 18 966 62 979 122 967 172 944 217 859 251 793 191Z'
  const backdrop=surface(root,545,0,660,887)
  // Remove the old silhouette from just behind the moving edges. Extend the
  // nearest exposed strip of wall or window, leaving the rest of the room still.
  backdrop.fillStyle='#281e1a'
  backdrop.fill(outline,'evenodd')
  const pixels=backdrop.getImageData(0,0,660,887)
  const mask=new Uint32Array(pixels.data.buffer)
  backdrop.drawImage(image,0,0)
  const bg=backdrop.getImageData(0,0,660,887)
  const rgba=new Uint32Array(bg.data.buffer)
  const source=rgba.slice()
  for(let i=0;i<mask.length;i++){
   if(!mask[i])continue
   for(let d=2;d<=17;d+=2){
    let k=i-d
    if(mask[k])k=i+d
    if(mask[k])k=i-660*d
    if(mask[k]||k<0)k=i+660*d
    if(k<mask.length&&!mask[k]){rgba[i]=source[k];break}
   }
  }
  backdrop.putImageData(bg,0,0)
  // The head turns in front of the neck and the sunlit window.
  const light=document.createElement('canvas')
  light.width=302;light.height=283
  const pane=light.getContext('2d')
  pane.translate(-720,0)
  pane.shadowBlur=22;pane.shadowColor='black'
  pane.fill(new Path2D(sky))
  pane.shadowBlur=0
  pane.globalCompositeOperation='source-in'
  pane.drawImage(image,977,0,110,283,720,0,302,283)
  backdrop.drawImage(light,720,0)
  const torso=joint(root,'torsoIdle',887,760)
  const body=surface(torso,550,158,650,729)
  body.save();body.clip(outline,'evenodd');body.drawImage(image,0,0);body.restore()
  // Keep the neck in shadow underneath the jaw as it turns.
  body.fillStyle='#75381d'
  body.fill(new Path2D('M850 184L929 168 928 201 886 240 855 216Z'))
  const head=joint(torso,'nodIdle',892,219)
  const scalp='M809 123 Q818 57 872 56 Q933 47 941 125 L951 146 Q951 173 931 177 Q928 197 911 212 L898 228 882 231 Q854 220 837 198 L821 189 Q807 180 809 123Z'
  const face=cut(head,scalp,796,45,170,196)
  // Hidden roots behind the fringe.
  face.fillStyle='#cf723e'
  face.fill(new Path2D('M861 101L868 104 878 148 864 141Z'))
  const hair=[
   ['napeL',836,166,'M826 125 L797 138 804 167 793 187 813 177 808 198 822 188 824 207 838 207 827 222 837 219 838 232 845 217 853 234 846 205 829 184Z'],
   ['napeR',930,153,'M936 118 L959 140 961 168 952 164 956 186 945 182 951 203 940 197 945 215 935 209 938 223 930 208 932 175 Q952 158 943 135Z'],
   ['sweepL',853,104,'M867 66 Q826 62 796 94 L780 127 761 129 Q771 140 791 139 L777 158 792 147 771 162 796 168 786 180 805 171 797 187 814 167 824 185 816 159 835 147 842 102Z'],
   ['sweepR',908,97,'M894 62L938 52 947 75 960 78 951 84 958 94 976 89 965 106 957 106 966 112 974 107 968 117 981 114 967 127 957 128 976 146 952 140 956 147 936 131 924 138 915 107Z'],
   ['crownL',864,85,'M883 79 Q855 85 833 100 L805 102 793 114 767 109 787 103 798 90 788 88 774 66 Q797 81 807 67 L799 65 803 47 813 57 826 51 839 35 863 38 851 23 878 36Z'],
   ['crownR',887,83,'M879 90 Q909 59 942 96 L936 78 953 88 944 76 963 67 943 67 937 54 929 51 939 34 917 45 921 36 903 39 900 31 895 44 892 29 877 19 883 34 855 30 858 51Z'],
   ['crestWind',873,78,'M885 83 Q874 61 836 73 L812 68 837 60 Q816 45 835 24 Q823 51 849 47 L869 42 853 23 877 38 881 57Z'],
   ['templeWind',892,87,'M881 85 Q900 56 935 91 L946 104 913 92 Q938 112 922 161 L918 126 906 107 909 123 896 95 894 103Z'],
   ['bangWind',870,83,'M876 83 Q858 61 828 101 L818 149 835 129 837 146 847 110 861 140 861 128 884 157 Q866 122 871 107Z']
  ]
  for(const [name,x,y,path] of hair){
   const lock=joint(head,'locks '+name,x,y)
   cut(lock,path,755,14,233,224)
  }
  const lids=surface(joint(head,'blinkIdle',871,148),818,119,110,52)
  const eyes=[['M828 153 Q846 147 862 152 L858 163 833 164Z','M828 153 Q843 162 861 154 Q845 166 832 158Z'],['M887 144 Q897 134 916 132 L914 143 891 151Z','M887 145 Q909 141 917 132 L913 140 Q900 147 887 145Z']]
  for(const [lid,line] of eyes){
   lids.fillStyle='#bd6937';lids.fill(new Path2D(lid))
   lids.fillStyle='#261419';lids.fill(new Path2D(line))
  }
  rig=root
 }
 image.addEventListener('load',()=>{if(window.requestIdleCallback)requestIdleCallback(prepare);else setTimeout(prepare,80)},{once:true})
 return scene=>{
  function attach(){
   if(!scene.isConnected||reduce.matches)return
   prepare()
   if(rig)scene.append(rig)
  }
  if(image.complete)attach()
  else image.addEventListener('load',attach,{once:true})
 }
})()
