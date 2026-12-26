import {Alert,View,Text,TextInput,Button,ScrollView} from "react-native";
import {careUnits,schedules,weeklyActivity} from "@petepet/shared";
import {useCare} from "@petepet/shared/useCare";
import {getMobileSupabaseClient} from "@/lib/supabase";
import type {PetProfile} from "@petepet/types";

export function Care({pet}:{pet:PetProfile}){
 const c=useCare(getMobileSupabaseClient(),pet.id);
 const unit=careUnits[c.kind];
 return <View className="my-4 gap-3 rounded-3xl border-2 bg-petepet-mint p-4">
 <Text className="text-xl font-bold">{pet.name}’s day</Text>
 <Text>{c.busy?"Updating…":c.error||c.today+" done today · "+c.pending.length+" pending · ₹"+c.spent+" this month"}</Text>
 <ScrollView horizontal>{Object.keys(careUnits).map(k=><Button key={k} color={c.kind===k?"#287A5B":"#444444"} title={k} onPress={()=>{c.setKind(k);c.setValue("")}}/>)}</ScrollView>
 <TextInput editable={!c.busy} className="rounded-xl bg-white p-3" placeholder={c.kind+" details"} maxLength={240} value={c.title} onChangeText={c.setTitle}/>
 {!!unit&&<TextInput className="rounded-xl bg-white p-3" keyboardType="decimal-pad" placeholder={"Amount in "+unit} value={c.value} onChangeText={c.setValue}/>}
 <Text>Local time (YYYY-MM-DDTHH:mm)</Text>
 <TextInput className="rounded-xl bg-white p-3" value={c.when} onChangeText={c.setWhen}/>
 <Text>Repeat schedule</Text>
 <ScrollView horizontal>{schedules.map(s=><Button key={s} disabled={c.busy} color={s===c.schedule?"#287A5B":"#444444"} title={s} onPress={()=>c.setSchedule(s)}/>)}</ScrollView>
 <Button disabled={c.busy} title={"Schedule · "+c.schedule} onPress={()=>c.save(false)}/>
 {c.schedule==="Once"&&<Button disabled={c.busy} title="Log completed" onPress={()=>c.save(true)}/>}
 <Button disabled={c.busy} title="Refresh" onPress={c.refresh}/>
 {c.done.some(r=>r.kind==="Activity")&&<Text>Activity in minutes, last 7 days (— means unrecorded){"\n"}{weeklyActivity(c.done).map(d=>d.day.slice(5)+"  "+(d.minutes??"—")).join("\n")}</Text>}
 {[...c.pending,...c.done].map(r=><View className="rounded-xl bg-white p-3" key={r.id}>
 <Text>{r.completed_at?"Done":Date.parse(r.due_at)<Date.now()?"Overdue":"Upcoming"} · {r.kind} · {r.title} {r.amount} {careUnits[r.kind]}</Text>
 <Text>{new Date(r.completed_at||r.due_at).toLocaleString()}</Text>
 {!r.completed_at&&<><Button disabled={c.busy} title="Complete" onPress={()=>Alert.alert("Confirm completed now?",r.title,[{text:"Cancel"},{text:"Confirm",onPress:()=>void c.update(r)}])}/>
 <Button disabled={c.busy} title="Snooze 30 min" onPress={()=>c.update(r,30)}/>
 <Button disabled={c.busy} title="Use time entered above" onPress={()=>Alert.alert("Reschedule "+r.title+"?",c.when,[{text:"Cancel"},{text:"Reschedule",onPress:()=>void c.update(r,c.when)}])}/></>}
 </View>)}</View>
}
