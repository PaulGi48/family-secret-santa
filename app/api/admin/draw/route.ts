import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { generateAssignments, type Person } from "@/lib/matching";

export async function POST(){
 if(!await isAdmin()) return NextResponse.json({error:"Unauthorised"},{status:401});
 const {data:people,error}=await supabase.from("participants").select("id,name,family_group");
 if(error) return NextResponse.json({error:error.message},{status:500});
 try{
  const assignments=generateAssignments((people||[]) as Person[]);
  const {error:saveError}=await supabase.rpc("replace_secret_santa_assignments",{p_assignments:assignments});
  if(saveError){
   // Older databases may still have the unrestricted DELETE in the RPC. Keep
   // the draw usable while the schema is being refreshed, using an explicit
   // predicate that also satisfies Supabase's safe-update protection.
   if(!saveError.message.includes("DELETE requires a WHERE clause")) throw new Error(saveError.message);
   const {error:clearError}=await supabase.from("assignments").delete().not("giver_id","is",null);
   if(clearError) throw new Error(clearError.message);
   const {error:insertError}=await supabase.from("assignments").insert(assignments);
   if(insertError) throw new Error(insertError.message);
  }
  return NextResponse.json({ok:true,count:assignments.length});
 }catch(e){
  return NextResponse.json({error:e instanceof Error?e.message:"Unable to generate a complete draw."},{status:422});
 }
}
