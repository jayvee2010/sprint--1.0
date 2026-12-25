import {COURTS,HOURS,indiaDate,shift,court,seed,validDate,validSlot,occupied,canBook,slotPrice,priceFor,futureHour,validateState,defaultVenueProfile,validateVenueProfile} from './model.js';

const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const error=(message,status=400)=>json({message},status);
const html=content=>new Response(content,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}});
const DB_ID='sprint-demo';
async function snapshot(db){
 let row=await db.prepare('SELECT version,payload FROM demo_state WHERE id=?').bind(DB_ID).first();
 if(!row){await db.prepare('INSERT OR IGNORE INTO demo_state (id,version,payload) VALUES (?,0,?)').bind(DB_ID,JSON.stringify(seed())).run();row=await db.prepare('SELECT version,payload FROM demo_state WHERE id=?').bind(DB_ID).first();}
 if(!row)throw new Error('Unable to initialize demo database');
 const state=JSON.parse(row.payload);if(!validateVenueProfile(state.venueProfile))state.venueProfile=defaultVenueProfile();return {version:row.version,state}
}
async function commit(db,version,state){
 const r=await db.prepare('UPDATE demo_state SET version=version+1,payload=? WHERE id=? AND version=?').bind(JSON.stringify(state),DB_ID,version).run();
 return (r.meta?.changes??0)===1;
}
async function playerKey(request){
 const key=request.headers.get('x-demo-player');
 if(!key||!/^[A-Za-z0-9_-]{30,100}$/.test(key))return null;
 const result=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
 return Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,'0')).join('');
}
function projectBooking(b){return {id:b.id,date:b.date,court:b.court,start:b.start,duration:b.duration,price:b.price,paid:b.paid,status:b.status,refundDue:b.refundDue||0,source:b.source}}
function rangeDate(d){const today=indiaDate();return validDate(d)&&d>=today&&d<=shift(today,30)}
function playerView(state,date,key){
 return {venue:{name:state.venueProfile.name,location:state.venueProfile.location,arrival:state.venueProfile.arrival},date,today:indiaDate(),courts:COURTS.map(c=>({...c,profile:state.venueProfile.courts[c.id],slots:HOURS.map(h=>({hour:h,available:futureHour(date,h)&&!occupied(state,date,c.id,h),past:!futureHour(date,h),price:slotPrice(state,date,c.id,h),basePrice:c.base+(h>=17?200:0)}))})),bookings:state.bookings.filter(b=>b.customerKey===key).map(projectBooking).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start)};
}
const bodyLimit=1024*1024;
async function readBody(req){
 const len=Number(req.headers.get('content-length')||0);if(len>bodyLimit)throw new Error('Request too large');
 const txt=await req.text();if(txt.length>bodyLimit)throw new Error('Request too large');
 return JSON.parse(txt);
}
async function reserve(db,request,key){
 let body;try{body=await readBody(request)}catch{return error('Invalid booking request')}
 const {date,court:c,start,duration,quotedPrice,requestId}=body||{};
 const b={date,court:c,start,duration};
 if(!validSlot(b)||duration>4||!rangeDate(date)||!futureHour(date,start)||!Number.isSafeInteger(quotedPrice)||quotedPrice<1||typeof requestId!=='string'||!/^[A-Za-z0-9_-]{20,100}$/.test(requestId))return error('Choose a valid future slot and duration.');
 for(let i=0;i<5;i++){
  const {state,version}=await snapshot(db);
  const existing=state.bookings.find(x=>x.customerKey===key&&x.requestId===requestId);
  if(existing)return json({booking:projectBooking(existing),data:playerView(state,date,key)});
  if(!canBook(state,b))return json({message:'This slot was just taken or blocked. Pick another time.',data:playerView(state,date,key)},409);
  const amount=priceFor(state,b);
  if(amount!==quotedPrice)return json({message:'The venue price changed. Review the new total before confirming.',data:playerView(state,date,key)},409);
  const playerId='app-'+key.slice(0,32);
  if(!state.players.some(p=>p.id===playerId))state.players.push({id:playerId,name:'Aarav · Demo player',phone:'0000000000',visits:0,spend:0,last:date,note:'Player portal demo profile',reliability:100});
  const booking={...b,id:'SP-'+crypto.randomUUID().split('-')[0].toUpperCase(),player:playerId,price:amount,paid:0,source:'App',status:'confirmed',method:'Unpaid',note:'Booked from player app · pay at venue (demo)',customerKey:key,requestId};
  state.bookings.push(booking);
  if(await commit(db,version,state))return json({booking:projectBooking(booking),data:playerView(state,date,key)},201);
 }
 return error('The booking store is busy. Please try again.',409);
}
async function cancel(db,key,id){
 for(let i=0;i<5;i++){
  const {state,version}=await snapshot(db);
  const b=state.bookings.find(b=>b.id===id&&b.customerKey===key);
  if(!b)return error('Booking not found.',404);
  if(b.status==='cancelled')return json({booking:projectBooking(b),data:playerView(state,indiaDate(),key)});
  if(b.status!=='confirmed'||!futureHour(b.date,b.start))return error('This booking can no longer be cancelled from the player app. Contact the venue.',409);
  b.status='cancelled';b.refundDue=b.paid;
  if(await commit(db,version,state))return json({booking:projectBooking(b),data:playerView(state,indiaDate(),key)});
 }
 return error('The booking store is busy. Please try again.',409);
}
async function api(request,env,url){
 if(!env.DB)return error('Booking database is not connected.',503);
 const method=request.method;
 if(!['GET','PUT','POST'].includes(method))return error('Method not allowed.',405);
 if(method!=='GET'&&request.headers.has('origin')&&request.headers.get('origin')!==url.origin)return error('Cross-origin mutation not allowed.',403);
 if(url.pathname==='/api/owner/state'){
  // The entire site is an access-controlled fictional round-one demo. This endpoint
  // is deliberately a role-switching demo interface, not production owner authentication.
  if(method==='GET')return json(await snapshot(env.DB));
  if(method==='PUT'){
   let data;try{data=await readBody(request)}catch{return error('Invalid request')}
   if(!Number.isSafeInteger(data?.version)||!validateState(data.state))return error('Invalid or overlapping demo data.',422);
   if(!data.state.venueProfile)data.state.venueProfile=defaultVenueProfile();
   if(await commit(env.DB,data.version,data.state))return json({version:data.version+1,state:data.state});
   const current=await snapshot(env.DB);return json({...current,message:'The player app or another owner changed this data. Latest version loaded; please repeat your action.'},409)
  }
  return error('Method not allowed.',405)
 }
 const key=await playerKey(request);if(!key)return error('Demo player session required.',401);
 if(url.pathname==='/api/player'&&method==='GET'){
  const date=url.searchParams.get('date')||indiaDate();
  if(!rangeDate(date))return error('Select a date within the next 30 days.');
  const {state}=await snapshot(env.DB);return json(playerView(state,date,key))
 }
 if(url.pathname==='/api/player/bookings'&&method==='POST')return reserve(env.DB,request,key);
 const match=url.pathname.match(/^\/api\/player\/bookings\/([A-Za-z0-9_-]+)\/cancel$/);
 if(match&&method==='POST')return cancel(env.DB,key,match[1]);
 return error('Not found.',404)
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  try{
   if(url.pathname.startsWith('/api/'))return await api(request,env,url);
   if(url.pathname==='/'||url.pathname==='/play'||url.pathname==='/play/')return html(PLAYER_HTML);
   if(url.pathname==='/owner'||url.pathname==='/owner/')return html(OWNER_HTML);
   if(url.pathname.startsWith('/assets/')){const value=ASSETS[url.pathname.slice(8)];if(!value)return error('Not found.',404);const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));return new Response(bytes,{headers:{'Content-Type':'image/webp','Cache-Control':'public,max-age=86400'}})}
   if(url.pathname==='/favicon.ico')return new Response(null,{status:204});
   return error('Not found.',404)
  }catch(err){console.error('Sprint demo service:',err?.message||String(err));return error('Something went wrong. Try again shortly.',503)}
 }
}
