import { NextRequest,NextResponse } from "next/server";
import { ADMIN_COOKIE,hashAdminPassword,isAdminAuthenticated,verifyAdminPassword } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function POST(request:NextRequest){
  if(!(await isAdminAuthenticated()))return NextResponse.json({error:"Não autorizado"},{status:401});
  const body=await request.json();
  const currentPassword=String(body.currentPassword??"");
  const newPassword=String(body.newPassword??"");
  if(newPassword.length<12)return NextResponse.json({error:"A nova senha precisa ter pelo menos 12 caracteres."},{status:400});
  const username=process.env.ADMIN_USERNAME??"admin";
  const stored=await db.query("SELECT password_hash FROM admin_credentials WHERE username=$1 LIMIT 1",[username]);
  const existingHash=stored.rows[0]?.password_hash??process.env.ADMIN_PASSWORD_HASH;
  if(!verifyAdminPassword(currentPassword,existingHash))return NextResponse.json({error:"A senha atual não confere."},{status:401});
  const nextHash=hashAdminPassword(newPassword);
  await db.query("INSERT INTO admin_credentials (username,password_hash) VALUES ($1,$2) ON CONFLICT (username) DO UPDATE SET password_hash=EXCLUDED.password_hash,updated_at=now()",[username,nextHash]);
  await db.query("DELETE FROM admin_sessions");
  const response=NextResponse.json({ok:true,message:"Senha alterada. Entre novamente com a nova senha."});
  response.cookies.set(ADMIN_COOKIE,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:0});
  return response;
}
