import Link from "next/link";
import { notFound } from "next/navigation";
import { experiences, getExperience } from "@/lib/experiences";

export function generateStaticParams() {
  return experiences.map((experience) => ({ slug: experience.slug }));
}

export default function ExperienceDetailPage({ params }: { params: { slug: string } }) {
  const experience = getExperience(params.slug);
  if (!experience) notFound();

  return (
    <div className="page-shell">
      <div className={"detail-hero detail-" + experience.color}>
        <div className="detail-back"><Link href="/experiencias">← Todas as experiências</Link><span>{experience.number} / 04</span></div>
        <div className="detail-main">
          <div><div className="eyebrow">{experience.eyebrow}</div><h1>{experience.title.split(" ")[0]}<br /><em>{experience.title.split(" ").slice(1).join(" ")}</em></h1><p>{experience.description}</p><div className="detail-price">{experience.price}<small> / preço de referência</small></div><Link className="button button-dark" href="/como-funciona#pre-lancamento">Acompanhar o lançamento <span>↗</span></Link><span className="detail-demo-note">Pré-lançamento: ainda não recebemos pedidos ou pagamentos pelo site.</span></div>
          <div className="detail-art"><div className="detail-symbol">{experience.symbol}</div><span className="detail-art-sticker">VOCÊ<br />NO<br />ELENCO ✳</span><span className="detail-art-caption">SOCIAL ACTING / EXPERIÊNCIA {experience.number}</span></div>
        </div>
        <div className="detail-facts"><span>◷ {experience.duration}</span><span>✳ {experience.channels.join(" + ")}</span><span>● Atores reais</span></div>
      </div>
      <section className="section detail-content">
        <div className="detail-columns"><div><div className="eyebrow">O QUE VEM JUNTO</div><h2>Uma experiência<br /><em>bem produzida.</em></h2><ul className="check-list">{experience.includes.map((item) => <li key={item}><span>✓</span>{item}</li>)}</ul></div><div className="detail-steps"><div className="eyebrow">COMO ACONTECE</div>{experience.steps.map((step, index) => <div className="detail-step" key={step}><span>0{index + 1}</span><p>{step}</p></div>)}</div></div>
        <div className="detail-note"><span>ⓘ</span><p>{experience.note}</p></div>
        <div className="detail-bottom-cta"><div><span className="eyebrow">PRONTO PARA ENTRAR EM CENA?</span><h2>Sua história<br />começa com um alô.</h2></div><Link className="button button-dark" href="/como-funciona#pre-lancamento">Ver situação do lançamento <span>↗</span></Link></div>
      </section>
    </div>
  );
}
