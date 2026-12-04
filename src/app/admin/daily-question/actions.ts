'use server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';
import { dailyWindow } from '@/lib/daily-schedule';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const text=(form:FormData,key:string)=>String(form.get(key)||'').trim();
function refresh(){for(const path of ['/','/en','/admin/daily-question','/national-polls','/sitemap.xml','/closed-polls'])revalidatePath(path);}
export async function scheduleDailyQuestion(form:FormData){
 if(!(await isAdmin()))throw new Error('Admin access required');
 let message='Question scheduled.';
 try{
  const question=z.string().min(5).max(500).parse(text(form,'question'));
  const options=z.array(z.string().min(1).max(255)).min(2).max(15).parse(text(form,'options').split(/\r?\n/).map(s=>s.trim()).filter(Boolean));
  if(new Set(options.map(s=>s.normalize('NFC').toLocaleLowerCase())).size!==options.length)throw Error('Options must be distinct.');
  const {startsAt,endsAt}=dailyWindow(text(form,'start'),Number(text(form,'days')),Number(text(form,'hours')));
  const requiresLogin=form.get('requiresLogin')==='on';
  await db.$transaction(async tx=>{
   await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(208421706)`;
   const overlap=await tx.poll.findFirst({where:{active:true,dailyStartsAt:{lt:endsAt},dailyEndsAt:{gt:startsAt}},select:{id:true}});
   if(overlap)throw Error('Another daily question overlaps this time window.');
   await tx.poll.create({data:{question,creatorName:'JanPoll',scope:'NATIONAL',stateCode:null,categoryType:'non-political',topic:'others',electionType:null,active:true,isVerified:false,requiresLogin,deadlineDays:Math.ceil((endsAt.getTime()-startsAt.getTime())/86400000),dailyStartsAt:startsAt,dailyEndsAt:endsAt,options:{create:options.map((text,order)=>({text,order,voteCount:0}))}}});
  });
 }catch(error){console.error('Daily question scheduling failed',error);message=error instanceof z.ZodError?'Check question and 2–15 valid options.':error instanceof Error && /^(Duration must|Enter a valid|Scheduled start|Options must|Another daily)/.test(error.message)?error.message:'Unable to schedule question.';}
 refresh();redirect('/admin/daily-question?msg='+encodeURIComponent(message));
}
export async function closeDailyQuestion(form:FormData){
 if(!(await isAdmin()))throw new Error('Admin access required');
 const id=text(form,'id');
 if(!id||form.get('confirm')!=='on')redirect('/admin/daily-question?msg=Confirmation+required');
 await db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(208421706)`;
  await tx.$queryRaw`SELECT "id" FROM "Poll" WHERE "id"=${id} FOR UPDATE`;
  await tx.poll.updateMany({where:{id,dailyStartsAt:{not:null},active:true},data:{active:false}});
 });
 refresh();revalidatePath('/poll/'+id);redirect('/admin/daily-question?msg=Question+closed+or+cancelled');
}
