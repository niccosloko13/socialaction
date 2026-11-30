"use client";

import { FormEvent,useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginForm(){
  const router=useRouter();
  const [username,setUsername]=useState("admin");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setLoading(true);setError("");
    try{
      const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Não foi possível entrar");
      router.replace("/admin");router.refresh();
    }catch(err){setError(err instanceof Error?err.message:"Falha no login");}
    finally{setLoading(false);}
  }

  return <main className="admin-login-page"><div className="admin-login-card"><a className="brand" href="/"><span className="brand-mark">sa<span>✳</span></span><span className="brand-name">social acting<span>.</span></span></a><div className="eyebrow">ACESSO RESTRITO</div><h1>Nos bastidores<br/><em>da experiência.</em></h1><p>Entre no painel de operação do Social Acting.</p><form onSubmit={submit}><label>Usuário<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required/></label><label>Senha<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/></label>{error&&<p className="form-error">{error}</p>}<button className="button button-dark" disabled={loading}>{loading?"Verificando...":"Entrar no painel"} <span>↗</span></button></form><small>Área administrativa. Acesso monitorado.</small></div></main>;
}
