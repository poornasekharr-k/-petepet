import {useState} from "react";
import {createPortal} from "react-dom";
import {QRCodeSVG} from "qrcode.react";
import type {PetProfile} from "@petepet/types";

export function Identity({pet,photo}:{pet:PetProfile;photo?:string}){
 const [open,setOpen]=useState(false);
 const [lost,setLost]=useState(false);
 const [phone,setPhone]=useState("");
 const [details,setDetails]=useState("");
 const [medical,setMedical]=useState(false);
 const vaccines=pet.vaccinationHistory.flatMap(v=>v && typeof v==="object" && "name" in v && typeof v.name==="string"?[v.name]:[]);
 const breed=pet.customBreed||pet.breed;
 const qr=[pet.name,pet.species,phone.trim()].filter(Boolean).join(" · ");
 return <>
 <button className="my-2 rounded-full border-2 border-black px-3 py-2 text-sm font-bold" onClick={()=>setOpen(true)}>ID card & lost pet poster</button>
 {open && createPortal(<dialog open aria-label="Print pet ID" className="pet-print fixed inset-0 z-50 m-auto max-h-[95dvh] w-[95vw] max-w-lg overflow-y-auto rounded-3xl border-2 border-black bg-white p-5">
 <div className="mb-4 grid gap-3 print:hidden">
 <button className="justify-self-end font-bold" onClick={()=>setOpen(false)}>Close ×</button>
 <label><input type="checkbox" checked={lost} onChange={e=>setLost(e.target.checked)}/> Make a missing pet poster</label>
 <label>Optional contact number<input type="tel" maxLength={30} className="block w-full rounded-xl border p-2" value={phone} onChange={e=>setPhone(e.target.value)}/></label>
 <label>{lost?"Last seen and identifying marks":"Identification and emergency instructions"}<textarea className="block w-full rounded-xl border p-2" maxLength={300} value={details} onChange={e=>setDetails(e.target.value)}/></label>
 {!lost&&<label><input type="checkbox" checked={medical} onChange={e=>setMedical(e.target.checked)}/> Include recorded allergies, conditions and vaccination names</label>}
 <p className="text-sm">The QR contains the name, species and any number above. Anyone with a copy can read it. No public link is created.</p>
 <button className="rounded-full bg-petepet-primary p-3 font-bold text-white" onClick={()=>window.print()}>Print or save as PDF</button>
 </div>
 <article className="break-words rounded-3xl border-2 border-black bg-petepet-cream p-5 text-center">
 <p className="font-bold uppercase tracking-widest">{lost?"Missing pet":"PetePet · Pet ID"}</p>
 <h2 className="font-fredoka-bold text-4xl">{pet.name}</h2>
 {photo&&<img className="mx-auto my-3 max-h-64 rounded-2xl object-contain" src={photo} alt={pet.name}/>}
 <p>{pet.species} · {breed} · {pet.sex}</p>
 {!lost&&<p>{pet.birthDate?"Born "+pet.birthDate:pet.approximateAge}</p>}
 <p className="whitespace-pre-wrap">{details}</p>
 {medical&&!lost&&<div className="my-3 text-left">
 <p>Allergies — {pet.allergies.join(", ")||"Unrecorded"}</p>
 <p>Conditions — {pet.existingConditions.join(", ")||"Unrecorded"}</p>
 <p>Owner-entered vaccines — {vaccines.join(", ")||"Unrecorded"}</p>
 </div>}
 <QRCodeSVG className="mx-auto my-3" value={qr} size={144} marginSize={4}/>
 <p className="text-xl font-bold">{phone}</p>
 {!lost&&<small>For identification only. No official travel or medical status.</small>}
 </article>
 </dialog>,document.body)}
 </>
}
