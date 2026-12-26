import {useState} from "react";
import Image from "next/image";
import {AI_SAFETY_NOTICE} from "@petepet/shared";
import {getSupabaseBrowserClient} from "@/lib/supabase/client";

export function Mira({species}:{species:string}){
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 return <details className="mx-auto mt-5 max-w-6xl rounded-3xl border-2 border-black bg-petepet-lavender p-4">
 <summary className="cursor-pointer font-bold"><Image className="inline rounded-full" alt="" src="/images/mira-husky.webp" width={48} height={48}/> Ask MIRA about daily care</summary>
 <p className="my-3 text-sm">{AI_SAFETY_NOTICE} In an emergency, contact an emergency veterinarian immediately.</p>
 <form className="space-y-3" onSubmit={async e=>{
   e.preventDefault();
   const fields=new FormData(e.currentTarget);
   setBusy(true);setMessage("");
   try{
     const session=await getSupabaseBrowserClient()?.auth.getSession();
     const token=session?.data.session?.access_token;
     const api=process.env.NEXT_PUBLIC_API_URL;
     if(!token||!api)throw Error();
     const response=await fetch(api+"/api/mira",{method:"POST",redirect:"error",signal:AbortSignal.timeout(20000),
       headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
       body:JSON.stringify({species,question:fields.get("question"),consent:fields.has("consent")})});
     const data=await response.json();
     setMessage(response.ok?data.answer:typeof data.error==="string"?data.error:"MIRA is unavailable.");
   }catch{setMessage("MIRA is unavailable. Please try again later.")}
   finally{setBusy(false)}
 }}>
 <textarea className="w-full rounded-xl p-3" name="question" aria-label="Question" maxLength={1200} required placeholder="What would you like to know?"/>
 <label className="block"><input type="checkbox" required name="consent"/> Share my question and pet species with Google Gemini. Leave out private details.</label>
 <button disabled={busy} className="rounded-full bg-black px-5 py-2 text-white">{busy?"Asking…":"Ask MIRA"}</button>
 <p aria-live="polite" className="whitespace-pre-wrap break-words">{message}</p></form></details>
}
