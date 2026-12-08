-- Verificar se usuário existe
SELECT * FROM public.usuarios WHERE username = 'lira design';

-- Se não existir, criar:
INSERT INTO public.usuarios (id, username, password, role)
VALUES ('1', 'lira design', 'erbdhcwu', 'admin')
ON CONFLICT (username) DO UPDATE 
SET password = 'erbdhcwu', role = 'admin';

-- Verificar novamente
SELECT * FROM public.usuarios;
