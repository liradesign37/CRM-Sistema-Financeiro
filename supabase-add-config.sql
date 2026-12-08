-- Criar tabela de configurações do usuário
CREATE TABLE IF NOT EXISTS public.configuracoes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  meta_mensal NUMERIC DEFAULT 10000,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para buscar por user_id
CREATE INDEX IF NOT EXISTS idx_configuracoes_user_id ON public.configuracoes(user_id);

-- RLS policies
ALTER TABLE public.configuracoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir todas operações em configuracoes" ON public.configuracoes;
CREATE POLICY "Permitir todas operações em configuracoes" ON public.configuracoes
  FOR ALL USING (true) WITH CHECK (true);

-- Inserir configuração padrão para o usuário lira design
INSERT INTO public.configuracoes (user_id, meta_mensal)
VALUES ('1', 10000)
ON CONFLICT DO NOTHING;
