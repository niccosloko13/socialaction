"use client";

import { FormEvent,useState } from "react";
import { useRouter } from "next/navigation";

export default function PasswordManager(){
  const router=useRouter();
  const [currentPassword,setCurrentPassword]=useState("");
  const [newPassword,setNewPassword]=useState("");
  const [confirmPassword,setConfirmPassword]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");
    if(newPassword!==confirmPassword){setError("A confirmação da nova senha está diferente.");return;}
    if(newPassword.length<12){setError("Use pelo menos 12 caracteres.");return;}
    setBusy(true);
    try{
      const response=await fetch("/api/admin/password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({currentPassword,newPassword})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Não foi possível alterar a senha.");
      router.replace("/admin-login");router.refresh();
    }catch(err){setError(err instanceof Error?err.message:"Erro inesperado");}
    finally{setBusy(false);}
  }

  return <div className="admin-two-col"><form className="admin-form-card password-manager" onSubmit={submit}><div className="eyebrow">SEGURANÇA DA CONTA</div><h3>Alterar senha administrativa</h3><p className="admin-muted">A senha nova será armazenada como hash no PostgreSQL. Todas as sessões atuais serão encerradas e você precisará entrar novamente.</p><label>Senha atual<input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} required autoComplete="current-password"/></label><label>Nova senha<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required minLength={12} autoComplete="new-password"/></label><label>Confirmar nova senha<input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required minLength={12} autoComplete="new-password"/></label>{error&&<p className="form-error">{error}</p>}<button className="admin-small-button" disabled={busy}>{busy?"Alterando...":"Salvar nova senha"}</button></form><div className="admin-list-card"><div className="eyebrow">BOAS PRÁTICAS</div><h3>Proteja o acesso</h3><ul className="admin-security-list"><li>Use uma senha exclusiva com 12 ou mais caracteres</li><li>Não compartilhe o login administrativo com atores</li><li>Saia do painel em dispositivos compartilhados</li><li>As sessões expiram automaticamente após 8 horas</li></ul></div></div>;
}
