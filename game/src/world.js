// MERCUSUAR SENJA world data: 9 districts, 27 landmarks, 9 errands, 6 boat routes.
export const WORLD = { w: 3200, h: 2400 };
export const DISTRICTS = [
  { name:'Pelabuhan Senja', x:420, y:1850, r:430, land:'#8a6a4a', accent:'#ffb35c', icon:'anchor' },
  { name:'Pasar Rempah', x:1150, y:1750, r:450, land:'#9c5f43', accent:'#ff7847', icon:'spice' },
  { name:'Kampung Nelayan', x:1900, y:1900, r:440, land:'#7d7a52', accent:'#ffd166', icon:'fish' },
  { name:'Sawah Bertingkat', x:2650, y:1750, r:460, land:'#6f8f4e', accent:'#cde86b', icon:'rice' },
  { name:'Hutan Bakau', x:600, y:1050, r:460, land:'#3f6b4f', accent:'#7fe0b2', icon:'mangrove' },
  { name:'Kota Tua', x:1400, y:1100, r:470, land:'#8d7b68', accent:'#ffe3a3', icon:'gate' },
  { name:'Dermaga Feri', x:2250, y:1050, r:450, land:'#5f7d8c', accent:'#8fd8ff', icon:'ferry' },
  { name:'Bukit Lentera', x:1000, y:380, r:470, land:'#5c6e8a', accent:'#ffb3d9', icon:'hill' },
  { name:'Tanjung Mercusuar', x:2350, y:380, r:500, land:'#6a5a7d', accent:'#fff3b0', icon:'lighthouse' },
];
const L = (d,name,dx,dy,kind)=>({district:d,name,x:DISTRICTS[d].x+dx,y:DISTRICTS[d].y+dy,kind});
export const LANDMARKS = [
  L(0,'Senja Quay',-160,120,'dock'), L(0,'Coffee Warehouse',120,-60,'house'), L(0,'Signal Mast',40,170,'mast'),
  L(1,'Spice Arcade',-180,-40,'market'), L(1,'Great Scales',90,90,'scales'), L(1,'Banyan Court',180,-150,'tree'),
  L(2,'Beached Boats',-170,110,'boat'), L(2,'Fish Drying Yard',60,-80,'yard'), L(2,'Small Surau',190,80,'surau'),
  L(3,'Terrace Steps',-190,-60,'terraces'), L(3,'Field Hut',40,110,'hut'), L(3,'Water Wheel',200,-120,'wheel'),
  L(4,'Wooden Bridge',-180,60,'bridge'), L(4,'Canopy Tower',80,-140,'tower'), L(4,'Giant Mangrove Roots',190,120,'roots'),
  L(5,'Old City Gate',-200,40,'gate'), L(5,'Clock Tower',30,-150,'clock'), L(5,'Old Coffee House',200,90,'house'),
  L(6,'Ferry Office',-180,-40,'house'), L(6,'Dock Lamps Row',40,140,'lamps'), L(6,'Cargo Shed',210,-90,'warehouse'),
  L(7,'Hill Stairs',-170,120,'stairs'), L(7,'Lookout Post',60,-90,'tower'), L(7,'Lone Pine',210,60,'pine'),
  L(8,'Moving Lighthouse',0,-60,'lighthouse'), L(8,'Black Reef',-220,150,'reef'), L(8,'Wrecked Perahu',230,130,'wreck'),
];
export const ERRANDS = [
  { item:'coffee sacks', from:1, to:5, text:'Carry coffee sacks to the Great Scales' },
  { item:'chili baskets', from:4, to:7, text:'Take chili baskets to the Fish Drying Yard' },
  { item:'salted fish', from:6, to:10, text:'Bring salted fish to the Field Hut' },
  { item:'rice seedlings', from:9, to:14, text:'Carry rice seedlings to the Giant Mangrove Roots' },
  { item:'mangrove honey', from:13, to:16, text:'Deliver mangrove honey to the Clock Tower' },
  { item:'ferry tickets', from:15, to:18, text:'Take ferry tickets to the Ferry Office' },
  { item:'lamp oil', from:20, to:22, text:'Carry lamp oil to the Lookout Post' },
  { item:'brass lens cloth', from:21, to:25, text:'Bring the lens cloth to the Black Reef keeper' },
  { item:'the dawn bell', from:17, to:24, text:'Carry the dawn bell to the Moving Lighthouse' },
];
// 6 boat routes between docks (landmark indices used as piers)
export const ROUTES = [ [0,6],[6,18],[18,0],[0,25],[25,18],[6,25] ];
export const BECAKS = [ {x:980,y:1900},{x:1500,y:1250},{x:2400,y:1900},{x:760,y:560} ];
export const HEADLANDS = [ {x:2350,y:320},{x:2900,y:700},{x:500,y:300},{x:3000,y:2050},{x:350,y:2150},{x:1600,y:260},{x:2750,y:1250},{x:700,y:1400},{x:2350,y:320} ];
export function seededTrees(){ const out=[]; let s=987654321; const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
  for(let i=0;i<420;i++){ const d=DISTRICTS[Math.floor(rnd()*9)]; const a=rnd()*6.283, r=rnd()*d.r*0.92;
    out.push({x:d.x+Math.cos(a)*r,y:d.y+Math.sin(a)*r*0.72,s:0.7+rnd()*0.9,c:rnd()}); } return out; }
