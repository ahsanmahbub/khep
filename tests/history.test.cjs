const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const ctx=vm.createContext({document:{addEventListener(){}}});
vm.runInContext(fs.readFileSync('dist/ledger.js','utf8'),ctx);
test('Route memory includes empty distance and working time',()=>{
  const rows=[{name:'Mirpur',amount:200,metrics:{paid:10,empty:5,price:120,eff:40,work:30}},{name:'mirpur',amount:100,metrics:{paid:4,empty:1,price:120,eff:40,work:30}},{name:'Old',amount:100}];
  const ranked=ctx.rankings(rows);
  assert.equal(ranked.length,1); assert.equal(ranked[0].hour,240); assert.equal(ranked[0].count,2);
});
test('Backup validation accepts a valid entry and rejects duplicate IDs',()=>{
  const x={id:'one',name:'Lunch',cat:'Food',date:'2026-11-28',time:'12:00',amount:100};
  const pack=entries=>JSON.stringify({format:'khep-ledger-v2',mode:'personal',entries});
  assert.equal(ctx.readBackup(pack([x])).entries[0].amount,100);
  assert.throws(()=>ctx.readBackup(pack([x,x])));
});
