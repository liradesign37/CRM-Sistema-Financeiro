'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Buscar usuários do localStorage
    const usersJson = localStorage.getItem('users');
    let users = usersJson ? JSON.parse(usersJson) : [];

    // Se não tem usuários, criar usuário padrão
    if (users.length === 0) {
      const defaultUser = {
        id: '1',
        username: 'lira design',
        password: 'erbdhcwu',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      users = [defaultUser];
      localStorage.setItem('users', JSON.stringify(users));
    }

    // Verificar credenciais
    const user = users.find((u: any) => u.username === username && u.password === password);
    
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      router.push('/');
    } else {
      setError('Usuário ou senha incorretos');
    }
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username.length < 3) {
      setError('Usuário deve ter pelo menos 3 caracteres');
      return;
    }

    if (password.length < 4) {
      setError('Senha deve ter pelo menos 4 caracteres');
      return;
    }

    const usersJson = localStorage.getItem('users');
    const users = usersJson ? JSON.parse(usersJson) : [];

    // Verificar se usuário já existe
    if (users.find((u: any) => u.username === username)) {
      setError('Este usuário já existe');
      return;
    }

    // Criar novo usuário
    const newUser = {
      id: Date.now().toString(),
      username: username,
      password: password,
      role: users.length === 0 ? 'admin' : 'user',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    router.push('/');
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
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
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
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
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
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
          >
            {isCreatingAccount ? 'Criar Conta' : 'Entrar'}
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

        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800 text-center font-medium mb-2">
            🔐 Credenciais Padrão
          </p>
          <div className="text-xs text-blue-700 space-y-1">
            <p><strong>Usuário:</strong> lira design</p>
            <p><strong>Senha:</strong> erbdhcwu</p>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 text-center">
            💡 Você também pode criar sua própria conta clicando em "Criar Conta".
            Todos os dados ficam salvos apenas no seu navegador.
          </p>
        </div>
      </div>
    </div>
  );
}
