const vm=require('vm'),fs=require('fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0];
const any=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any,set:()=>true});
module.exports=()=>{const c=vm.createContext({document:any,window:any,localStorage:{},sessionStorage:{},setTimeout:()=>0,requestAnimationFrame:()=>0,matchMedia:()=>({matches:false})});
vm.runInContext(src+`
let wait=0;globalThis.api={
 start(){online=true;score=[0,0];clock=0;half=1;reset(0);play()},
 team(k,v){if(!v)return;const col=x=>/^#[0-9a-f]{6}$/i.test(x);Object.assign(T[k],{n:String(v.n).slice(0,8),s:v.s?1:0},col(v.c)&&{c:v.c},col(v.c2)&&{c2:v.c2})},
 input(k,m){const f=v=>Number.isFinite(v)?cl(v,-1,1):0;C[k]={x:f(m.x),y:f(m.y),s:!!m.s}},
 act(k,a){if(['pass','shoot','switch'].includes(a))cmd(k,a)},
 tick(dt){if(mode=='play'||mode=='goal')step(dt);else if(mode=='wait'&&clock<50&&(wait+=dt)>5){wait=0;kickoff(1);play()}},
 over:()=>mode=='wait'&&clock>=89,snap}`,c);return c.api};
