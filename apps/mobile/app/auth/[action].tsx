import {useEffect,useState} from "react";
import {useLocalSearchParams,useRouter} from "expo-router";
import {Text,View,Button} from "react-native";
import {getMobileSupabaseClient} from "@/lib/supabase";
import {AUTH_ROUTES} from "@petepet/shared";

export default function EmailReturn(){
 const {code,action}=useLocalSearchParams<{code?:string;action:string}>();
 const router=useRouter();
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
   // The in-app browser flow exchanges Google codes in AuthContext.
   if(action==="callback")return;
   const client=getMobileSupabaseClient();
   if(!client||typeof code!=="string"||!["confirm","recover"].includes(action)){
     setFailed(true);return;
   }
   let active=true;
   const start=setTimeout(()=>{
     void client.auth.exchangeCodeForSession(code).then(({error})=>{
       if(!active)return;
       if(error)setFailed(true);
       else router.replace(action==="recover"?AUTH_ROUTES.resetPassword:AUTH_ROUTES.petSetup);
     }).catch(()=>{if(active)setFailed(true)});
   },0);
   return ()=>{active=false;clearTimeout(start)};
 },[code,action,router]);
 return <View className="flex-1 justify-center bg-petepet-cream p-6">
   <Text>{failed?"This link could not be verified. Request another link and open it on the same device.":"Checking your sign-in…"}</Text>
   <Button title="Back to login" onPress={()=>router.replace(AUTH_ROUTES.login)}/>
 </View>
}
