import { Eye,Heart,MessageCircle } from 'lucide-react';
import { db } from '@/lib/db';
export async function articleMetrics(ids:string[]){
 if(!ids.length)return new Map<string,{views:number;likes:number;comments:number}>();
 const [views,likes,comments]=await Promise.all([
 db.articleReader.groupBy({by:['articleId'],where:{articleId:{in:ids},viewed:true},_count:{_all:true}}),
 db.articleReader.groupBy({by:['articleId'],where:{articleId:{in:ids},liked:true},_count:{_all:true}}),
 db.articleComment.groupBy({by:['articleId'],where:{articleId:{in:ids},approved:true},_count:{_all:true}}),
 ]);
 const map=new Map(ids.map(id=>[id,{views:0,likes:0,comments:0}]));
 for(const v of views)map.get(v.articleId)!.views=v._count._all;
 for(const v of likes)map.get(v.articleId)!.likes=v._count._all;
 for(const v of comments)map.get(v.articleId)!.comments=v._count._all;
 return map;
}
export function ArticleMetrics({stats}:{stats?:{views:number;likes:number;comments:number}}){
 return <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500" aria-label="Article activity"><span className="inline-flex items-center gap-1"><Eye size={15} aria-hidden/> {stats?.views??'—'} views</span><span className="inline-flex items-center gap-1"><Heart size={15} aria-hidden/> {stats?.likes??'—'} likes</span><span className="inline-flex items-center gap-1"><MessageCircle size={15} aria-hidden/> {stats?.comments??'—'} comments</span></div>;
}
