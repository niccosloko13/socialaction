-- Social Acting initial schema
-- Applied to Neon project socialacting-prod, database socialacting.
CREATE TABLE IF NOT EXISTS experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  eyebrow text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  base_price_cents integer NOT NULL CHECK (base_price_cents >= 0),
  duration_label text NOT NULL DEFAULT '',
  channels text[] NOT NULL DEFAULT ARRAY['Ligação telefônica']::text[],
  category text NOT NULL DEFAULT 'Ligação',
  color text NOT NULL DEFAULT 'coral' CHECK (color IN ('coral','violet','yellow','ink')),
  symbol text NOT NULL DEFAULT '☎',
  includes text[] NOT NULL DEFAULT ARRAY[]::text[],
  steps text[] NOT NULL DEFAULT ARRAY[]::text[],
  note text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS actors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_name text NOT NULL,
  full_name text,
  email text,
  phone text,
  bio text NOT NULL DEFAULT '',
  voice_profile text NOT NULL DEFAULT '',
  styles text[] NOT NULL DEFAULT ARRAY[]::text[],
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','inactive')),
  base_fee_cents integer NOT NULL DEFAULT 0 CHECK (base_fee_cents >= 0),
  availability_notes text NOT NULL DEFAULT '',
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS characters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experience_id uuid NOT NULL REFERENCES experiences(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES actors(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number bigserial UNIQUE,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  experience_id uuid REFERENCES experiences(id) ON DELETE SET NULL,
  order_type text NOT NULL DEFAULT 'personal' CHECK (order_type IN ('personal','gift')),
  purchaser_name text NOT NULL,
  purchaser_email text,
  purchaser_phone text,
  recipient_name text,
  recipient_phone text,
  total_cents integer NOT NULL CHECK (total_cents >= 0),
  currency char(3) NOT NULL DEFAULT 'BRL',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','awaiting_consent','in_production','scheduled','in_progress','completed','reschedule_requested','cancelled','refunded')),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','pending','paid','failed','refunded')),
  requested_at timestamptz,
  scheduled_at timestamptz,
  customer_notes text NOT NULL DEFAULT '',
  internal_notes text NOT NULL DEFAULT '',
  consent_required boolean NOT NULL DEFAULT true,
  consent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES actors(id) ON DELETE SET NULL,
  character_id uuid REFERENCES characters(id) ON DELETE SET NULL,
  scheduled_at timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  duration_seconds integer CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  attempt_number integer NOT NULL DEFAULT 1 CHECK (attempt_number > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','scheduled','confirmed','in_progress','completed','not_answered','rescheduled','cancelled','failed')),
  outcome text NOT NULL DEFAULT '',
  internal_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS consent_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  participant_name text NOT NULL,
  consent_type text NOT NULL CHECK (consent_type IN ('experience_participation','recording','marketing')),
  accepted boolean NOT NULL DEFAULT false,
  policy_version text NOT NULL DEFAULT '1.0',
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'manual',
  provider_reference text UNIQUE,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','refunded','cancelled')),
  paid_at timestamptz,
  raw_event jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_login_attempts (
  id bigserial PRIMARY KEY,
  ip_hash text NOT NULL,
  success boolean NOT NULL DEFAULT false,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS order_events (
  id bigserial PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  previous_status text,
  new_status text NOT NULL,
  note text NOT NULL DEFAULT '',
  changed_by text NOT NULL DEFAULT 'admin',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_calls_scheduled_at ON calls(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_calls_status ON calls(status);
CREATE INDEX IF NOT EXISTS idx_actors_status ON actors(status);

INSERT INTO experiences (slug,title,eyebrow,short_description,description,base_price_cents,duration_label,channels,category,color,symbol,includes,steps,note,sort_order)
VALUES
('ligacao-inesperada','Ligação inesperada','A estrela do elenco','Uma voz, um personagem e uma ligação marcada para entrar na sua história.','Escolha o estilo do personagem, conte para a gente o clima que você quer e receba uma ligação interpretada por um ator do nosso elenco.',1990,'3 a 5 minutos',ARRAY['Ligação telefônica'],'Ligação','coral','☎',ARRAY['Uma ligação interpretada por ator ou atriz','Roteiro-base com personalização leve','Escolha de estilo de personagem','Agendamento em horário combinado'],ARRAY['Escolha o clima da experiência','Conte os detalhes que deixam a história com a sua cara','Escolha uma janela de horário','Nosso elenco entra em cena'],'Experiência ficcional, agendada e consentida.',1),
('missao-secreta','Missão secreta','Uma história em movimento','Pistas, mensagens e uma ligação final.','Uma aventura interativa com pistas por mensagem e desfecho por telefone.',4990,'15 a 30 minutos',ARRAY['WhatsApp','Ligação telefônica'],'Interativa','violet','⌕',ARRAY['Roteiro original','Até 3 mensagens ou pistas','Áudio de personagem','Ligação final'],ARRAY['Receba o convite','Siga as pistas','Escolha como responder','Descubra o final'],'História ficcional conduzida pelo elenco Social Acting.',2),
('presente-em-cena','Presente em cena','Surpresa com cuidado','Dê a alguém uma experiência diferente.','Convite, aceite do presenteado e ligação em horário escolhido.',2990,'3 a 5 minutos',ARRAY['Convite','Ligação telefônica'],'Presente','yellow','✳',ARRAY['Convite digital','Escolha de personagem','Ligação especial','Mensagem final'],ARRAY['Personalize o presente','Envie o convite','A pessoa aceita','O ator realiza a experiência'],'Nenhuma ligação ao presenteado sem aceite prévio.',3),
('fora-do-roteiro','Fora do roteiro','Improviso com direção','Uma conversa encenada em que suas escolhas conduzem a cena.','Improvisação guiada por um ator dentro de limites combinados.',3990,'5 a 8 minutos',ARRAY['Ligação telefônica'],'Improviso','ink','↗',ARRAY['Personagem do elenco','Roteiro guiado','Escolhas durante a cena','Encerramento combinado'],ARRAY['Escolha um estilo','Defina limites','Receba a ligação','Entre na improvisação'],'Improviso segue briefing e regras de segurança.',4)
ON CONFLICT (slug) DO NOTHING;
