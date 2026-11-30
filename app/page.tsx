import Link from "next/link";
import { getExperiences } from "@/lib/experiences";

function Sparkle({ className = "" }: { className?: string }) {
  return <span className={"sparkle " + className} aria-hidden="true">✳</span>;
}

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const experiences = await getExperiences();
  return (
    <>
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> EXPERIÊNCIAS SOCIAIS COM ATORES REAIS</div>
            <h1>Alô. Sua<br /><em>imaginação</em><br />chamou.</h1>
            <p className="hero-description">Uma ligação pode virar uma missão. Uma mensagem pode começar uma história. Você escolhe a experiência. Nosso elenco entra em cena.</p>
            <div className="hero-actions">
              <Link className="button button-dark" href="/experiencias">Encontrar minha experiência <span>↗</span></Link>
              <Link className="text-link" href="/como-funciona">Entenda em 1 minuto <span>→</span></Link>
            </div>
            <div className="starting-price"><span>✳</span> LIGAÇÕES A PARTIR DE <strong>R$ 19,90</strong></div>
            <div className="hero-proof"><div className="proof-avatars"><span>J</span><span>M</span><span>L</span></div><span>Personagens interpretados por<br /><strong>pessoas de verdade.</strong></span></div>
          </div>
          <div className="hero-art" aria-label="Ilustração de uma ligação de personagem">
            <div className="art-sticker sticker-top">NÃO É SPAM.<br />É UMA CENA. <Sparkle /></div>
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="phone-card">
              <div className="phone-top"><span>CHAMADA DE PERSONAGEM</span><span className="live-dot" /></div>
              <div className="caller-avatar"><span>R</span><Sparkle /></div>
              <div className="caller-name">Rafa, o detetive</div>
              <div className="caller-status">está entrando em cena…</div>
              <div className="call-wave"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
              <div className="call-buttons"><span className="call-muted">⌁</span><span className="call-end">☎</span><span className="call-speaker">◖</span></div>
              <div className="phone-caption">DEMONSTRAÇÃO FICTÍCIA</div>
            </div>
            <div className="chat-float chat-one"><span className="chat-avatar">L</span><div><small>Lívia · personagem</small><strong>Você está pronto para a missão?</strong></div><Sparkle /></div>
            <div className="chat-float chat-two"><span className="mini-star">✦</span><div><small>Social Acting</small><strong>Experiência confirmada!</strong></div></div>
            <div className="art-sticker sticker-bottom">VOCÊ ESCOLHE.<br />A GENTE INTERPRETA.</div>
            <span className="hero-scribble">↘</span>
          </div>
        </div>
        <div className="hero-bottom"><span>DESLIZE PARA DESCOBRIR</span><span className="hero-bottom-line" /><span>01 / 04</span></div>
      </section>

      <section className="ticker" aria-label="Canais disponíveis"><div className="ticker-track"><span>LIGAÇÕES COM PERSONAGENS</span><b>✳</b><span>HISTÓRIAS NO WHATSAPP</span><b>✳</b><span>EXPERIÊNCIAS PARA PRESENTEAR</span><b>✳</b><span>ATORES REAIS</span><b>✳</b><span>LIGAÇÕES COM PERSONAGENS</span></div></section>

      <section className="section section-experiences">
        <div className="section-heading">
          <div><div className="eyebrow">ESCOLHA SEU PRÓXIMO CAPÍTULO</div><h2>O que você<br /><em>quer viver?</em></h2></div>
          <p>Não precisa inventar tudo do zero. Escolha uma experiência pronta, personalize os detalhes e deixe o resto com a gente.</p>
        </div>
        <div className="price-note"><span>✳</span> Pedidos registrados no sistema · pagamento confirmado pela equipe · ligações agendadas</div>
        <div className="experience-grid">
          {experiences.map((experience) => (
            <Link href={"/experiencias/" + experience.slug} className={"experience-card card-" + experience.color} key={experience.slug}>
              <div className="card-topline"><span>{experience.number} / EXPERIÊNCIA</span><span className="card-arrow">↗</span></div>
              <div className="card-illustration"><span className="card-symbol">{experience.symbol}</span><Sparkle /></div>
              <div className="card-content"><span className="card-category">{experience.category}</span><h3>{experience.title}</h3><p>{experience.short}</p><div className="card-bottom"><strong>{experience.price}</strong><span>Conhecer experiência →</span></div></div>
            </Link>
          ))}
        </div>
        <div className="center-action"><Link className="button button-outline" href="/experiencias">Ver todas as experiências <span>↗</span></Link></div>
      </section>

      <section className="manifesto-section">
        <div className="manifesto-left"><span className="manifesto-label">NÃO É SÓ UMA LIGAÇÃO.</span><h2>É alguém<br />entrando em<br /><em>cena por você.</em></h2><p>Do outro lado tem uma pessoa de verdade, um roteiro bem pensado e espaço para você participar.</p><Link href="/como-funciona" className="button button-light">Como funciona <span>↗</span></Link></div>
        <div className="manifesto-art"><div className="big-asterisk">✳</div><div className="manifesto-note note-a">ATOR REAL<br /><strong>✓</strong></div><div className="manifesto-note note-b">HISTÓRIA<br /><strong>✓</strong></div><div className="manifesto-note note-c">VOCÊ NO COMANDO<br /><strong>✓</strong></div><div className="manifesto-circle">PLAY<br /><span>→</span></div></div>
      </section>

      <section className="section how-section">
        <div className="eyebrow">SEM COMPLICAÇÃO. SEM ENSAIO.</div><div className="section-heading compact"><h2>É fácil entrar<br />nessa <em>história.</em></h2><p>Você escolhe a experiência. A gente cuida da produção e combina tudo com você.</p></div>
        <div className="steps-grid"><div className="step"><span className="step-number">01</span><span className="step-icon">☻</span><h3>Escolha</h3><p>Encontre a experiência que combina com a sua ideia.</p></div><div className="step"><span className="step-number">02</span><span className="step-icon">✎</span><h3>Personalize</h3><p>Conte os detalhes, escolha o personagem e o horário.</p></div><div className="step"><span className="step-number">03</span><span className="step-icon">☎</span><h3>Entre em cena</h3><p>Nosso elenco realiza a experiência no canal combinado.</p></div><div className="step"><span className="step-number">04</span><span className="step-icon">✳</span><h3>Viva a história</h3><p>Participe, faça escolhas e descubra o desfecho.</p></div></div>
        <div className="center-action"><Link className="button button-dark" href="/como-funciona">Ver todos os detalhes <span>↗</span></Link></div>
      </section>

      <section className="gift-section" id="presentear"><div className="gift-copy"><div className="eyebrow">UMA IDEIA DE PRESENTE NADA ÓBVIA</div><h2>Presenteie<br />com uma<br /><em>história.</em></h2><p>Escolha uma experiência para alguém especial. A pessoa recebe um convite, aceita participar e escolhe quando quer viver a surpresa.</p><Link href="/experiencias/presente-em-cena" className="button button-dark">Quero presentear <span>↗</span></Link></div><div className="gift-art"><div className="gift-box"><div className="gift-ribbon" /><span>SA</span><Sparkle /></div><div className="gift-sticker">ABRA<br />QUANDO<br />QUISER ✳</div><div className="gift-caption">UM PRESENTE<br />FORA DO COMUM.</div></div></section>

      <section className="final-cta"><Sparkle /><div className="eyebrow">SUA PRÓXIMA HISTÓRIA COMEÇA AQUI</div><h2>Vai ser só<br />mais uma ligação?</h2><p>Ou pode ser a melhor história do seu dia.</p><Link href="/experiencias" className="button button-light">Escolher experiência <span>↗</span></Link></section>
    </>
  );
}
