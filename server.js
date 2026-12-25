const http=require('http'),fs=require('fs'),crypto=require('crypto'),{WebSocketServer}=require('ws'),engine=require('./engine');
const web=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(__dirname+'/index.html'))});
const wss=new WebSocketServer({server:web,maxPayload:4096}),rooms=new Map();
const send=(w,o)=>w&&w.readyState==1&&w.send(JSON.stringify(o)),all=(R,o)=>R.p.forEach(p=>p&&send(p.ws,o));
function seat(ws,R,k){const token=crypto.randomUUID();R.p[k]={ws,token,ready:false};ws.R=R;ws.k=k;send(ws,{t:'room',code:R.code,side:k,token})}
wss.on('connection',ws=>{ws.on('error',()=>{});ws.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return}if(!m)return;const R=ws.R;
 if(!R){
  if(m.t=='create'){if(rooms.size>=100)return send(ws,{t:'err',text:'Server is full'});let code;do code=crypto.randomBytes(3).toString('hex').toUpperCase();while(rooms.has(code));
   const N={code,p:[null,null],e:engine(),on:false,idle:0},k=m.side?1:0;rooms.set(code,N);N.e.team(k,m.team);seat(ws,N,k);return}
  const J=rooms.get(String(m.code));if(!J)return send(ws,{t:'err',text:'Room not found'});
  if(m.t=='join'){const k=J.p.findIndex(p=>!p);if(k<0)return send(ws,{t:'err',text:'Room is full'});J.e.team(k,m.teams?.[k]);seat(ws,J,k);all(J,{t:'info',text:'Both connected. Press ready.'})}
  else if(m.t=='re'){const k=J.p.findIndex(p=>p&&p.token===m.token);if(k<0)return send(ws,{t:'err',text:'Session expired'});J.p[k].ws=ws;ws.R=J;ws.k=k;send(ws,{t:'room',code:J.code,side:k,token:m.token})}
  return}
 const k=ws.k;
 if(m.t=='ready'&&!R.on){R.p[k].ready=true;if(R.p.every(p=>p&&p.ready)){R.on=true;R.e.start()}else all(R,{t:'info',text:'Waiting for the other player'})}
 else if(m.t=='in')R.e.input(k,m);else if(m.t=='act')R.e.act(k,m.k);
 else if(m.t=='again'&&R.e.over())R.e.start();
 else if(m.t=='leave'){all(R,{t:'err',text:'The match has ended: a player left'});rooms.delete(R.code)}
})});
let n=0,last=Date.now();
setInterval(()=>{const now=Date.now(),dt=Math.min(.05,(now-last)/1000);last=now;n++;
 for(const R of rooms.values()){const up=R.p.filter(p=>p&&p.ws.readyState==1).length;
  if(up<2){R.idle+=dt;if(R.idle>(R.on?60:300)){all(R,{t:'err',text:'Room closed'});rooms.delete(R.code)}if(R.on&&n%60==0)all(R,{t:'s',s:{...R.e.snap(),msg:'Opponent disconnected',msgT:2}});continue}
  R.idle=0;if(!R.on)continue;R.e.tick(dt);if(n%3==0)all(R,{t:'s',s:R.e.snap()})}},1000/60);
web.listen(process.env.PORT||3000,()=>console.log('Running on port '+(process.env.PORT||3000)));
