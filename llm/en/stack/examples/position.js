function rotate([x,y],position){
 const theta=position*Math.PI/6,c=Math.cos(theta),s=Math.sin(theta)
 return [x*c-y*s,x*s+y*c]
}
const q=[1,0],k=[1,0] // Also try k=[0,1]
for(const shift of [0,1,4]) {
 const a=rotate(q,shift),b=rotate(k,shift+2)
 console.log('Shared shift',shift,'Dot product',a[0]*b[0]+a[1]*b[1])
}
