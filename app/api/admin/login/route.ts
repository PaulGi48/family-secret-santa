import { NextRequest, NextResponse } from "next/server";
import { createAdminSession, ADMIN_COOKIE } from "@/lib/auth";
export async function POST(req:NextRequest){
  const {password}=await req.json();
  if(!process.env.ADMIN_PASSWORD || password!==process.env.ADMIN_PASSWORD)
    return NextResponse.json({error:"Incorrect administrator password."},{status:401});
  const response=NextResponse.json({ok:true});
  response.cookies.set(ADMIN_COOKIE,createAdminSession(),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:60*60*12});
  return response;
}
