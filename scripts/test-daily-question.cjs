const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
function load(file){const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,Date,Number,Error});return exports;}
const {dailyWindow}=load('src/lib/daily-schedule.ts'),{isPollOpen,getPollDeadline}=load('src/lib/poll-utils.ts');
const now=new Date('2026-12-04T00:00:00Z');
const {startsAt,endsAt}=dailyWindow('2026-12-04T18:00',1,2,now);
assert.equal(startsAt.toISOString(),'2026-12-04T12:30:00.000Z');
assert.equal(endsAt.getTime()-startsAt.getTime(),26*3600000);
const p={active:true,createdAt:now,deadlineDays:3,dailyStartsAt:startsAt,dailyEndsAt:endsAt};
assert.equal(isPollOpen(p,new Date(startsAt.getTime()-1)),false);
assert.equal(isPollOpen(p,startsAt),true);
assert.equal(isPollOpen(p,new Date(endsAt.getTime()-1)),true);
assert.equal(isPollOpen(p,endsAt),false);
assert.equal(isPollOpen({...p,active:false},startsAt),false);
assert.equal(getPollDeadline(p).getTime(),endsAt.getTime());
assert.equal(isPollOpen({active:true,createdAt:now,deadlineDays:3},now),true);
assert.equal(isPollOpen({active:true,createdAt:now,deadlineDays:3},new Date(now.getTime()+3*86400000)),false);
assert.equal(dailyWindow('',0,1,now).endsAt.getTime(),now.getTime()+3600000);
for(const args of [['',0,0],['',61,0],['',0,24],['2026-02-30T12:00',1,0],['2026-12-03T18:00',1,0]])assert.throws(()=>dailyWindow(...args,now));
console.log('Daily question schedule tests passed: IST, duration, start/end boundaries, cancellation and legacy polls.');
