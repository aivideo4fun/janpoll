import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { db } from '@/lib/db';
import { googleAuthOptions } from '@/lib/google-auth';
import { takeRateLimit } from '@/lib/rate-limit';
import { validReader, commentBody } from '@/lib/article-engagement';
export const dynamic='force-dynamic';
const cookie='jp_article_reader';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
type Context={params:Promise<{slug:string}>};
async function articleId(ctx:Context){const {slug}=await ctx.params;return (await db.article.findFirst({where:{slug,published:true},select:{id:true}}))?.id;}
async function stats(id:string,reader:string){
 const [views,likes,commentCount,own,comments]=await Promise.all([
  db.articleReader.count({where:{articleId:id,viewed:true}}),
  db.articleReader.count({where:{articleId:id,liked:true}}),
  db.articleComment.count({where:{articleId:id,approved:true}}),
  db.articleReader.findUnique({where:{articleId_browserId:{articleId:id,browserId:reader}},select:{liked:true}}),
  db.articleComment.findMany({where:{articleId:id,approved:true},orderBy:[{createdAt:'desc'},{id:'desc'}],take:50,select:{id:true,body:true,createdAt:true,user:{select:{name:true}}}}),
 ]);
 return {views,likes,commentCount,liked:own?.liked??false,comments:comments.map(c=>({id:c.id,body:c.body,createdAt:c.createdAt,name:c.user.name?.slice(0,80)||'JanPoll member'}))};
}
export async function GET(req:NextRequest,ctx:Context){
 try{
  const id=await articleId(ctx);if(!id)return reply({error:'Article not found'},404);
  const previous=req.cookies.get(cookie)?.value;
  const reader=validReader(previous)?previous!:randomBytes(32).toString('hex');
  const res=reply(await stats(id,reader));
  if(!validReader(previous))res.cookies.set(cookie,reader,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'&&process.env.NEXTAUTH_URL?.startsWith('https://'),path:'/',maxAge:60*60*24*365});
  return res;
 }catch{ return reply({error:'Engagement unavailable'},503); }
}
export async function POST(req:NextRequest,ctx:Context){
 try{
  const origin=req.headers.get('origin');
  if(!origin||origin!==new URL(process.env.NEXTAUTH_URL||req.url).origin)return reply({error:'Invalid origin'},403);
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'JSON required'},415);
  const raw=await req.text();if(raw.length>5000)return reply({error:'Request too large'},413);
  let body;try{body=JSON.parse(raw);}catch{return reply({error:'Invalid JSON'},400);}
  if(!body||typeof body!=='object')return reply({error:'Invalid request'},400);
  const id=await articleId(ctx);if(!id)return reply({error:'Article not found'},404);
  const reader=req.cookies.get(cookie)?.value;
  if(!validReader(reader)||!reader)return reply({error:'Please reload the article'},409);
  if(body.action==='view'||body.action==='like'){
   if(!(await takeRateLimit('article-engagement',reader,30,60)).allowed)return reply({error:'Please try again shortly'},429);
   if(body.action==='like'&&typeof body.liked!=='boolean')return reply({error:'Invalid like'},400);
   const change=body.action==='view'?{viewed:true}:{liked:body.liked as boolean};
   await db.articleReader.upsert({where:{articleId_browserId:{articleId:id,browserId:reader}},create:{articleId:id,browserId:reader,...change},update:change});
   return reply(await stats(id,reader));
  }
  if(body.action==='comment'){
   const session=await getServerSession(googleAuthOptions);
   const userId=session?.user?.id;
   if(!userId)return reply({error:'Google login required'},401);
   const content=commentBody(body.body);
   if(!content)return reply({error:'Enter 2–1000 characters'},400);
   try{await db.articleComment.create({data:{articleId:id,userId,body:content,minuteBucket:Math.floor(Date.now()/60000)}});}
   catch(error){if((error as {code?:string}).code==='P2002')return reply({error:'Please wait before posting another comment'},429);throw error;}
   return reply({pending:true,message:'Comment submitted for moderation.'},201);
  }
  return reply({error:'Unknown action'},400);
 }catch{return reply({error:'Unable to save engagement'},503);}
}
