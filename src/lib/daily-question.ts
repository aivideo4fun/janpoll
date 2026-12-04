import 'server-only';
import { db } from '@/lib/db';
export async function getDailyQuestion(){
 const now=new Date();
 return db.poll.findFirst({where:{active:true,dailyStartsAt:{lte:now},dailyEndsAt:{gt:now}},orderBy:{dailyStartsAt:'desc'},select:{id:true,question:true,dailyStartsAt:true,dailyEndsAt:true,options:{orderBy:[{order:'asc'},{id:'asc'}],select:{id:true,text:true,voteCount:true}}}}).catch(error=>{console.error('Daily question unavailable',error);return null;});
}
