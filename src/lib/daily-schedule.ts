// Admin form inputs are explicitly Indian Standard Time, not server/browser local time.
export function dailyWindow(startInput:string,days:number,hours:number,now=new Date()) {
  if(!Number.isInteger(days)||days<0||days>60||!Number.isInteger(hours)||hours<0||hours>23||days*24+hours<1||days*24+hours>1440)throw new Error('Duration must be 1 hour to 60 days.');
  let startsAt=now;
  if(startInput){
    if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(startInput))throw new Error('Enter a valid IST start time.');
    startsAt=new Date(startInput+':00+05:30');
    if(!Number.isFinite(startsAt.getTime())||new Date(startsAt.getTime()+19800000).toISOString().slice(0,16)!==startInput)throw new Error('Enter a valid IST date and time.');
    if(startsAt<now)throw new Error('Scheduled start must be in the future; leave blank to start now.');
  }
  return {startsAt,endsAt:new Date(startsAt.getTime()+(days*24+hours)*3600000)};
}
