"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function OrderRequestForm({ experienceSlug, experienceTitle, price }: { experienceSlug: string; experienceTitle: string; price: string }) {
  const router=useRouter();
  const [orderType,setOrderType]=useState<"personal"|"gift">("personal");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState<{reference:string;message:string}|null>(null);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    const date=String(form.get("preferredDate")??"");
    const time=String(form.get("preferredTime")??"");
    const preferredAt=date&&time?new Date(date+"T"+time).toISOString():null;
    try {
      const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        experienceSlug,orderType,purchaserName:form.get("purchaserName"),purchaserEmail:form.get("purchaserEmail"),
        purchaserPhone:form.get("purchaserPhone"),recipientName:form.get("recipientName"),recipientPhone:form.get("recipientPhone"),
        notes:form.get("notes"),preferredAt,acceptedTerms:form.get("acceptedTerms")==="on",website:form.get("website")
      })});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Não foi possível enviar a solicitação.");
      setSuccess({reference:data.reference,message:data.message});
      formElement.reset();
    } catch(err) { setError(err instanceof Error?err.message:"Erro inesperado"); }
    finally { setLoading(false); }
  }

  if(success) return <div className="order-success"><span className="success-icon">✓</span><span className="eyebrow">PEDIDO RECEBIDO</span><h2>Entramos em<br/><em>contato em breve.</em></h2><div className="order-reference">{success.reference}</div><p>{success.message}</p><button className="button button-dark" onClick={()=>router.push("/")}>Voltar para o início ↗</button></div>;

  return <form className="order-form" onSubmit={submit}>
    <div className="order-type-switch"><button type="button" className={orderType==="personal"?"selected":""} onClick={()=>setOrderType("personal")}>É para mim</button><button type="button" className={orderType==="gift"?"selected":""} onClick={()=>setOrderType("gift")}>É um presente</button></div>
    <div className="order-form-heading"><span className="eyebrow">SUA EXPERIÊNCIA</span><h2>{experienceTitle}</h2><strong>{price}</strong><small>Preço de referência. O pagamento será combinado após confirmação da equipe.</small></div>
    <div className="order-form-grid">
      <label>Seu nome<input name="purchaserName" required maxLength={120} placeholder="Como podemos chamar você?"/></label>
      <label>Seu telefone<input name="purchaserPhone" required type="tel" maxLength={30} placeholder="(11) 99999-9999"/></label>
      <label className="wide">E-mail <span>(opcional)</span><input name="purchaserEmail" type="email" maxLength={180} placeholder="voce@email.com"/></label>
      {orderType==="gift"&&<><label>Nome de quem vai receber<input name="recipientName" required maxLength={120} placeholder="Nome do presenteado"/></label><label>Telefone do presenteado<input name="recipientPhone" required type="tel" maxLength={30} placeholder="(11) 99999-9999"/></label></>}
      <label>Data preferida <span>(opcional)</span><input name="preferredDate" type="date"/></label>
      <label>Horário preferido <span>(opcional)</span><input name="preferredTime" type="time"/></label>
      <label className="wide">Detalhes para a produção <span>(opcional)</span><textarea name="notes" rows={4} maxLength={1500} placeholder="Conte o clima da cena, o estilo do personagem e os limites que devemos respeitar..."/></label>
      <label className="honeypot" aria-hidden="true">Não preencher<input name="website" tabIndex={-1} autoComplete="off"/></label>
    </div>
    <label className="order-consent"><input type="checkbox" name="acceptedTerms" required/><span>{orderType==="gift"?"Entendi que o presenteado receberá um convite e só será ligado se aceitar participar.":"Entendi que é uma experiência ficcional, agendada e interpretada por um profissional do elenco."}</span></label>
    {error&&<p className="form-error">{error}</p>}
    <button className="button button-dark order-submit" disabled={loading}>{loading?"Enviando...":"Enviar solicitação"} <span>↗</span></button>
    <p className="order-disclaimer">Esta solicitação não é uma cobrança nem confirma uma ligação. A equipe confirma disponibilidade e pagamento antes da execução.</p>
  </form>;
}
