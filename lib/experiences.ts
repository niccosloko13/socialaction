import { db } from "@/lib/db";

export type Experience = {
  id?: string; slug: string; number: string; title: string; eyebrow: string; short: string;
  description: string; price: string; priceCents: number; duration: string; channels: string[];
  category: string; color: "coral" | "violet" | "yellow" | "ink"; symbol: string;
  includes: string[]; steps: string[]; note: string; isActive?: boolean;
};

const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);

export const fallbackExperiences: Experience[] = [
  {slug:"ligacao-inesperada",number:"01",title:"Ligação inesperada",eyebrow:"A estrela do elenco",short:"Uma voz, um personagem e uma ligação marcada para entrar na sua história.",description:"Escolha o estilo do personagem, conte para a gente o clima que você quer e receba uma ligação interpretada por um ator do nosso elenco. É uma experiência curta, divertida e feita para você participar.",price:"R$ 19,90",priceCents:1990,duration:"3 a 5 minutos",channels:["Ligação telefônica"],category:"Ligação",color:"coral",symbol:"☎",includes:["Uma ligação interpretada por ator ou atriz","Roteiro-base com personalização leve","Escolha de estilo de personagem","Agendamento em horário combinado"],steps:["Escolha o clima da experiência","Conte os detalhes que deixam a história com a sua cara","Escolha uma janela de horário","Nosso elenco entra em cena"],note:"A ligação é uma encenação de entretenimento. O participante sabe que está aceitando uma experiência ficcional antes da chamada."},
  {slug:"missao-secreta",number:"02",title:"Missão secreta",eyebrow:"Uma história em movimento",short:"Pistas, mensagens e uma ligação final. Você decide como a história continua.",description:"Entre em uma pequena aventura interativa. Você recebe pistas por mensagem, conversa com um personagem e toma decisões que conduzem ao desfecho por telefone.",price:"R$ 49,90",priceCents:4990,duration:"15 a 30 minutos",channels:["WhatsApp","Ligação telefônica"],category:"Interativa",color:"violet",symbol:"⌕",includes:["Roteiro de mistério original","Até 3 mensagens ou pistas","Áudio de personagem","Ligação final com desfecho"],steps:["Receba o convite e as instruções","Siga as pistas no WhatsApp","Escolha como responder","Descubra o final na ligação"],note:"A história é ficcional e conduzida por profissionais identificados como elenco Social Acting."},
  {slug:"presente-em-cena",number:"03",title:"Presente em cena",eyebrow:"Surpresa com cuidado",short:"Dê a alguém uma experiência diferente — com convite, personagem e momento especial.",description:"Você escolhe uma experiência para presentear. A pessoa recebe um convite da Social Acting, aceita participar e escolhe quando quer viver a surpresa. O enredo fica guardado até a hora certa.",price:"R$ 29,90",priceCents:2990,duration:"3 a 5 minutos",channels:["Convite","Ligação telefônica"],category:"Presente",color:"yellow",symbol:"✳",includes:["Convite digital personalizado","Escolha de personagem","Ligação especial","Mensagem de encerramento"],steps:["Personalize o presente","Envie o convite para a pessoa","Ela aceita e escolhe o horário","O ator realiza a experiência"],note:"Nenhuma ligação surpresa é feita sem o aceite prévio do presenteado."},
  {slug:"fora-do-roteiro",number:"04",title:"Fora do roteiro",eyebrow:"Improviso com direção",short:"Uma conversa encenada em que suas escolhas ajudam a conduzir a cena.",description:"Um ator interpreta um personagem com espaço para improviso dentro de limites combinados. Você participa, responde e ajuda a decidir para onde a cena vai.",price:"R$ 39,90",priceCents:3990,duration:"5 a 8 minutos",channels:["Ligação telefônica"],category:"Improviso",color:"ink",symbol:"↗",includes:["Um personagem do elenco","Roteiro de improvisação guiada","Escolhas durante a cena","Encerramento combinado"],steps:["Escolha um estilo de cena","Defina limites e assuntos que devem ser evitados","Receba a ligação agendada","Entre na improvisação"],note:"Improviso não significa ausência de limites: o ator segue o briefing e as regras de segurança."}
];

function fromRow(row: Record<string, any>): Experience {
  const cents=Number(row.base_price_cents);
  return {id:row.id,slug:row.slug,number:String(row.sort_order).padStart(2,"0"),title:row.title,eyebrow:row.eyebrow,short:row.short_description,description:row.description,price:money(cents),priceCents:cents,duration:row.duration_label,channels:row.channels??[],category:row.category,color:row.color,symbol:row.symbol,includes:row.includes??[],steps:row.steps??[],note:row.note,isActive:row.is_active};
}

export async function getExperiences(): Promise<Experience[]> {
  if (!process.env.DATABASE_URL) return fallbackExperiences;
  try { const result=await db.query("SELECT * FROM experiences WHERE is_active=true ORDER BY sort_order"); return result.rows.length?result.rows.map(fromRow):fallbackExperiences; }
  catch(error){ console.error("could not load experiences from database",error); return fallbackExperiences; }
}

export async function getExperience(slug:string): Promise<Experience|undefined> {
  if (!process.env.DATABASE_URL) return fallbackExperiences.find(item=>item.slug===slug);
  try { const result=await db.query("SELECT * FROM experiences WHERE slug=$1 AND is_active=true LIMIT 1",[slug]); return result.rows[0]?fromRow(result.rows[0]):undefined; }
  catch(error){ console.error("could not load experience from database",error); return fallbackExperiences.find(item=>item.slug===slug); }
}
