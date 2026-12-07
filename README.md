# 💰 CRM Sistema Financeiro

Sistema completo de gestão financeira e controle de clientes desenvolvido com Next.js 15, TypeScript e Tailwind CSS.

## 🚀 Funcionalidades

### 📊 Dashboard Interativo
- Visão geral de receitas, gastos e saldo
- Gráficos interativos (pizza, barras)
- **Gráfico de Receita Semanal** - acompanhe ganhos por semana
- Métricas em tempo real
- Alertas de pagamentos pendentes e atrasados

### 👥 Gestão de Clientes
- Cadastro completo de clientes
- Status: Ativo, Inativo, Inadimplente
- Tipos de contrato: Semanal, Quinzenal, Mensal, Avulso
- Busca e filtros avançados

### 💳 Controle de Pagamentos
- Registro detalhado de pagamentos
- Status automático: Pago, Pendente, Atrasado
- Suporte para múltiplas frequências:
  - Semanal (Semana 1, Semana 2, etc)
  - Quinzenal
  - Mensal
  - Trabalhos avulsos
- Notas e observações

### 💸 Gestão de Gastos
- Categorias: Aluguel, Salários, Marketing, Outros
- Rastreamento detalhado
- Análise de despesas por categoria

### 📅 Agenda Inteligente
- Visualização mensal de compromissos
- Eventos automáticos baseados em vencimentos
- Integração com pagamentos

### 🚨 Alertas Automáticos
- Pagamentos atrasados com destaque
- Próximos vencimentos
- Taxa de inadimplência
- Resumo financeiro

### 🎯 Metas e Objetivos
- Definição de metas mensais
- Acompanhamento de progresso
- Visualização de % atingido
- Metas por categoria

### 📄 Notas Fiscais / Recibos
- Controle de documentos fiscais
- Histórico organizado
- Preparado para expansão

### 💵 Fluxo de Caixa
- Visão mensal completa
- Receitas vs Gastos
- Saldo acumulado
- Previsões

### 📈 Relatórios Detalhados
- Resumo financeiro completo
- Desempenho vs Meta
- Lucro líquido e margem
- Análises customizadas

## 🛠️ Tecnologias

- **Framework:** Next.js 15 (App Router)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS
- **Gráficos:** Recharts
- **Ícones:** Lucide React
- **Armazenamento:** LocalStorage (pode migrar para Supabase/Firebase)

## 📦 Instalação

```bash
# Clonar repositório
git clone https://github.com/liradesign37/CRM-Sistema-Financeiro.git

# Entrar na pasta
cd CRM-Sistema-Financeiro

# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev
```

Acesse: `http://localhost:3000`

## 🚀 Deploy na Vercel

### Opção 1: Deploy Automático via GitHub

1. Acesse [vercel.com](https://vercel.com)
2. Faça login com sua conta GitHub
3. Click em "Add New Project"
4. Selecione o repositório `CRM-Sistema-Financeiro`
5. Click em "Deploy"

### Opção 2: Deploy via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy para produção
vercel --prod
```

## 📱 Responsivo

Sistema 100% responsivo, funciona perfeitamente em:
- 💻 Desktop
- 📱 Mobile
- 📱 Tablet

## 🌙 Dark Mode

Suporte completo a tema escuro/claro com alternância automática.

## 🎨 Características

✅ Interface moderna e intuitiva  
✅ Modais funcionais para adicionar/editar  
✅ Validação de formulários  
✅ Cálculos automáticos  
✅ Status automático baseado em datas  
✅ Gráficos interativos  
✅ Dados de exemplo pré-carregados  
✅ 100% em Português (BR)  
✅ UTF-8 encoding correto  

## 📂 Estrutura do Projeto

```
CRM-Sistema/
├── app/
│   ├── page.tsx          # Aplicação principal
│   ├── layout.tsx        # Layout global
│   └── globals.css       # Estilos globais
├── components/
│   ├── Modal.tsx         # Modal base
│   ├── ClienteModal.tsx  # Modal de clientes
│   ├── PagamentoModal.tsx # Modal de pagamentos
│   └── GastoModal.tsx    # Modal de gastos
├── lib/
│   └── storage.ts        # Funções LocalStorage
├── types/
│   └── index.ts          # TypeScript interfaces
└── public/               # Arquivos estáticos
```

## 🔄 Próximas Melhorias

- [ ] Backend com Node.js + PostgreSQL
- [ ] Autenticação de usuários
- [ ] Backup automático na nuvem
- [ ] Exportação PDF/Excel
- [ ] Notificações por email
- [ ] API REST completa
- [ ] Multi-tenancy (vários usuários)
- [ ] Integração com bancos
- [ ] App mobile nativo

## 📝 Licença

MIT License - Livre para uso pessoal e comercial

## 👨‍💻 Autor

**Lira Design**  
GitHub: [@liradesign37](https://github.com/liradesign37)

---

⭐ Se este projeto foi útil, deixe uma estrela!
