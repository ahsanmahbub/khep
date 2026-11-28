function rideFields(trip,prefs){
  return '<label>Platform<select name="platform"><option>Direct</option><option>Pathao</option><option>Uber</option><option>Other</option></select></label><details><summary>Include this ride in Route memory</summary><p class="hint">Enter actual distance and total working time. Use the same route name for repeat trips.</p>'+
    [['paid','Passenger distance (km)',''],['empty','Empty riding (km)',0],['work','Total minutes, including waiting',''],['eff','Bike mileage (km/L)',prefs.eff||40],['price','Fuel price (৳/L)',prefs.price||125]].map(([name,label,v])=>'<label>'+label+'<input type="number" min="'+(name==='empty'?0:0.01)+'" step="any" name="'+name+'" value="'+v+'"></label>').join('')+'</details>';
}
function rideDetails(v){
  const base={platform:v.platform};
  if(v.paid && v.work && +v.eff>0 && +v.price>0)return {...base,metrics:{paid:+v.paid,empty:+v.empty,work:+v.work,eff:+v.eff,price:+v.price}};
  return base;
}
function filterHistory(entries){
  return entries.filter(x=>($('platformFilter').selectedIndex===0||$('platformFilter').value===(x.platform||'Unspecified'))&&(!$('since').value||x.date>=$('since').value)&&(!$('until').value||x.date<=$('until').value));
}
function rankings(entries){
  const groups=new Map();
  for(const row of entries){
    if(!row.metrics)continue;
    const m=row.metrics,key=row.name.trim().replace(/\s+/g,' ').toLowerCase(),g=groups.get(key)||{name:row.name,count:0,afterFuel:0,minutes:0,empty:0};
    g.count++;g.afterFuel+=row.amount-(m.paid+m.empty)*m.price/m.eff;g.minutes+=m.work;g.empty+=m.empty;groups.set(key,g);
  }
  return [...groups.values()].map(g=>({...g,hour:g.afterFuel*60/g.minutes})).sort((a,b)=>b.hour-a.hour);
}
function showMemory(entries){
  const ranked=rankings(entries);
  $('insights').innerHTML=ranked.map(g=>'<div class="row"><div><b>'+esc(g.name)+'</b><small>'+g.count+' ride(s) · '+Number(g.empty.toFixed(1))+' empty km</small></div><strong>'+money(Math.round(g.hour))+'/hr</strong></div>').join('')||'<p>No measured rides in this selection. When logging a ride, add its distance and working time to see it here.</p>';
}
function readBackup(raw){
  const b=JSON.parse(raw);if(b.format!=='khep-ledger-v2'||!Array.isArray(b.entries)||b.entries.length>100000)throw Error('Invalid backup');
  const ids=new Set();
  for(const r of b.entries){
    if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||!['Ride','Fuel','Food','Maintenance','Other'].includes(r.cat)||typeof r.name!=='string'||!Number.isFinite(r.amount)||r.amount<=0||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!/^\d{2}:\d{2}$/.test(r.time))throw Error('Invalid record');
    ids.add(r.id);
    if(r.metrics&&(!['paid','work','eff','price'].every(k=>Number.isFinite(r.metrics[k])&&r.metrics[k]>0)||!Number.isFinite(r.metrics.empty)||r.metrics.empty<0))throw Error('Invalid ride details');
    if(r.platform!==undefined&&!['Uber','Pathao','Other','Direct'].includes(r.platform))throw Error('Invalid platform');
  }
  return b;
}
function withIds(){let a=data();if(a.some(x=>!x.id)){a=a.map(x=>x.id?x:{...x,id:crypto.randomUUID()});localStorage.setItem(key(),JSON.stringify(a))}return a}
function openBackup(){
  const entries=withIds(),raw=JSON.stringify({format:'khep-ledger-v2',mode:demo?'demo':'personal',entries});
  const d=document.createElement('dialog');d.innerHTML='<div class="heading"><h2>Ledger backup</h2><button class="close" aria-label="Close">×</button></div><p class="hint">Save this text in a private file to keep your rides and expenses when changing phones. To restore, paste a previous backup below. Matching records are skipped.</p><button class="mini" type="button" data-save>Save backup file</button><label>Load a backup file<input data-load type="file" accept=".json,application/json"></label><label>Backup text<textarea rows="7"></textarea></label><div class="actions"><button class="outline">Select all</button><button class="primary">Restore entries</button></div><p role="status"></p>';document.body.append(d);
  const box=d.querySelector('textarea'),status=d.querySelector('[role=status]');box.value=raw;
  d.querySelector('[data-save]').onclick=()=>{
    if(location.hostname==='appassets.androidplatform.net'){location.href='khep:save-backup';return}
    const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='khep-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  d.querySelector('[data-load]').onchange=async e=>{const f=e.target.files[0];if(f){try{if(f.size>30000000)throw Error();box.value=await f.text();status.textContent='Select Restore entries to merge this file.'}catch{status.textContent='Unable to load file.'}}};
  d.querySelector('.close').onclick=()=>d.close();d.onclose=()=>d.remove();d.querySelector('.outline').onclick=()=>{box.focus();box.select()};
  d.querySelector('.primary').onclick=()=>{try{const b=readBackup(box.value);if(b.mode!==(demo?'demo':'personal'))throw Error('Switch to the matching ledger first.');const existing=withIds(),ids=new Set(existing.map(x=>x.id)),added=b.entries.filter(x=>!ids.has(x.id));localStorage.setItem(key(),JSON.stringify(existing.concat(added)));render();status.textContent=added.length+' entries restored.'}catch(e){status.textContent=e.message.includes('matching ledger')?e.message:'Could not restore this backup. Check that you copied the complete text.'}};d.showModal();
}
document.addEventListener('DOMContentLoaded',()=>{['platformFilter','since','until'].forEach(id=>$(id).onchange=render);$('backup').onclick=openBackup});
