import { NextRequest, NextResponse } from "next/server";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { supabase } from "@/lib/supabase";

function verifyPin(pin:string,stored:string){
 const [salt,hash]=stored.split(":");
 if(!salt||!hash)return false;
 const actual=scryptSync(pin,salt,64);
 try{return timingSafeEqual(actual,Buffer.from(hash,"hex"));}catch{return false;}
}
async function reveal(id:string){
 const {data,error}=await supabase.from("assignments").select("recipient:participants!assignments_recipient_id_fkey(name)").eq("giver_id",id).maybeSingle();
 if(error||!data||!data.recipient) return null;
 const recipient=data.recipient as unknown as {name:string};
 return recipient.name;
}
export async function POST(req:NextRequest){
 const body=await req.json();
 let participantId:string|null=null;
 if(typeof body.token==="string" && body.token.length>=20){
  const {data}=await supabase.from("participants").select("id").eq("access_token",body.token).maybeSingle();
  participantId=data?.id||null;
 }else if(typeof body.name==="string"&&typeof body.pin==="string"){
  const {data}=await supabase.from("participants").select("id,name,pin_hash").ilike("name",body.name.trim());
  const match=(data||[]).find(p=>verifyPin(body.pin,p.pin_hash));
  participantId=match?.id||null;
 }
 if(!participantId) return NextResponse.json({error:"We couldn't verify those details. Check your link, name or PIN with the organiser."},{status:401});
 const recipient=await reveal(participantId);
 if(!recipient) return NextResponse.json({error:"The organiser has not generated the draw yet. Please check back soon."},{status:404});
 return NextResponse.json({recipient});
}
