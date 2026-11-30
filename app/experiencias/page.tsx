import Link from "next/link";
import { experiences } from "@/lib/experiences";

export default function ExperiencesPage() {
  return (
    <div className="page-shell">
      <section className="page-hero catalog-hero">
        <div className="eyebrow">CATÁLOGO SOCIAL ACTING · PRÉ-LANÇAMENTO</div>
        <h1>Escolha o que<br /><em>vai acontecer.</em></h1>
        <p>Experiências prontas para você participar, presentear ou transformar em conteúdo. Todas interpretadas por pessoas reais do nosso elenco.</p>
        <div className="catalog-meta"><span>04 EXPERIÊNCIAS DEMONSTRATIVAS</span><span>✳</span><span>PREÇOS DE REFERÊNCIA · SEM CHECKOUT ATIVO</span></div>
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
      <section className="catalog-footnote"><span>✳</span><p>Este catálogo é demonstrativo. Os valores são referências de planejamento; pedidos, pagamentos e agendamentos ainda não estão disponíveis. Queremos validar as histórias e o formato antes de abrir as vendas.</p></section>
    </div>
  );
}
