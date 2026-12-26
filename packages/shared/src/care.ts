import type { CareEvent } from "@petepet/types";

export const careUnits: Record<string,string> = {
  Meal:"", Water:"ml", Vaccination:"", Deworming:"", Medication:"",
  "Vet visit":"", Weight:"kg", Symptoms:"", Sleep:"hours", Grooming:"",
  Activity:"min", Training:"", Habitat:"", Expense:"INR", Memory:"", Task:""
};

export function localMinute(date = new Date()) {
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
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
