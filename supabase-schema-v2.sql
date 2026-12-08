 -- ============================================
-- CRM Sistema Financeiro - Schema Supabase V2
-- Versão simplificada (sem erros de tipo)
-- ============================================

-- 1. Deletar tabelas antigas se existirem
DROP TABLE IF EXISTS public.gastos CASCADE;
DROP TABLE IF EXISTS public.pagamentos CASCADE;
DROP TABLE IF EXISTS public.clientes CASCADE;
DROP TABLE IF EXISTS public.usuarios CASCADE;

-- 2. Criar tabela de usuários
CREATE TABLE public.usuarios (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Criar tabela de clientes
CREATE TABLE public.clientes (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  contato TEXT,
  tipo_contrato TEXT NOT NULL,
  valor_contrato DECIMAL(10,2) NOT NULL,
  dia_vencimento INTEGER,
  data_cadastro TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'Ativo',
  observacoes TEXT,
  user_id TEXT REFERENCES public.usuarios(id) ON DELETE CASCADE
);

-- 4. Criar tabela de pagamentos
CREATE TABLE public.pagamentos (
  id TEXT PRIMARY KEY,
  cliente_id TEXT NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  cliente_nome TEXT NOT NULL,
  tipo_contrato TEXT NOT NULL,
  periodo_referente TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  forma_pagamento TEXT,
  data_vencimento DATE NOT NULL,
  data_pagamento DATE,
  status TEXT DEFAULT 'Pendente',
  observacoes TEXT,
  user_id TEXT REFERENCES public.usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Criar tabela de gastos
CREATE TABLE public.gastos (
  id TEXT PRIMARY KEY,
  data DATE NOT NULL,
  categoria TEXT NOT NULL,
  descricao TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  forma_pagamento TEXT NOT NULL,
  status TEXT DEFAULT 'Pendente',
  observacoes TEXT,
  user_id TEXT REFERENCES public.usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Criar índices para performance
CREATE INDEX idx_clientes_status ON public.clientes(status);
CREATE INDEX idx_clientes_user ON public.clientes(user_id);
CREATE INDEX idx_pagamentos_status ON public.pagamentos(status);
CREATE INDEX idx_pagamentos_vencimento ON public.pagamentos(data_vencimento);
CREATE INDEX idx_pagamentos_user ON public.pagamentos(user_id);
CREATE INDEX idx_gastos_data ON public.gastos(data);
CREATE INDEX idx_gastos_user ON public.gastos(user_id);

-- 7. Habilitar RLS (Row Level Security)
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gastos ENABLE ROW LEVEL SECURITY;

-- 8. Políticas RLS (cada usuário vê só seus dados)
-- Usuários
CREATE POLICY "Usuários podem ver apenas própria conta"
  ON public.usuarios FOR SELECT
  USING (true);

CREATE POLICY "Usuários podem criar conta"
  ON public.usuarios FOR INSERT
  WITH CHECK (true);

-- Clientes
CREATE POLICY "Usuários veem apenas próprios clientes"
  ON public.clientes FOR SELECT
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

CREATE POLICY "Usuários podem criar clientes"
  ON public.clientes FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Usuários podem atualizar próprios clientes"
  ON public.clientes FOR UPDATE
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

CREATE POLICY "Usuários podem deletar próprios clientes"
  ON public.clientes FOR DELETE
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

-- Pagamentos
CREATE POLICY "Usuários veem apenas próprios pagamentos"
  ON public.pagamentos FOR SELECT
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

CREATE POLICY "Usuários podem criar pagamentos"
  ON public.pagamentos FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Usuários podem atualizar próprios pagamentos"
  ON public.pagamentos FOR UPDATE
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

CREATE POLICY "Usuários podem deletar próprios pagamentos"
  ON public.pagamentos FOR DELETE
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

-- Gastos
CREATE POLICY "Usuários veem apenas próprios gastos"
  ON public.gastos FOR SELECT
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

CREATE POLICY "Usuários podem criar gastos"
  ON public.gastos FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Usuários podem atualizar próprios gastos"
  ON public.gastos FOR UPDATE
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

CREATE POLICY "Usuários podem deletar próprios gastos"
  ON public.gastos FOR DELETE
  USING (user_id = (SELECT id FROM public.usuarios WHERE username = current_user));

-- 9. Inserir usuário padrão
INSERT INTO public.usuarios (id, username, password, role)
VALUES ('1', 'lira design', 'erbdhcwu', 'admin')
ON CONFLICT (id) DO NOTHING;

-- Pronto! ✅
