import { supabase } from './supabase';

// ============================================
// CLIENTES
// ============================================

export async function getClientesSupabase(userId: string) {
  const { data, error } = await supabase
    .from('clientes')
    .select('*')
    .eq('user_id', userId)
    .order('data_cadastro', { ascending: false });
  
  if (error) {
    console.error('Erro ao buscar clientes:', error);
    return [];
  }
  
  return data || [];
}

export async function addClienteSupabase(cliente: any, userId: string) {
  const { data, error } = await supabase
    .from('clientes')
    .insert([{ ...cliente, user_id: userId }])
    .select()
    .single();
  
  if (error) {
    console.error('Erro ao criar cliente:', error);
    throw error;
  }
  
  return data;
}

export async function updateClienteSupabase(id: string, cliente: any) {
  const { data, error } = await supabase
    .from('clientes')
    .update(cliente)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Erro ao atualizar cliente:', error);
    throw error;
  }
  
  return data;
}

export async function deleteClienteSupabase(id: string) {
  const { error } = await supabase
    .from('clientes')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Erro ao deletar cliente:', error);
    throw error;
  }
}

// ============================================
// PAGAMENTOS
// ============================================

export async function getPagamentosSupabase(userId: string) {
  const { data, error } = await supabase
    .from('pagamentos')
    .select('*')
    .eq('user_id', userId)
    .order('data_vencimento', { ascending: false });
  
  if (error) {
    console.error('Erro ao buscar pagamentos:', error);
    return [];
  }
  
  return data || [];
}

export async function addPagamentoSupabase(pagamento: any, userId: string) {
  const { data, error } = await supabase
    .from('pagamentos')
    .insert([{ ...pagamento, user_id: userId }])
    .select()
    .single();
  
  if (error) {
    console.error('Erro ao criar pagamento:', error);
    throw error;
  }
  
  return data;
}

export async function updatePagamentoSupabase(id: string, pagamento: any) {
  const { data, error } = await supabase
    .from('pagamentos')
    .update(pagamento)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Erro ao atualizar pagamento:', error);
    throw error;
  }
  
  return data;
}

export async function deletePagamentoSupabase(id: string) {
  const { error } = await supabase
    .from('pagamentos')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Erro ao deletar pagamento:', error);
    throw error;
  }
}

// ============================================
// GASTOS
// ============================================

export async function getGastosSupabase(userId: string) {
  const { data, error } = await supabase
    .from('gastos')
    .select('*')
    .eq('user_id', userId)
    .order('data', { ascending: false });
  
  if (error) {
    console.error('Erro ao buscar gastos:', error);
    return [];
  }
  
  return data || [];
}

export async function addGastoSupabase(gasto: any, userId: string) {
  const { data, error } = await supabase
    .from('gastos')
    .insert([{ ...gasto, user_id: userId }])
    .select()
    .single();
  
  if (error) {
    console.error('Erro ao criar gasto:', error);
    throw error;
  }
  
  return data;
}

export async function updateGastoSupabase(id: string, gasto: any) {
  const { data, error } = await supabase
    .from('gastos')
    .update(gasto)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Erro ao atualizar gasto:', error);
    throw error;
  }
  
  return data;
}

export async function deleteGastoSupabase(id: string) {
  const { error } = await supabase
    .from('gastos')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Erro ao deletar gasto:', error);
    throw error;
  }
}

// ============================================
// CONFIGURAÇÕES
// ============================================

export async function getConfiguracaoSupabase(userId: string) {
  const { data, error } = await supabase
    .from('configuracoes')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error) {
    console.error('Erro ao buscar configuração:', error);
    return null;
  }
  
  return data;
}

export async function updateMetaMensalSupabase(userId: string, metaMensal: number) {
  // Primeiro tentar atualizar
  const { data: existing } = await supabase
    .from('configuracoes')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (existing) {
    // Atualizar existente
    const { error } = await supabase
      .from('configuracoes')
      .update({ meta_mensal: metaMensal, updated_at: new Date().toISOString() })
      .eq('user_id', userId);
    
    if (error) {
      console.error('Erro ao atualizar meta:', error);
      throw error;
    }
  } else {
    // Criar nova
    const { error } = await supabase
      .from('configuracoes')
      .insert([{ user_id: userId, meta_mensal: metaMensal }]);
    
    if (error) {
      console.error('Erro ao criar configuração:', error);
      throw error;
    }
  }
}

// ============================================
// AUTENTICAÇÃO
// ============================================

export async function loginSupabase(username: string, password: string) {
  console.log('📡 Buscando usuário no Supabase:', { username });
  
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('username', username)
    .eq('password', password)
    .single();
  
  if (error) {
    console.error('❌ Erro do Supabase:', error);
    return null;
  }
  
  if (!data) {
    console.log('⚠️ Nenhum usuário encontrado');
    return null;
  }
  
  console.log('✅ Usuário encontrado:', data);
  return data;
}

export async function createUserSupabase(username: string, password: string) {
  // Verificar se usuário já existe
  const { data: existing } = await supabase
    .from('usuarios')
    .select('id')
    .eq('username', username)
    .single();
  
  if (existing) {
    throw new Error('Usuário já existe');
  }
  
  // Criar novo usuário
  const { data, error } = await supabase
    .from('usuarios')
    .insert([{
      id: Date.now().toString(),
      username,
      password,
      role: 'user'
    }])
    .select()
    .single();
  
  if (error) {
    console.error('Erro ao criar usuário:', error);
    throw error;
  }
  
  return data;
}
