import Link from "next/link";
import { notFound } from "next/navigation";
import { getExperience } from "@/lib/experiences";
import OrderRequestForm from "@/components/OrderRequestForm";

export const dynamic="force-dynamic";

export default async function ContractPage({params}:{params:{slug:string}}) {
  const experience=await getExperience(params.slug);
  if(!experience) notFound();
  return <div className="page-shell contract-page">
    <div className="contract-top"><Link href={"/experiencias/"+experience.slug}>← Voltar para a experiência</Link><span>SOCIAL ACTING / SOLICITAÇÃO</span></div>
    <div className="contract-grid">
      <div className="contract-copy"><div className="eyebrow">SUA PRÓXIMA HISTÓRIA</div><h1>Vamos<br/><em>entrar em cena?</em></h1><p>Preencha os dados para solicitar sua experiência. Nossa equipe confirma os detalhes e combina o pagamento com você.</p><div className="contract-promise"><span>✳</span><div><b>Sem cobrança surpresa</b><small>Você só paga depois da confirmação da equipe.</small></div></div><div className="contract-promise"><span>☎</span><div><b>Ligação combinada</b><small>Nenhum participante recebe ligação sem consentimento.</small></div></div></div>
      <OrderRequestForm experienceSlug={experience.slug} experienceTitle={experience.title} price={experience.price}/>
    </div>
  </div>;
}
