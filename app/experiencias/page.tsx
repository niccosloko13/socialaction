import Link from "next/link";
import { getExperiences } from "@/lib/experiences";

export const dynamic = "force-dynamic";

export default async function ExperiencesPage() {
  const experiences = await getExperiences();
  return (
    <div className="page-shell">
      <section className="page-hero catalog-hero">
        <div className="eyebrow">CATÁLOGO SOCIAL ACTING · PREÇOS A PARTIR DE R$ 19,90</div>
        <h1>Escolha o que<br /><em>vai acontecer.</em></h1>
        <p>Experiências prontas para você participar, presentear ou transformar em conteúdo. Todas interpretadas por pessoas reais do nosso elenco.</p>
        <div className="catalog-meta"><span>EXPERIÊNCIAS COM PREÇO NO BANCO DE DADOS</span><span>✳</span><span>SOLICITAÇÕES ABERTAS · PAGAMENTO CONFIRMADO PELA EQUIPE</span></div>
      </section>
      <section className="section catalog-list">
        {experiences.map((experience) => (
          <Link href={"/experiencias/" + experience.slug} className={"catalog-row catalog-" + experience.color} key={experience.slug}>
            <div className="catalog-number">{experience.number}</div>
            <div className="catalog-symbol">{experience.symbol}</div>
            <div className="catalog-description"><span className="card-category">{experience.eyebrow}</span><h2>{experience.title}</h2><p>{experience.short}</p><span className="catalog-channels">{experience.channels.join("  ·  ")}</span></div>
            <div className="catalog-price"><strong>{experience.price}</strong><span>Ver experiência ↗</span></div>
          </Link>
        ))}
      </section>
      <section className="catalog-footnote"><span>✳</span><p>Os pedidos são registrados no sistema e aparecem no painel administrativo. O pagamento e o horário são confirmados pela equipe antes de qualquer ligação.</p></section>
    </div>
  );
}
