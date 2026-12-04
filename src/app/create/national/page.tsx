import NationalForm from './NationalForm';
import {nationalLanguage} from '@/lib/national-copy';
export const metadata={title:'Create a National Poll | JanPoll India'};
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string}>}){return <NationalForm language={nationalLanguage((await searchParams).lang)}/>;}
