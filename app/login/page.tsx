'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginSupabase, createUserSupabase } from '@/lib/supabase-storage';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    console.log('🔐 Tentando login com:', { username, password });

    try {
      const user = await loginSupabase(username, password);
      
      console.log('👤 Resposta do Supabase:', user);
      
      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        console.log('✅ Login bem-sucedido! Redirecionando...');
        router.push('/');
      } else {
        console.log('❌ Usuário não encontrado ou senha incorreta');
        setError('Usuário ou senha incorretos');
      }
    } catch (err) {
      console.error('🚨 Erro no login:', err);
      setError('Erro ao fazer login. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (username.length < 3) {
      setError('Usuário deve ter pelo menos 3 caracteres');
      setIsLoading(false);
      return;
    }

    if (password.length < 4) {
      setError('Senha deve ter pelo menos 4 caracteres');
      setIsLoading(false);
      return;
    }

    try {
      const user = await createUserSupabase(username, password);
      localStorage.setItem('currentUser', JSON.stringify(user));
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta. Tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">CRM Sistema Financeiro</h1>
          <p className="text-gray-600">
            {isCreatingAccount ? 'Criar nova conta' : 'Entre com suas credenciais'}
          </p>
        </div>

        <form onSubmit={isCreatingAccount ? handleCreateAccount : handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Usuário
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white text-gray-900"
              placeholder="Digite seu usuário"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Senha
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white text-gray-900"
              placeholder="Digite sua senha"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Aguarde...' : (isCreatingAccount ? 'Criar Conta' : 'Entrar')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsCreatingAccount(!isCreatingAccount);
              setError('');
              setUsername('');
              setPassword('');
            }}
            className="text-blue-500 hover:text-blue-600 text-sm font-medium"
          >
            {isCreatingAccount 
              ? 'Já tem uma conta? Fazer login' 
              : 'Não tem conta? Criar agora'}
          </button>
        </div>
      </div>
    </div>
  );
}
