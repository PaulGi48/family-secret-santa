import { NextRequest, NextResponse } from "next/server";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { isAdmin } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

function hashPin(pin:string){
 const salt=randomBytes(16).toString("hex");
 return `${salt}:${scryptSync(pin,salt,64).toString("hex")}`;
}
export async function GET(){
 if(!await isAdmin()) return NextResponse.json({error:"Unauthorised"},{status:401});
 const [{data:participants,error},{count}] = await Promise.all([
  supabase.from("participants").select("id,name,family_group,access_token").order("created_at"),
  supabase.from("assignments").select("*",{count:"exact",head:true})
 ]);
 if(error) return NextResponse.json({error:error.message},{status:500});
 const {count:participantCount}=await supabase.from("participants").select("*",{count:"exact",head:true});
 return NextResponse.json({participants:participants||[],drawn:(count||0)>0 && (count||0)===participantCount});
}
export async function POST(req:NextRequest){
 if(!await isAdmin()) return NextResponse.json({error:"Unauthorised"},{status:401});
 const {name,pin,family_group}=await req.json();
 if(typeof name!=="string"||name.trim().length<2||typeof pin!=="string"||pin.length<4||pin.length>12)
  return NextResponse.json({error:"Enter a name and a PIN between 4 and 12 characters."},{status:400});
 const row={id:randomUUID(),name:name.trim(),family_group:typeof family_group==="string"&&family_group.trim()?family_group.trim():null,pin_hash:hashPin(pin),access_token:randomBytes(24).toString("hex")};
 const {error}=await supabase.from("participants").insert(row);
 if(error) return NextResponse.json({error:error.message},{status:500});
 // Adding or changing the roster invalidates the old draw.
 await supabase.from("assignments").delete().neq("giver_id","00000000-0000-0000-0000-000000000000");
 return NextResponse.json({ok:true});
}
export async function DELETE(req:NextRequest){
 if(!await isAdmin()) return NextResponse.json({error:"Unauthorised"},{status:401});
 const {id}=await req.json();
 if(typeof id!=="string") return NextResponse.json({error:"Missing participant id."},{status:400});
 const {error}=await supabase.from("participants").delete().eq("id",id);
 if(error) return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({ok:true});
}
