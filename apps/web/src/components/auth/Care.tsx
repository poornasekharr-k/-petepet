import {useState} from "react";
import {useCare} from "@petepet/shared/useCare";
import {calendarEntry,careUnits,expenseCsv,localMinute} from "@petepet/shared";
import type {PetProfile} from "@petepet/types";
import {getSupabaseBrowserClient} from "@/lib/supabase/client";

export function Care({pet}:{pet:PetProfile}){
 const c=useCare(getSupabaseBrowserClient(),pet.id);
 const [day,setDay]=useState("");
 const unit=careUnits[c.kind];
 const input="min-w-0 w-full rounded-xl border-2 border-black p-3 bg-white";
 const button="rounded-full bg-petepet-primary text-white px-4 py-2 font-bold disabled:opacity-50";
 function download(name:string,content:string,type:string){
   const blob=new Blob([content],{type});
   const a=document.createElement("a");
   a.href=URL.createObjectURL(blob); a.download=name; a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 return <section className="mx-auto mt-6 max-w-6xl rounded-[28px] border-2 border-black bg-petepet-mint p-5 shadow-[0_5px_0_#202020]">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <h2 className="break-all font-display text-3xl font-bold">{pet.name}’s day</h2>
 <a className="rounded-full bg-white px-4 py-2 font-bold text-red-800" href="https://www.google.com/maps/search/emergency+vet+near+me">Find an emergency vet ↗</a></div>
 <p className="my-3" aria-live="polite">{c.busy?"Updating…":c.error||c.today+" completed today · "+c.pending.length+" pending · ₹"+c.spent.toFixed(2)+" this month"}</p>
 <div className="grid gap-5 md:grid-cols-2">
 <fieldset disabled={c.busy} className="min-w-0 space-y-3 rounded-3xl bg-white p-4">
 <legend className="rounded-full bg-petepet-butter px-4 py-2 font-bold">Add care</legend>
 <select aria-label="Category" className={input} value={c.kind} onChange={e=>{c.setKind(e.target.value);c.setValue("")}}>{Object.keys(careUnits).map(k=><option key={k}>{k}</option>)}</select>
 <input className={input} aria-label="Description" maxLength={240} placeholder={c.kind==="Medication"?"Medicine and vet-prescribed instructions":"Description or notes"} value={c.title} onChange={e=>c.setTitle(e.target.value)}/>
 {unit&&<input className={input} aria-label={unit} placeholder={"Amount in "+unit} inputMode="decimal" value={c.value} onChange={e=>c.setValue(e.target.value)}/>}
 <label className="block">Local date and time<input className={input} type="datetime-local" value={c.when} onChange={e=>c.setWhen(e.target.value)}/></label>
 <div className="flex flex-wrap gap-2"><button className={button} onClick={()=>c.save(false)}>Schedule</button>
 <button className={button} onClick={()=>c.save(true)}>Log completed</button></div>
 </fieldset>
 <div className="min-w-0"><div className="flex flex-wrap items-center gap-2">
 <label>Calendar <input className="rounded-lg p-2" type="date" value={day} onChange={e=>setDay(e.target.value)}/></label>
 <button onClick={()=>setDay("")}>All dates</button>
 <button disabled={c.busy} onClick={c.refresh}>Refresh</button>
 <button disabled={c.busy||!!c.error} onClick={()=>download("pet-history.json",JSON.stringify({pet,events:c.rows},null,2),"application/json")}>Export history</button>
 <button disabled={c.busy||!!c.error} onClick={()=>download("expenses.csv",expenseCsv(c.rows),"text/csv")}>Expenses CSV</button></div>
 <div className="mt-3 max-h-80 space-y-2 overflow-auto">
 {!c.busy&&!c.error&&!c.rows.length&&<p>No care recorded yet. Start with a meal or a vet visit.</p>}
 {[...c.pending,...c.done].filter(r=>localMinute(new Date(r.completed_at||r.due_at)).startsWith(day)).map(r=>
 <article key={r.id} className="break-words rounded-2xl bg-white p-3">
 <strong>{r.completed_at?"✓ Done":Date.parse(r.due_at)<Date.now()?"Overdue":"Upcoming"} · {r.kind}</strong>
 <p>{r.title} {r.amount} {careUnits[r.kind]}</p>
 <p>{new Date(r.completed_at||r.due_at).toLocaleString()}</p>
 {!r.completed_at&&<div className="mt-2 flex flex-wrap gap-3"><button disabled={c.busy} className={button} onClick={()=>{if(window.confirm("Confirm completed now: "+r.title+"?"))void c.update(r)}}>Complete</button>
 <button disabled={c.busy} onClick={()=>c.update(r,30)}>Snooze 30 min</button>
 <details className="w-full"><summary className="cursor-pointer">Add to calendar</summary>
 <p className="text-sm">Download and import a reminder. Later edits won’t sync. Check alerts in your calendar.</p>
 {([0,1,3,7] as const).map(n=><button className="mr-3 underline" key={n} onClick={()=>download("pet-care.ics",calendarEntry(r,n),"text/calendar")}>{n?n+"d before":"At due time"}</button>)}</details></div>}
 </article>)}</div></div></div></section>
}
