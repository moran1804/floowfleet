// @ts-nocheck
const NOW = new Date(2026,9,2,10,42).getTime();
const DAY = 864e5;
const P = {
 office:{n:'Northfield HQ, Sheepscar',x:527,y:298,road:'Sheepscar Street North'},
 centre:{n:'Leeds city centre',x:500,y:335,road:'A64(M) Inner Ring Road'},
 headingley:{n:'Headingley',x:440,y:250,road:'A660 Otley Road, Headingley'},
 kirkstall:{n:'Kirkstall',x:400,y:282,road:'A65 Kirkstall Road'},
 horsforth:{n:'Horsforth',x:360,y:172,road:'A6120 Outer Ring Road, Horsforth'},
 alwoodley:{n:'Alwoodley',x:520,y:150,road:'A61 Harrogate Road, Alwoodley'},
 chapel:{n:'Chapel Allerton',x:545,y:240,road:'A61 Harrogate Road, Chapel Allerton'},
 roundhay:{n:'Roundhay',x:605,y:212,road:'Street Lane, Roundhay'},
 seacroft:{n:'Seacroft',x:680,y:282,road:'A64 York Road, Seacroft'},
 crossgates:{n:'Cross Gates',x:705,y:322,road:'A63 Selby Road, Cross Gates'},
 garforth:{n:'Garforth',x:800,y:352,road:'A642 Aberford Road, Garforth'},
 hunslet:{n:'Hunslet',x:530,y:385,road:'A61 Hunslet Road'},
 beeston:{n:'Beeston',x:478,y:412,road:'A653 Dewsbury Road, Beeston'},
 morley:{n:'Morley',x:420,y:482,road:'A643 Elland Road, Morley'},
 rothwell:{n:'Rothwell',x:600,y:462,road:'A654 Leeds Road, Rothwell'},
 wakefield:{n:'Wakefield',x:640,y:590,road:'A61 Leeds Road, Wakefield'},
 armley:{n:'Armley',x:430,y:328,road:'A647 Armley Road'},
 pudsey:{n:'Pudsey',x:292,y:335,road:'A647 Stanningley Bypass, Pudsey'},
 bradford:{n:'Bradford',x:140,y:322,road:'A647 Leeds Road, Bradford'},
 otley:{n:'Otley',x:300,y:62,road:'A660 Leeds Road, Otley'},
 wetherby:{n:'Wetherby',x:850,y:112,road:'A58 Wetherby Road'},
 castleford:{n:'Castleford',x:850,y:500,road:'A656 Castleford Road'},
 batley:{n:'Batley',x:360,y:522,road:'A652 Bradford Road, Batley'},
 dewsbury:{n:'Dewsbury',x:330,y:575,road:'A638 Dewsbury Ring Road'},
};
const CUST = ['Customer site','Domestic rewire','Consumer unit upgrade','EV charger install','Fault call-out','Commercial fit-out','Landlord safety check','Lighting install'];

const vehicles = [
 {id:'v1',make:'Ford',model:'Transit Custom',type:'Van',fuel:'Diesel',reg:'YK24 FLE',driver:'d1',status:'driving',loc:'A64 York Road, Seacroft',x:688,y:288,speed:34,jStart:'10:18',since:null,odo:18420,effBase:33.8,effTrend:-11,
  mot:'2027-03-14',tax:'2027-03-01',ins:'2027-01-31',service:'2026-11-20',serviceMiles:21000,
  conn:{method:'geotab',id:'Geotab GO9 · G9-B21C-7741',activated:'2024-04-08',last:'Just now',battery:null,perms:null,ble:null,compat:null},idleH:1.4},
 {id:'v2',make:'Volkswagen',model:'Transporter',type:'Van',fuel:'Diesel',reg:'YK23 NFS',driver:'d2',status:'customer',loc:'Customer site, Street Lane, Roundhay',x:605,y:212,speed:0,jStart:'08:12',since:'08:24',dwell:'2 hr 18 min',odo:31260,effBase:36.1,effTrend:2,
  mot:'2027-09-08',tax:'2027-09-01',ins:'2027-01-31',service:'2026-12-04',serviceMiles:36000,
  conn:{method:'app',id:'BLE-TAG-3F9A · Sarah’s iPhone 15',activated:'2025-02-17',last:'2 min ago',battery:'BLE tag 64%',perms:'Location disabled',ble:'Paired',compat:null},idleH:0.6},
 {id:'v3',make:'Ford',model:'Transit Connect',type:'Van',fuel:'Diesel',reg:'YK22 ELE',driver:'d3',status:'parked',loc:'Elland Road, Morley',x:420,y:482,speed:0,jStart:'—',since:'Tue 29 Sep, 15:47',dwell:'3 days',odo:44890,effBase:44.2,effTrend:0,
  mot:'2026-10-26',tax:'2027-04-01',ins:'2027-01-31',service:'2027-01-15',serviceMiles:48000,
  conn:{method:'tag',id:'WT-0452-118C',activated:'2025-06-03',last:'6 min ago',battery:'12% (low)',perms:null,ble:null,compat:null},idleH:0.1},
 {id:'v4',make:'Vauxhall',model:'Vivaro',type:'Van',fuel:'Diesel',reg:'YK21 VOL',driver:'d4',status:'driving',loc:'A653 Dewsbury Road, Beeston',x:462,y:428,speed:41,jStart:'10:24',since:null,odo:62310,effBase:31.2,effTrend:-4,
  mot:'2027-04-18',tax:'2027-04-01',ins:'2027-01-31',service:'2026-12-18',serviceMiles:66000,
  conn:{method:'smartcar',id:'Smartcar · Vauxhall Connect · VIN …6610',activated:'2025-08-21',last:'1 min ago',battery:'Vehicle powered',perms:null,ble:null,compat:null},idleH:1.2},
 {id:'v5',make:'Mercedes Benz',model:'Sprinter',type:'Van',fuel:'Diesel',reg:'YK20 MBE',driver:'d5',status:'attention',loc:'Customer site, Pudsey',x:292,y:335,speed:0,jStart:'—',since:'Thu 1 Oct, 08:16',dwell:'26 hr',odo:84180,effBase:28.4,effTrend:-2,
  mot:'2027-02-11',tax:'2027-02-01',ins:'2027-01-31',service:'2026-10-21',serviceMiles:84500,
  conn:{method:'fitted',id:'FD-2290-4471',activated:'2024-09-12',last:'26 hours ago',battery:'No signal',perms:null,ble:null,compat:null},idleH:0.9},
 {id:'v6',make:'Tesla',model:'Model 3',type:'Car',fuel:'Electric',reg:'YK24 EVF',driver:'d6',status:'office',loc:'Northfield HQ, Sheepscar',x:527,y:298,speed:0,jStart:'—',since:'08:51',dwell:'1 hr 51 min',odo:14820,effBase:4.1,effTrend:3,
  mot:'2027-05-20',tax:'2027-04-30',ins:'2027-01-31',service:'2027-03-10',serviceMiles:20000,
  conn:{method:'cvd',id:'Tesla Fleet API · VIN …4471',activated:'2025-11-04',last:'4 min ago',battery:'Vehicle battery 78% · 214 mi range',perms:null,ble:null,compat:'Compatible'},idleH:0},
];

const drivers = [
 {id:'d1',name:'James Wilson',ini:'JW',role:'Senior electrician',phone:'07700 900412',vehicles:['v1'],score:84,trend:9,sub:{speed:86,braking:82,accel:80,corner:88,distraction:85},series:[75,76,78,79,80,82,83,84],app:'Not required (OBD Device)',
  rec:'Keep it up. Acceleration is the one area left to smooth out when pulling away from junctions.',strengths:['Consistent speed management on the A64','Very few harsh cornering events'],improve:['Smoother acceleration from junctions'],
  coach:[{date:'2 Sep 2026',msg:'Thanks for the smoother driving last week, James. Your score is up 4 points.'}],ach:['Most improved driver this month','Seven safe journeys in a row']},
 {id:'d2',name:'Sarah Patel',ini:'SP',role:'Electrician',phone:'07700 900588',vehicles:['v2'],score:88,trend:2,sub:{speed:90,braking:87,accel:89,corner:91,distraction:80},series:[85,86,85,86,87,87,88,88],app:'Location permission disabled',
  rec:'Driving is strong. Possible phone handling was detected twice; suggest using the hands-free cradle.',strengths:['Smooth braking','Calm, steady acceleration'],improve:['Avoid handling the phone while moving'],
  coach:[],ach:['Seven safe journeys in a row']},
 {id:'d3',name:'Daniel Cooper',ini:'DC',role:'Apprentice electrician',phone:'07700 900213',vehicles:['v3'],score:91,trend:1,sub:{speed:94,braking:90,accel:88,corner:92,distraction:93},series:[88,89,90,89,90,90,91,91],app:'Not required (Windscreen TAG)',
  rec:'Excellent driving. No coaching needed.',strengths:['No speeding events for 14 days','Very smooth braking'],improve:['Nothing significant'],
  coach:[],ach:['No speeding events for 14 days']},
 {id:'d4',name:'Liam Smith',ini:'LS',role:'Electrician',phone:'07700 900774',vehicles:['v4'],score:64,trend:-6,sub:{speed:61,braking:52,accel:68,corner:74,distraction:70},series:[72,71,70,70,68,67,65,64],app:'Not required (Fitted Device)',
  rec:'Harsh braking is the main issue, mostly on the A653 Dewsbury Road between 4 pm and 6 pm. A short reminder about following distance is likely to help.',strengths:['Good cornering on rural roads'],improve:['Leave more space to the vehicle ahead','Keep to 30 mph limits in Beeston and Hunslet'],
  coach:[{date:'14 Sep 2026',msg:'Hi Liam. A reminder to watch your speed through Beeston. Thanks.'}],ach:[]},
 {id:'d5',name:'Chloe Taylor',ini:'CT',role:'Electrical engineer',phone:'07700 900391',vehicles:['v5'],score:79,trend:3,sub:{speed:76,braking:81,accel:79,corner:82,distraction:84},series:[74,75,75,76,77,78,78,79],app:'Not required (Fitted Device)',
  rec:'Improving steadily. Occasional speeding on the A647 Stanningley Bypass.',strengths:['Improving braking score'],improve:['Watch the 40 mph limit on the A647'],
  coach:[],ach:['Score up 3 points this month']},
 {id:'d6',name:'Mike Harrison',ini:'MH',role:'Owner',phone:'07700 900100',vehicles:['v6'],score:93,trend:0,sub:{speed:92,braking:95,accel:90,corner:94,distraction:96},series:[92,93,93,92,93,93,93,93],app:'Not required (Connected Vehicle Data)',
  rec:'Excellent driving. No coaching needed.',strengths:['Smooth, anticipatory driving'],improve:['Nothing significant'],coach:[],ach:['No speeding events for 14 days','Seven safe journeys in a row']},
 {id:'d7',name:'Emma Brooks',ini:'EB',role:'Relief electrician',phone:'07700 900655',vehicles:['v2'],score:86,trend:4,sub:{speed:85,braking:88,accel:86,corner:87,distraction:84},series:[80,81,82,83,84,85,85,86],app:'Connected · BLE tag not detected on 2 journeys',
  rec:'Good driving. Ask Emma to keep Bluetooth switched on so journeys link to the right van.',strengths:['Good speed awareness'],improve:['Keep Bluetooth on for automatic vehicle detection'],coach:[],ach:['Seven safe journeys in a row']},
];

function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(20261002);
const pick=a=>a[Math.floor(R()*a.length)];
function route(a,b){const pts=[[a.x,a.y]];const dx=b.x-a.x,dy=b.y-a.y;const len=Math.hypot(dx,dy)||1;const nx=-dy/len,ny=dx/len;const off=(R()-0.5)*len*0.3;
 for(const f of [0.2,0.4,0.6,0.8]){const o=off*Math.sin(f*Math.PI)+(R()-0.5)*10;pts.push([Math.round(a.x+dx*f+nx*o),Math.round(a.y+dy*f+ny*o)]);}
 pts.push([b.x,b.y]);return pts;}
function plen(pts){let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return s;}
function nearest(x,y){let best=null,bd=1e9;for(const k in P){const p=P[k];const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p;}}return best;}
const RATE={d1:0.11,d2:0.09,d3:0.04,d4:0.45,d5:0.2,d6:0.04,d7:0.1};
const TYPES={d4:[['braking',.42],['speeding',.3],['accel',.14],['corner',.09],['phone',.05]],d2:[['phone',.35],['speeding',.25],['braking',.2],['accel',.2]],x:[['speeding',.32],['braking',.28],['accel',.2],['corner',.12],['phone',.08]]};
function wpick(list){let r=R(),s=0;for(const [k,w] of list){s+=w;if(r<=s)return k;}return list[0][0];}

const plan=[
 {d:'d1',v:'v1',days:'wk',n:[3,4],area:['seacroft','crossgates','garforth','roundhay','wetherby','castleford','chapel'],start:7.6,skip:.08},
 {d:'d2',v:'v2',days:'wk',n:[2,3],area:['roundhay','alwoodley','chapel','headingley','horsforth'],start:8.0,skip:.1},
 {d:'d3',v:'v3',days:[3,10,17],n:[2,2],area:['batley','dewsbury','beeston'],start:8.3,end:'morley'},
 {d:'d4',v:'v4',days:'wk',n:[3,4],area:['beeston','morley','hunslet','rothwell','wakefield','batley','beeston'],start:7.5,skip:.04},
 {d:'d5',v:'v5',days:'wk',n:[2,3],area:['pudsey','bradford','armley','kirkstall','horsforth','otley'],start:7.8,skip:.12},
 {d:'d6',v:'v6',days:'wk',n:[1,2],area:['centre','headingley','wetherby','alwoodley'],start:8.4,skip:.35},
 {d:'d7',v:'v2',days:'sat',n:[2,2],area:['hunslet','centre','rothwell'],start:9.0},
];
const SRC={obd:'OBD Device',fitted:'Fitted Device',tag:'Windscreen TAG',app:'Smartphone App and BLE Tag',cvd:'Connected Vehicle Data',geotab:'Geotab',smartcar:'Smartcar'};
const vmap={};vehicles.forEach(v=>vmap[v.id]=v);
let journeys=[];
for(let d=29;d>=0;d--){
 const base=new Date(2026,9,2-d).getTime();const dow=new Date(base).getDay();
 for(const p of plan){
  let ok=false;
  if(p.days==='wk')ok=dow>0&&dow<6&&R()>(p.skip||0);
  else if(p.days==='sat')ok=dow===6;
  else ok=p.days.includes(d);
  if(p.d==='d5'&&d===0)ok=false;
  let legs=[];
  if(ok){
   let n=p.n[0]+Math.floor(R()*(p.n[1]-p.n[0]+1));
   if(p.d==='d5'&&d===1)n=1;
   let stops=['office'];for(let i=0;i<n-1;i++)stops.push(pick(p.area));
   stops.push(p.end||(n===1?pick(p.area):'office'));
   if(p.d==='d5'&&d===1)stops=['office','pudsey'];
   for(let i=0;i<stops.length-1;i++)if(stops[i]!==stops[i+1])legs.push([stops[i],stops[i+1],'Business']);
  }
  if(p.d==='d4'&&dow>0&&dow<6&&d%6===2)legs.push(['office','rothwell','Personal',19.7],['rothwell','office','Personal']);
  if(p.d==='d6'&&dow===0&&R()<.6)legs.push(['office','wetherby','Personal',11.2],['wetherby','office','Personal']);
  let t=base+(p.start+R()*0.3)*36e5;
  for(const [a,b,cls,at] of legs){
   if(at)t=base+at*36e5;
   const pts=route(P[a],P[b]);const dist=plen(pts)*0.032*1.3;
   const avg=Math.min(38,19+dist*0.9+R()*5);
   const dur=dist/avg*60;
   const te=t+dur*6e4;
   if(te>NOW)break;
   let c=cls;if(cls==='Business'&&a==='office'&&R()<.06)c='Commute';
   const hr=new Date(t).getHours();
   const mult=(hr>=16&&hr<18)?2.6:1;
   const evs=[];
   while(R()<RATE[p.d]*mult*Math.min(dist/9,1.4)&&evs.length<5){
    const type=wpick(TYPES[p.d]||TYPES.x);const f=0.1+R()*0.8;const i=Math.floor(f*(pts.length-1));const g=f*(pts.length-1)-i;
    const x=Math.round(pts[i][0]+(pts[i+1][0]-pts[i][0])*g),y=Math.round(pts[i][1]+(pts[i+1][1]-pts[i][1])*g);
    const lim=pick([30,30,30,40,40,50,60]);let spd,sev;
    if(type==='speeding'){spd=lim+5+Math.round(R()*12);sev=spd-lim>12?'High':spd-lim>8?'Medium':'Low';}
    else{spd=Math.max(14,lim-Math.round(R()*14));sev=R()<.2?'High':R()<.55?'Medium':'Low';}
    evs.push({type,x,y,road:nearest(x,y).road,speed:spd,limit:lim,sev,ts:Math.round(t+f*dur*6e4)});
   }
   const sc=Math.max(38,Math.min(100,Math.round(drivers.find(x=>x.id===p.d).score+7-evs.length*7+R()*5)));
   const max=evs.filter(e=>e.type==='speeding').reduce((m,e)=>Math.max(m,e.speed),0)||Math.round(avg+10+R()*14);
   journeys.push({ts:Math.round(t),te:Math.round(te),d:p.d,v:p.v,from:a,to:b,pts,dist,dur,avg,max,cls:c,score:sc,events:evs,src:SRC[vmap[p.v].conn.method]});
   t=te+(35+R()*85)*6e4;
  }
 }
}
const wk=journeys.filter(j=>j.ts>NOW-7*DAY).reduce((s,j)=>s+j.dist,0);
const k=1284/wk;
journeys.forEach(j=>{j.dist=Math.round(j.dist*k*10)/10;j.dur=Math.round(j.dur*k);j.te=j.ts+j.dur*6e4;});
journeys.sort((a,b)=>b.ts-a.ts);
journeys.forEach((j,i)=>{j.id='J-'+(4800-i);j.events.forEach((e,n)=>{e.id=j.id+'-'+n;e.j=j.id;e.d=j.d;e.v=j.v;e.src=j.src;});});
// Liam today: 3 harsh braking + 1 speeding
const lt=journeys.filter(j=>j.d==='d4'&&j.ts>new Date(2026,9,2).getTime()).sort((a,b)=>a.ts-b.ts);
if(lt.length){
 const j0=lt[0],j1=lt[1]||lt[0];
 const at=(j,f)=>{const i=Math.floor(f*(j.pts.length-1));return j.pts[i];};
 const p1=at(j0,.5),p2=at(j0,.7),p3=at(j1,.4),p4=at(j1,.6);
 j0.events=[{type:'braking',x:p1[0],y:p1[1],road:'A653 Dewsbury Road, Beeston',speed:31,limit:30,sev:'Medium',ts:j0.ts+0.5*j0.dur*6e4},
  {type:'speeding',x:p2[0],y:p2[1],road:'A653 Dewsbury Road, Beeston',speed:42,limit:30,sev:'High',ts:j0.ts+0.7*j0.dur*6e4},
  {type:'braking',x:p2[0]+6,y:p2[1]+4,road:'A653 Dewsbury Road, Beeston',speed:36,limit:30,sev:'High',ts:j0.ts+0.75*j0.dur*6e4}];
 j1.events=(j1===j0?j0.events:[]).concat([{type:'braking',x:p3[0],y:p3[1],road:'A61 Hunslet Road',speed:28,limit:30,sev:'Low',ts:j1.ts+0.4*j1.dur*6e4}]);
 if(j1!==j0)j1.events=[j1.events[j1.events.length-1]];
 [j0,j1].forEach(j=>{j.score=Math.max(41,74-j.events.length*9);j.max=Math.max(j.max,42);j.events.forEach((e,n)=>{e.id=j.id+'-'+n;e.j=j.id;e.d=j.d;e.v=j.v;e.src=j.src;});});
}
const events=[];journeys.forEach(j=>j.events.forEach(e=>events.push(e)));
events.sort((a,b)=>b.ts-a.ts);

const issues=[
 {id:'i1',v:'v2',d:'d2',kind:'Smartphone permissions disabled',sev:'red',health:'Permissions disabled',
  explain:'Location permission for FloowFleet has been switched off on Sarah Patel’s iPhone since 07:58 this morning.',
  impact:'Journeys in YK23 NFS are not being recorded. Business mileage and safety scores for today will be incomplete.',
  action:'Send Sarah a reminder to set location access to “Always” in her iPhone settings.',btn:'Send permission reminder'},
 {id:'i2',v:'v3',d:null,kind:'Windscreen TAG battery low',sev:'amber',health:'Battery low',
  explain:'The Windscreen TAG in YK22 ELE is reporting 12% battery. At current use this lasts about 9 more days.',
  impact:'When the battery runs out, journeys in this van will stop being recorded.',
  action:'Order a replacement CR2477 battery (free with your plan) or swap the TAG.',btn:'Order replacement battery'},
 {id:'i3',v:'v5',d:'d5',kind:'No vehicle data for 24 hours',sev:'red',health:'Offline',
  explain:'The fitted device in YK20 MBE last sent data at 08:16 yesterday from Pudsey. The van may be parked, but the device has not checked in since.',
  impact:'Location, journeys and mileage for the Sprinter are not up to date. Mileage-based service tracking may drift.',
  action:'Ask Chloe to start the engine for 5 minutes. If the device stays offline, book a free installer check.',btn:'Run remote device check'},
 {id:'i4',v:'v6',d:'d6',kind:'Connected vehicle authorisation expiring',sev:'amber',health:'Expires in 6 days',
  explain:'Tesla data access for YK24 EVF was authorised on 4 Nov 2025 and must be renewed by 8 Oct 2026.',
  impact:'If not renewed, location, mileage and battery data from the Tesla will stop.',
  action:'Renew consent in your Tesla account. This takes about a minute.',btn:'Renew authorisation'},
 {id:'i5',v:'v2',d:'d7',kind:'BLE tag not detected',sev:'amber',health:'Tag not detected',
  explain:'Emma Brooks’s phone recorded 2 journeys on Saturday without detecting the BLE tag in YK23 NFS.',
  impact:'Those journeys could not be matched to a vehicle automatically.',
  action:'Ask Emma to keep Bluetooth switched on, then re-pair the tag from the app.',btn:'Re-pair BLE tag'},
];
const resolvedHistory=[
 {kind:'OBD device offline',v:'v1',date:'21 Sep 2026',note:'Device reseated in OBD port by James Wilson'},
 {kind:'Fitted device offline',v:'v4',date:'9 Sep 2026',note:'Fuse replaced during service'},
 {kind:'Connected vehicle authorisation expired',v:'v6',date:'4 Nov 2025',note:'Owner consent renewed'},
];

export const FF: any={NOW,DAY,P,CUST,vehicles,drivers,journeys,events,issues,resolvedHistory,SRC};
