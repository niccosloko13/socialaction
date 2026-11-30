"use client";

import { FormEvent,useCallback,useEffect,useState } from "react";
import PasswordManager from "@/components/admin/PasswordManager";

type Payload={stats:any;recent:any[];upcoming:any[]};
const money=(cents:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format((Number(cents)||0)/100);
const dateTime=(value:string|null)=>value?new Date(value).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):"Não definido";
const orderStatuses=["pending","paid","awaiting_consent","in_production","scheduled","in_progress","completed","reschedule_requested","cancelled","refunded"];
const paymentStatuses=["unpaid","pending","paid","failed","refunded"];
const statusLabel=(value:string)=>({pending:"Pendente",paid:"Pago",awaiting_consent:"Aguardando aceite",in_production:"Em produção",scheduled:"Agendado",in_progress:"Em execução",completed:"Concluído",reschedule_requested:"Reagendar",cancelled:"Cancelado",refunded:"Reembolsado",unpaid:"Não pago",failed:"Falhou"} as Record<string,string>)[value]??value;

async function request(url:string,method="GET",body?:any){
  const response=await fetch(url,{method,headers:body?{"Content-Type":"application/json"}:undefined,body:body?JSON.stringify(body):undefined});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"Falha na operação");
  return data;
}

function OrderEditor({order,onSaved}:{order:any;onSaved:()=>void}){
  const [status,setStatus]=useState(order.status);
  const [payment,setPayment]=useState(order.payment_status);
  const [consent,setConsent]=useState(Boolean(order.consent_at));
  const [notes,setNotes]=useState(order.internal_notes??"");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function save(){
    setBusy(true);setError("");
    try{await request("/api/admin/orders","PATCH",{id:order.id,status,payment_status:payment,consent_confirmed:consent&&!order.consent_at,internal_notes:notes,note:"Atualização manual no painel"});onSaved();}
    catch(err){setError(err instanceof Error?err.message:"Erro");}
    finally{setBusy(false);}
  }
  return <article className="admin-order-card">
    <div className="admin-order-main"><span className="admin-order-number">SA-{String(order.order_number).padStart(6,"0")}</span><strong>{order.experience_title??"Experiência"}</strong><span>{order.purchaser_name} · {order.recipient_name||"—"}</span><small>{dateTime(order.created_at)} · {money(order.total_cents)}</small></div>
    <div className="admin-order-controls"><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{orderStatuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label><label>Pagamento<select value={payment} onChange={e=>setPayment(e.target.value)}>{paymentStatuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label><label className="admin-inline-check"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> Consentimento confirmado</label><label className="admin-notes-field">Nota interna<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Observação para a equipe"/></label><button className="admin-small-button" disabled={busy} onClick={save}>{busy?"Salvando...":"Salvar pedido"}</button>{error&&<small className="form-error">{error}</small>}</div>
  </article>;
}

function ActorManager({actors,onSaved}:{actors:any[];onSaved:()=>void}){
  const [busy,setBusy]=useState(false);const [error,setError]=useState("");
  async function create(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    try{await request("/api/admin/actors","POST",{stage_name:form.get("stage_name"),full_name:form.get("full_name"),email:form.get("email"),phone:form.get("phone"),voice_profile:form.get("voice_profile"),styles:String(form.get("styles")??"").split(",").map(x=>x.trim()).filter(Boolean),base_fee_cents:Math.round(Number(form.get("fee")||0)*100),availability_notes:form.get("availability_notes")});formElement.reset();onSaved();}
    catch(err){setError(err instanceof Error?err.message:"Erro");}
    finally{setBusy(false);}
  }
  async function changeStatus(id:string,status:string){try{await request("/api/admin/actors","PATCH",{id,status});onSaved();}catch(err){setError(err instanceof Error?err.message:"Erro");}}
  return <div className="admin-two-col"><form className="admin-form-card" onSubmit={create}><div className="eyebrow">NOVO PROFISSIONAL</div><h3>Cadastrar elenco</h3><label>Nome artístico<input name="stage_name" required placeholder="Ex. Rafa"/></label><label>Nome completo<input name="full_name" placeholder="Uso interno"/></label><label>E-mail<input name="email" type="email"/></label><label>Telefone<input name="phone" type="tel"/></label><label>Estilo de voz<input name="voice_profile" placeholder="Grave, jovem, narrativo..."/></label><label>Estilos separados por vírgula<input name="styles" placeholder="Humor, suspense, drama"/></label><label>Cachê base (R$)<input name="fee" type="number" min="0" step="0.01" defaultValue="0"/></label><label>Disponibilidade<textarea name="availability_notes" rows={3}/></label>{error&&<p className="form-error">{error}</p>}<button className="admin-small-button" disabled={busy}>{busy?"Cadastrando...":"Adicionar ao elenco"}</button></form><div className="admin-list-card"><div className="eyebrow">ELENCO CADASTRADO</div><h3>{actors.length} profissionais</h3>{actors.length===0&&<p className="admin-empty">Ainda não há atores reais cadastrados. Adicione os primeiros profissionais da operação.</p>}{actors.map(actor=><div className="admin-actor-row" key={actor.id}><div><strong>{actor.stage_name}</strong><small>{actor.voice_profile||"Perfil de voz não informado"} · {actor.phone||"Sem telefone"}</small></div><select value={actor.status} onChange={e=>changeStatus(actor.id,e.target.value)}><option value="pending">Pendente</option><option value="active">Ativo</option><option value="inactive">Inativo</option></select></div>)}</div></div>;
}

function ExperienceManager({experiences,onSaved}:{experiences:any[];onSaved:()=>void}){
  const [prices,setPrices]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState<string|null>(null);const [error,setError]=useState("");
  useEffect(()=>{const next:Record<string,string>={};experiences.forEach(e=>next[e.id]=(Number(e.base_price_cents)/100).toFixed(2));setPrices(next);},[experiences]);
  async function save(item:any){setBusy(item.id);setError("");try{await request("/api/admin/experiences","PATCH",{id:item.id,base_price_cents:Math.round(Number(prices[item.id])*100),is_active:item.is_active});onSaved();}catch(err){setError(err instanceof Error?err.message:"Erro");}finally{setBusy(null);}}
  async function toggle(item:any){try{await request("/api/admin/experiences","PATCH",{id:item.id,base_price_cents:Number(item.base_price_cents),is_active:!item.is_active});onSaved();}catch(err){setError(err instanceof Error?err.message:"Erro");}}
  return <div className="admin-list-card"><div className="eyebrow">CATÁLOGO E PRECIFICAÇÃO</div><h3>Experiências e preços</h3><p className="admin-muted">O preço mínimo de uma ligação é R$ 19,90. As alterações são refletidas no site.</p>{experiences.map(item=><div className="admin-price-row" key={item.id}><div><strong>{item.title}</strong><small>{item.slug}</small></div><label>Preço R$<input type="number" min="19.90" step="0.01" value={prices[item.id]??""} onChange={e=>setPrices(prev=>({...prev,[item.id]:e.target.value}))}/></label><button className="admin-small-button" disabled={busy===item.id} onClick={()=>save(item)}>{busy===item.id?"...":"Salvar"}</button><button className={item.is_active?"admin-toggle active":"admin-toggle"} onClick={()=>toggle(item)}>{item.is_active?"Publicado":"Oculto"}</button></div>)}{error&&<p className="form-error">{error}</p>}</div>;
}

function CallManager({calls,actors,orders,onSaved}:{calls:any[];actors:any[];orders:any[];onSaved:()=>void}){
  const [busy,setBusy]=useState(false);const [error,setError]=useState("");
  async function schedule(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    const form=new FormData(event.currentTarget);
    const date=String(form.get("scheduledDate")??"");const time=String(form.get("scheduledTime")??"");
    try{await request("/api/admin/calls","POST",{order_id:form.get("order_id"),actor_id:form.get("actor_id"),scheduled_at:new Date(date+"T"+time).toISOString()});event.currentTarget.reset();onSaved();}
    catch(err){setError(err instanceof Error?err.message:"Erro");}
    finally{setBusy(false);}
  }
  async function update(call:any,status:string){try{await request("/api/admin/calls","PATCH",{id:call.id,status,outcome:call.outcome||""});onSaved();}catch(err){setError(err instanceof Error?err.message:"Erro");}}
  return <div className="admin-two-col"><form className="admin-form-card" onSubmit={schedule}><div className="eyebrow">NOVA LIGAÇÃO</div><h3>Agendar apresentação</h3><p className="admin-muted">Somente pedidos pagos e com consentimento confirmado aparecem aqui.</p><label>Pedido<select name="order_id" required defaultValue=""><option value="" disabled>Selecione um pedido</option>{orders.map(o=><option key={o.id} value={o.id}>SA-{String(o.order_number).padStart(6,"0")} · {o.recipient_name||o.purchaser_name}</option>)}</select></label><label>Ator responsável<select name="actor_id" required defaultValue=""><option value="" disabled>Selecione um ator</option>{actors.map(a=><option key={a.id} value={a.id}>{a.stage_name}</option>)}</select></label><label>Data<input name="scheduledDate" type="date" required/></label><label>Horário<input name="scheduledTime" type="time" required/></label>{error&&<p className="form-error">{error}</p>}<button className="admin-small-button" disabled={busy||!actors.length||!orders.length}>{busy?"Agendando...":"Confirmar agendamento"}</button></form><div className="admin-list-card"><div className="eyebrow">AGENDA</div><h3>{calls.length} ligações registradas</h3>{calls.length===0&&<p className="admin-empty">Nenhuma ligação agendada. Confirme um pagamento, registre o aceite e programe a primeira chamada.</p>}{calls.map(call=><div className="admin-call-row" key={call.id}><div><strong>SA-{String(call.order_number).padStart(6,"0")} · {call.experience_title}</strong><small>{dateTime(call.scheduled_at)} · {call.recipient_name||call.purchaser_name} · {call.stage_name||"Sem ator"}</small></div><select value={call.status} onChange={e=>update(call,e.target.value)}><option value="scheduled">Agendada</option><option value="confirmed">Confirmada</option><option value="in_progress">Em execução</option><option value="completed">Concluída</option><option value="not_answered">Não atendeu</option><option value="rescheduled">Reagendada</option><option value="cancelled">Cancelada</option><option value="failed">Falha</option></select></div>)}</div></div>;
}

export default function AdminConsole(){
  const [tab,setTab]=useState("overview");
  const [overview,setOverview]=useState<Payload|null>(null);
  const [orders,setOrders]=useState<any[]>([]);
  const [actors,setActors]=useState<any[]>([]);
  const [experiences,setExperiences]=useState<any[]>([]);
  const [calls,setCalls]=useState<any[]>([]);
  const [eligibleOrders,setEligibleOrders]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  const refresh=useCallback(async()=>{
    setError("");
    try{
      const [o,or,a,e,c]=await Promise.all([
        request("/api/admin/overview"),request("/api/admin/orders"),request("/api/admin/actors"),request("/api/admin/experiences"),request("/api/admin/calls")
      ]);
      setOverview(o);setOrders(or.orders);setActors(a.actors);setExperiences(e.experiences);setCalls(c.calls);setEligibleOrders(c.orders);
    }catch(err){setError(err instanceof Error?err.message:"Falha ao carregar painel");}
    finally{setLoading(false);}
  },[]);

  useEffect(()=>{refresh();const sync=()=>{const key=window.location.hash.replace("#","");if(["pedidos","agenda","elenco","experiencias","seguranca"].includes(key))setTab(key);};sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);},[refresh]);
  function changeTab(next:string){setTab(next);if(typeof window!=="undefined")window.history.replaceState(null,"",next==="overview"?"/admin":"/admin#"+next);}

  if(loading)return <div className="admin-content"><p className="admin-muted">Carregando central de operação...</p></div>;
  return <div className="admin-content">
    <div className="admin-welcome"><div><div className="eyebrow">SEGUNDA-FEIRA · OPERAÇÃO SOCIAL ACTING</div><h1>O palco é seu<span>✳</span></h1><p>Pedidos, elenco e ligações em um só lugar.</p></div><button className="admin-refresh" onClick={refresh}>↻ Atualizar dados</button></div>
    <div className="admin-tabs">{[["overview","Visão geral"],["pedidos","Pedidos"],["agenda","Ligações"],["elenco","Elenco"],["experiencias","Experiências"],["seguranca","Segurança"]].map(([key,label])=><button key={key} className={tab===key?"active":""} onClick={()=>changeTab(key)}>{label}</button>)}</div>
    {error&&<div className="admin-error">{error}</div>}
    {tab==="overview"&&<><div className="admin-stat-grid"><div><span>PEDIDOS RECEBIDOS</span><strong>{overview?.stats?.total_orders??0}</strong><small>Total histórico</small></div><div><span>EM ABERTO</span><strong>{overview?.stats?.open_orders??0}</strong><small>Precisam de atenção</small></div><div><span>LIGAÇÕES AGENDADAS</span><strong>{overview?.stats?.scheduled_orders??0}</strong><small>Pedidos com horário</small></div><div><span>RECEITA CONFIRMADA</span><strong>{money(overview?.stats?.revenue_cents??0)}</strong><small>Somente pagamentos marcados</small></div></div><div className="admin-two-col"><div className="admin-list-card"><div className="eyebrow">MOVIMENTAÇÃO RECENTE</div><h3>Últimos pedidos</h3>{(overview?.recent??[]).length===0?<p className="admin-empty">Ainda não há pedidos. As solicitações do site aparecerão aqui.</p>:(overview?.recent??[]).map(o=><div className="admin-activity-row" key={o.id}><div><strong>SA-{String(o.order_number).padStart(6,"0")} · {o.experience_title}</strong><small>{o.purchaser_name} · {dateTime(o.created_at)}</small></div><span>{statusLabel(o.status)}</span></div>)}</div><div className="admin-list-card"><div className="eyebrow">PRÓXIMAS CENAS</div><h3>Agenda de ligações</h3>{(overview?.upcoming??[]).length===0?<p className="admin-empty">Nenhuma ligação programada. Pedidos pagos e consentidos podem ser agendados na aba Ligações.</p>:(overview?.upcoming??[]).map(c=><div className="admin-activity-row" key={c.id}><div><strong>{c.experience_title} · {c.stage_name||"Sem ator"}</strong><small>{c.recipient_name||c.purchaser_name} · {dateTime(c.scheduled_at)}</small></div><span>{statusLabel(c.status)}</span></div>)}</div></div></>}
    {tab==="pedidos"&&<div className="admin-list-card"><div className="eyebrow">CRM / SOLICITAÇÕES DO SITE</div><h3>{orders.length} pedidos</h3><p className="admin-muted">Marque o pagamento como recebido e registre o aceite do participante antes de agendar uma ligação.</p>{orders.length===0?<p className="admin-empty">Nenhum pedido recebido até agora.</p>:orders.map(order=><OrderEditor key={order.id} order={order} onSaved={refresh}/>)}</div>}
    {tab==="agenda"&&<CallManager calls={calls} actors={actors.filter(a=>a.status==="active")} orders={eligibleOrders} onSaved={refresh}/>}
    {tab==="elenco"&&<ActorManager actors={actors} onSaved={refresh}/>}
    {tab==="experiencias"&&<ExperienceManager experiences={experiences} onSaved={refresh}/>}
    {tab==="seguranca"&&<PasswordManager/>}
    <div className="admin-footnote"><span>✳</span> As ligações são executadas manualmente pelo elenco nesta primeira versão. O painel organiza os pedidos e os horários, mas ainda não disca automaticamente.</div>
  </div>;
}
