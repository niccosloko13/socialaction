import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminLogout from "@/components/admin/AdminLogout";

export const dynamic="force-dynamic";

export default async function AdminLayout({children}:{children:React.ReactNode}){
  if(!(await isAdminAuthenticated())) redirect("/admin-login");
  return <div className="admin-app"><aside className="admin-sidebar"><Link href="/admin" className="brand"><span className="brand-mark">sa<span>✳</span></span><span className="brand-name">social acting<span>.</span></span></Link><div className="admin-side-label">CENTRAL DE OPERAÇÃO</div><div className="admin-side-status"><span/> SISTEMA OPERACIONAL</div><nav className="admin-nav"><Link href="/admin">◫ <span>Visão geral</span></Link><a href="/admin#pedidos">▤ <span>Pedidos</span></a><a href="/admin#agenda">◷ <span>Agenda de ligações</span></a><a href="/admin#elenco">♙ <span>Elenco</span></a><a href="/admin#experiencias">✳ <span>Experiências</span></a><a href="/admin#seguranca">⚿ <span>Segurança</span></a></nav><div className="admin-sidebar-bottom"><span>OPERAÇÃO SEMIAUTOMATIZADA</span><AdminLogout/></div></aside><div className="admin-main"><header className="admin-topbar"><div><span className="admin-top-kicker">SOCIAL ACTING / ADMIN</span><strong>Central de controle</strong></div><Link href="/" target="_blank" className="admin-view-site">Ver site ↗</Link></header>{children}</div></div>;
}
