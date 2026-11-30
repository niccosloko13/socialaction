import Link from "next/link";

export default function NotFound() {
  return <div className="not-found"><span>404 / FORA DE CENA</span><h1>Essa página<br /><em>não entrou no roteiro.</em></h1><p>Mas ainda tem muita história esperando por você.</p><Link className="button button-dark" href="/experiencias">Ver experiências ↗</Link></div>;
}
