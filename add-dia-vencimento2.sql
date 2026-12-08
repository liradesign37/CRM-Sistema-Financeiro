-- Adicionar coluna dia_vencimento_2 para contratos quinzenais
ALTER TABLE public.clientes 
ADD COLUMN IF NOT EXISTS dia_vencimento_2 INTEGER;

-- Verificar estrutura
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'clientes' 
  AND column_name IN ('dia_vencimento', 'dia_vencimento_2');
