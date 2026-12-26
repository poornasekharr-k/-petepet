import type { CareEvent } from "@petepet/types";

export const careUnits: Record<string,string> = {
  Meal:"", Water:"ml", Vaccination:"", Deworming:"", Medication:"",
  "Vet visit":"", Weight:"kg", Symptoms:"", Sleep:"hours", Grooming:"",
  Activity:"min", Training:"", Habitat:"", Expense:"INR", Memory:"", Task:""
};

export function expenseCsv(rows:CareEvent[]) {
  const cells=rows.filter(r=>r.kind==="Expense" && r.completed_at).map(r=>{
    let title=r.title.replace(/[\r\n\t]+/g," ").replace(/"/g,'""');
    if(/^\s*[=+@-]/.test(title)) title="'"+title;
    return [r.completed_at,'"'+title+'"',r.amount].join(",");
  });
  return ["Completed UTC,Description,INR",...cells].join("\r\n");
}

export function calendarEntry(row:CareEvent, leadDays:0|1|3|7) {
  const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d+Z$/,"Z");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//PetePet//Care//EN",
    "BEGIN:VEVENT","UID:"+row.id+"@petepet","DTSTAMP:"+stamp(new Date()),
    "DTSTART:"+stamp(new Date(row.due_at)),"SUMMARY:PetePet - "+row.kind,
    "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Pet care reminder",
    "TRIGGER:"+(leadDays?"-P"+leadDays+"D":"PT0S"),"END:VALARM",
    "END:VEVENT","END:VCALENDAR",""].join("\r\n");
}

export function localMinute(date = new Date()) {
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

export function localInstant(when:string) {
  const date=new Date(when);
  if(!Number.isFinite(date.getTime()) || localMinute(date)!==when)
    throw Error("Use a valid local date and time, YYYY-MM-DDTHH:mm.");
  return date.toISOString();
}

export const schedules = ["Once","Daily × 7","Weekly × 4"] as const;
export type Schedule = typeof schedules[number];

export function occurrences(draft:ReturnType<typeof careDraft>, schedule:Schedule){
  if(!schedules.includes(schedule)) throw Error("Choose a supported schedule.");
  if(schedule==="Once") return [draft];
  if(draft.completed_at) throw Error("Log each completion separately.");
  const first=new Date(draft.due_at);
  const daily=schedule==="Daily × 7";
  return Array.from({length:daily?7:4},(_,i)=>{
    const date=new Date(first);
    date.setDate(first.getDate()+i*(daily?1:7));
    if(date.getHours()!==first.getHours() || date.getMinutes()!==first.getMinutes())
      throw Error("A clock change skips this time. Choose a different time.");
    return {...draft,due_at:date.toISOString()};
  });
}

export function weeklyActivity(rows:CareEvent[],now=new Date()){
  const totals=new Map<string,number>();
  for(const row of rows){
    if(row.kind!=="Activity" || !row.completed_at || !row.amount)continue;
    const day=localMinute(new Date(row.completed_at)).slice(0,10);
    totals.set(day,(totals.get(day)??0)+Math.round(row.amount*100));
  }
  return Array.from({length:7},(_,i)=>{
    const date=new Date(now);
    date.setDate(now.getDate()+i-6);
    const day=localMinute(date).slice(0,10);
    return {day,minutes:totals.has(day)?totals.get(day)!/100:null};
  });
}

export function careDraft(kind:string, title:string, when:string, value:string, done:boolean) {
  const date = new Date(when);
  const amount = careUnits[kind] ? Number(value) : null;
  if (!Object.hasOwn(careUnits,kind) || !title.trim() || title.trim().length>240)
    throw Error("Enter a description of up to 240 characters.");
  if (!Number.isFinite(date.getTime()) || localMinute(date)!==when)
    throw Error("Use a valid local date and time, YYYY-MM-DDTHH:mm.");
  if (done && date.getTime()>Date.now()) throw Error("Choose a past time or schedule this for later.");
  if (amount!==null && (!/^\d+(\.\d{1,2})?$/.test(value) || amount<=0 || amount>=1e10))
    throw Error("Enter a positive amount with up to two decimals.");
  return {kind,title:title.trim(),amount,due_at:date.toISOString(),completed_at:done?date.toISOString():null};
}

export function careSummary(rows:CareEvent[], now=new Date()) {
  const day=localMinute(now).slice(0,10);
  const done=rows.filter(r=>r.completed_at);
  const pending=rows.filter(r=>!r.completed_at).sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at));
  const date=(r:CareEvent)=>localMinute(new Date(r.completed_at!));
  return {
    pending,
    done:done.sort((a,b)=>Date.parse(b.completed_at!)-Date.parse(a.completed_at!)),
    today:done.filter(r=>date(r).startsWith(day)).length,
    spent:done.filter(r=>r.kind==="Expense" && date(r).startsWith(day.slice(0,7)))
      .reduce((sum,r)=>sum+Math.round((r.amount??0)*100),0)/100
  };
}
