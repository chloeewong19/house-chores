// Who lives here, what each job involves and how it rotates. Used by the site and by the reminders in notify/.
globalThis.CHORES=(()=>{
const mod=(a,b)=>((a%b)+b)%b;
const P=[{id:'navya',n:'Navya',up:1},{id:'chloe',n:'Chloe',up:0},{id:'emily',n:'Emily',up:1},{id:'alea',n:'Alea',up:0},{id:'tiara',n:'Tiara',up:1},{id:'ridz',n:'Ridz',up:0}];
// Each task is [label, times a week (.5 is every 2 weeks), what done looks like, its how-to guide]. Slots 0 and 3 always hold one person from each floor.
const BATH=[['Clean toilet',1,'Bowl, under the rim, seat, handle and base.','toilet'],['Wipe sink and mirror',1,'No toothpaste, hair or water spots.','bsink'],['Scrub bathtub',.5,'Tub, walls and taps, with no ring or soap film.','tub'],['Sweep up hair and empty bin',1,'Clear floor and drain, with a new bin bag in.','bfloor'],['Mop floor',.5,'Sweep first, then mop to the door.','mop']];
const BG='Keep the bathroom fresh for everyone on your floor.';
const J=[{n:'Bathroom',g:BG,t:BATH},
 {n:'Living room clean',g:'Keep the floor and surfaces free of dust and crumbs.',t:[['Vacuum',2,'The whole floor, including corners and around the sofa.','vac'],['Dust windowsill, TV dock and TV',1,'Use a dry cloth on the TV screen.','dust']]},
 {n:'Living room tidy',g:'A quick reset each day, so anyone can walk in and sit down.',t:[['Fold blankets on the dog bed',7,'All folded, none on the floor.','tidy'],['Make the sofa look presentable',7,'Cushions straight, crumbs and clothes off.','tidy'],['Put chairs and stray stuff away',7,'Chairs back in place, nothing left lying around.','tidy']]},
 {n:'Bathroom',g:BG,t:BATH},
 {n:'Kitchen daily',g:'Everyone wakes up to clear counters and a clean sink.',t:[['Wipe down counters',7,'Clear crumbs and spills, including around the hob.','counter'],['Clean sink',2,'Scrub the basin and tap, and empty the drain.','ksink']]},
 {n:'Kitchen clean',g:'The deeper kitchen cleaning that daily wiping misses.',t:[['Clean hob grates',1,'Lift them off, wash them and wipe underneath.','hob'],['Clean microwave',1,'Inside walls, plate and door.','micro']]}];
const by=id=>P.find(p=>p.id===id);
const altOn=(n,w)=>n!==.5||w%2===0;
// Taking the trash out is shared by everyone. The two lightest jobs also wheel the bins.
const CREW=[[5,'Wheels bins out','out'],[1,'Wheels bins in','in']];
// The six jobs' owners in week w (0 is the first week), before any swaps.
const base=w=>J.map((_,s)=>P[mod(s-w,6)].id);
const okOrder=o=>Array.isArray(o)&&o.length===6&&P.every(p=>o.includes(p.id));
const job=(w,s)=>s%3?J[s].n:(by(base(w)[s]).up?'Upstairs':'Downstairs')+' bathroom';
return{P,J,CREW,altOn,base,okOrder,job};
})();
