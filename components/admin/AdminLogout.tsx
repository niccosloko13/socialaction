"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLogout(){
  const router=useRouter();
  const [loading,setLoading]=useState(false);
  async function logout(){
    setLoading(true);
    await fetch("/api/admin/logout",{method:"POST"});
    router.replace("/admin-login");router.refresh();
  }
  return <button className="admin-logout" onClick={logout} disabled={loading}>{loading?"Saindo...":"Sair"} ↗</button>;
}
