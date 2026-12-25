export const COURTS=[{id:'t1',name:'Turf A',sport:'Football · 5v5',base:1000},{id:'t2',name:'Turf B',sport:'Box cricket',base:1100},{id:'p1',name:'Court C',sport:'Pickleball',base:600}];
export const HOURS=Array.from({length:16},(_,i)=>i+6);
export const indiaDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const shift=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
export const court=id=>COURTS.find(c=>c.id===id);
export const PROFILE_FIELDS={format:60,dimensions:60,surface:100,environment:100,facilities:300,gear:300,rules:500,description:500};
export function defaultVenueProfile(){return {name:'Greenfield Sports Arena',location:'Kothrud, Pune',arrival:'Arrive 15 minutes early. Check in at the reception; parking and drinking water are available.',courts:{
 t1:{format:'5 vs 5 · up to 10 players',dimensions:'30 × 18 m',surface:'Artificial grass',environment:'Outdoor · floodlit',facilities:'Changing area; Drinking water; Washrooms; Two goalposts; On-site parking',gear:'Bring turf shoes and a football; bibs available at reception (confirm with venue)',rules:'No metal studs. Arrive 15 min before kick-off. Finish on time for the next group.',description:'A fenced, floodlit small-sided football pitch for a quick competitive game with friends.'},
 t2:{format:'6 vs 6 · up to 12 players',dimensions:'27 × 15 m',surface:'Synthetic turf',environment:'Outdoor · floodlit · netted',facilities:'Full net enclosure; Washrooms; Drinking water; Seating; On-site parking',gear:'Bring bats and tennis balls; stumps provided (confirm with venue)',rules:'Tennis-ball cricket only. No hard leather balls. Keep all play inside the enclosure.',description:'An enclosed box cricket arena with space for short-format team matches, day or night.'},
 p1:{format:'Singles / doubles · 2–4 players',dimensions:'13.4 × 6.1 m',surface:'Acrylic hard court',environment:'Outdoor · floodlit',facilities:'Regulation-style markings; Net; Washrooms; Drinking water; Seating',gear:'Bring paddles and pickleballs; check rental availability with reception',rules:'Non-marking court shoes only. Keep the court dry and clear of loose equipment.',description:'A marked hard court for casual rallies, doubles games and new players learning the sport.'}
 }}}
export function validateVenueProfile(p){if(!p||typeof p!=='object'||Array.isArray(p))return false;const valid=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;return valid(p.name,100)&&valid(p.location,150)&&valid(p.arrival,500)&&!!p.courts&&COURTS.every(c=>p.courts[c.id]&&Object.entries(PROFILE_FIELDS).every(([k,n])=>valid(p.courts[c.id][k],n)))}
export function seed(TODAY=indiaDate()){
 const players=[
 {id:'c1',name:'Arjun Mehta',phone:'9000000001',visits:18,spend:22500,last:shift(TODAY,-2),note:'Usually books evening football.',reliability:98},
 {id:'c2',name:'Sneha Patil',phone:'9000000002',visits:8,spend:7800,last:shift(TODAY,-3),note:'Prefers Court C.',reliability:100},
 {id:'c3',name:'Rahul Deshmukh',phone:'9000000003',visits:12,spend:14900,last:shift(TODAY,-35),note:'Previously played every Friday.',reliability:92},
 {id:'c4',name:'Vikram Shah',phone:'9000000004',visits:6,spend:6700,last:shift(TODAY,-4),note:'',reliability:88},
 {id:'c5',name:'Priya Kulkarni',phone:'9000000005',visits:1,spend:600,last:shift(TODAY,-6),note:'',reliability:100},
 {id:'c6',name:'Kabir Joshi',phone:'9000000006',visits:5,spend:5900,last:shift(TODAY,-67),note:'',reliability:95},
 {id:'c7',name:'Neel Bhat',phone:'9000000007',visits:3,spend:3100,last:shift(TODAY,-7),note:'',reliability:100},
 {id:'c8',name:'Aditi Rao',phone:'9000000008',visits:10,spend:11200,last:shift(TODAY,-8),note:'',reliability:96}
 ];
 let bookings=[],n=1000;
 function add(date,c,h,p,paid,source,status='confirmed',duration=1){const price=(court(c).base+(h>=17?200:0))*duration;bookings.push({id:'SP-'+(++n),date,court:c,start:h,duration,player:p,price,paid:Math.min(paid,price),source,status,note:'',method:paid?'UPI / cash':'Unpaid'})}
 const samples=[['t1',6,'c1',1200,'Direct','checked',2],['t2',7,'c4',1100,'WhatsApp','checked'],['p1',7,'c2',600,'App','checked'],['t1',9,'c8',1000,'App','checked'],['p1',9,'c5',300,'Walk-in','confirmed'],['t2',10,'c7',0,'WhatsApp','confirmed'],['t1',11,'c4',1000,'Direct'],['p1',12,'c2',600,'Direct'],['t1',15,'c8',0,'App','confirmed'],['t2',16,'c7',1100,'Direct'],['p1',16,'c5',600,'App'],['t1',17,'c1',2400,'WhatsApp','confirmed',2],['t2',17,'c4',650,'Direct'],['p1',18,'c2',800,'App'],['t2',19,'c8',2600,'App','confirmed',2],['t1',20,'c7',0,'Walk-in'],['p1',20,'c5',800,'Direct']];
 samples.forEach(x=>add(TODAY,...x));
 for(let i=1;i<=6;i++){let d=shift(TODAY,-i);for(let j=0;j<7+i%4;j++){const c=COURTS[j%3].id,h=7+Math.floor(j/3)*3+(i%2);add(d,c,h,['c1','c2','c4','c5','c7','c8'][(j+i)%6],court(c).base,'Direct','checked')}} 
 add(shift(TODAY,1),'t1',18,'c1',1200,'App');add(shift(TODAY,1),'t2',19,'c4',0,'WhatsApp');
 return {venueProfile:defaultVenueProfile(),players,bookings,blocks:[{date:TODAY,court:'t2',start:13,duration:2,reason:'Maintenance'}],rates:[],waitlist:[{id:'w1',player:'c3',court:'t1',date:TODAY,start:17,duration:1},{id:'w2',player:'c6',court:'t2',date:TODAY,start:19,duration:1}],campaigns:[]};
}
export function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d}
export function validSlot(b){return b&&validDate(b.date)&&!!court(b.court)&&Number.isInteger(b.start)&&Number.isInteger(b.duration)&&b.duration>=1&&b.duration<=16&&b.start>=6&&b.start+b.duration<=22}
export function occupied(state,date,c,h,ignore){return state.bookings.some(b=>b.id!==ignore&&b.status!=='cancelled'&&b.date===date&&b.court===c&&h>=b.start&&h<b.start+b.duration)||state.blocks.some(b=>b.date===date&&b.court===c&&h>=b.start&&h<b.start+b.duration)}
export function canBook(state,b,ignore){return validSlot(b)&&Array.from({length:b.duration},(_,i)=>b.start+i).every(h=>!occupied(state,b.date,b.court,h,ignore))}
export function slotPrice(state,date,c,h){const r=[...state.rates].reverse().find(x=>x.date===date&&x.court===c&&h>=x.start&&h<x.start+x.duration);return r?r.price:court(c).base+(h>=17?200:0)}
export function priceFor(state,b){return Array.from({length:b.duration},(_,i)=>slotPrice(state,b.date,b.court,b.start+i)).reduce((a,b)=>a+b,0)}
export function futureHour(date,h){const now=new Date();const today=indiaDate();if(date>today)return true;if(date<today)return false;const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'}).format(now));return h>hour}
export function validateState(s){
 if(s?.venueProfile!==undefined&&!validateVenueProfile(s.venueProfile))return false;
 const arrays=['players','bookings','blocks','rates','waitlist','campaigns'];if(!s||arrays.some(k=>!Array.isArray(s[k])||s[k].length>10000))return false;
 const safeId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x);
 const str=(x,n=500)=>typeof x==='string'&&x.length<=n;
 const num=(x,max=1000000000)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 const unique=a=>new Set(a.map(b=>b.id)).size===a.length;
 if(!unique(s.players)||!unique(s.bookings)||!unique(s.rates)||!unique(s.waitlist)||!unique(s.campaigns))return false;
 if(s.players.some(p=>!safeId(p.id)||!str(p.name,100)||!str(p.phone,20)||!str(p.note)||!num(p.visits)||!num(p.spend)||!num(p.reliability,100)||!validDate(p.last)))return false;
 const ids=new Set(s.players.map(p=>p.id));
 if(s.bookings.some(b=>!safeId(b.id)||!ids.has(b.player)||!validSlot(b)||!num(b.price)||!num(b.paid)||b.paid>b.price||!['confirmed','checked','cancelled','noshow'].includes(b.status)||!str(b.source,50)||!str(b.method,50)||!str(b.note)||!(b.refundDue===undefined||num(b.refundDue,b.paid))||(b.customerKey!==undefined&&(!str(b.customerKey,64)||!/^[a-f0-9]{64}$/.test(b.customerKey)))))return false;
 if(s.blocks.some(b=>!validSlot(b)||!str(b.reason,100))||s.rates.some(b=>!validSlot(b)||!safeId(b.id)||!num(b.price,100000)||b.price===0||!str(b.label,100))||s.waitlist.some(b=>!validSlot(b)||!safeId(b.id)||!ids.has(b.player))||s.campaigns.some(b=>!safeId(b.id)||!str(b.segment,100)||!str(b.message)||!num(b.count)))return false;
 const used=new Set();for(const b of [...s.bookings.filter(b=>b.status!=='cancelled'),...s.blocks])for(let h=b.start;h<b.start+b.duration;h++){const k=[b.date,b.court,h].join('|');if(used.has(k))return false;used.add(k);}
 return true
}
