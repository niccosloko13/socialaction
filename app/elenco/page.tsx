import Link from "next/link";

const styles = [
  { initials: "RA", name: "Rafa", type: "O investigativo", color: "cast-coral", tags: "Suspense · Narração · Mistério" },
  { initials: "LU", name: "Luna", type: "A espontânea", color: "cast-violet", tags: "Humor · Surpresa · Improviso" },
  { initials: "CA", name: "Caio", type: "O comunicador", color: "cast-yellow", tags: "Apresentação · Energia · Personagens" },
  { initials: "MA", name: "Maya", type: "A enigmática", color: "cast-ink", tags: "Mistério · Drama · Histórias" }
];

export default function CastPage() {
  return (
    <div className="page-shell">
      <section className="page-hero cast-hero"><div className="eyebrow">GENTE DE VERDADE. MUITOS PAPÉIS.</div><h1>Conheça quem<br /><em>entra em cena.</em></h1><p>Nosso elenco é formado por atores e atrizes com estilos diferentes. Cada experiência combina um personagem com o roteiro certo.</p></section>
      <section className="section cast-grid">
        {styles.map((actor, index) => <article className={"cast-card " + actor.color} key={actor.initials}><div className="cast-card-top"><span>ELENCO SA / 0{index + 1}</span><span>✳</span></div><div className="cast-portrait"><span>{actor.initials}</span><i>{index % 2 === 0 ? "✳" : "✦"}</i></div><div className="cast-info"><span className="card-category">ESTILO DE INTERPRETAÇÃO</span><h2>{actor.name}</h2><b>{actor.type}</b><p>{actor.tags}</p></div></article>)}
      </section>
      <section className="cast-note"><p><strong>Uma observação:</strong> estes são perfis demonstrativos para apresentar a proposta do elenco. Os profissionais e suas amostras reais serão publicados após seleção, autorização de imagem e confirmação de disponibilidade.</p><Link href="/experiencias" className="text-link">Escolher uma experiência ↗</Link></section>
    </div>
  );
}
