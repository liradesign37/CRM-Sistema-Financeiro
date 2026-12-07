# 🚀 CRM Sistema Financeiro

Sistema completo de gestão financeira e controle de clientes desenvolvido com Next.js 15, React 18, TypeScript e Tailwind CSS.

## ✨ Funcionalidades

### 📊 Dashboard Completo
- Visão geral de receitas, gastos e saldo
- Gráficos interativos (Pizza e Barras)
- Indicadores de performance
- Acompanhamento de meta mensal
- Taxa de inadimplência

### 👥 Gestão de Clientes
- Cadastro completo de clientes
- Tipos de contrato (Semanal, Quinzenal, Mensal, Avulso)
- Controle de status (Ativo/Inativo)
- Busca e filtros
- Dados de contato e vencimento

### 💳 Controle de Pagamentos
- Registro de recebimentos
- Status automático (Pago, Pendente, Atrasado)
- Diferentes formas de pagamento
- Vínculo com clientes
- Histórico completo

### 💸 Gestão de Gastos
- Categorização de despesas
- Controle por categoria (Materiais, Aluguel, Salários, Marketing, Outros)
- Formas de pagamento
- Status de pagamento

### 📅 Agenda Automática
- Visualização de próximos vencimentos
- Alertas de vencimentos próximos
- Cálculo automático de dias restantes
- Integração com clientes ativos

### 🔔 Central de Alertas
- Pagamentos atrasados em destaque
- Avisos de vencimentos nos próximos 7 dias
- Clientes inativos
- Notificações visuais

### 📋 Relatórios Executivos
- Resumo financeiro completo
- Análise de performance vs meta
- Margem de lucro
- Pontos de atenção
- Exportação em PDF (em breve)

### 🎨 Design Moderno
- Interface responsiva (mobile, tablet, desktop)
- Modo claro e escuro
- Animações suaves
- Ícones modernos (Lucide React)
- Cores e tipografia profissional

## 🛠️ Tecnologias Utilizadas

- **Next.js 15** - Framework React de última geração
- **React 18** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização moderna
- **Recharts** - Gráficos interativos
- **date-fns** - Manipulação de datas
- **Lucide React** - Ícones
- **LocalStorage** - Persistência de dados

## 🚀 Como Rodar

### Pré-requisitos
- Node.js 18+ instalado
- npm ou yarn

### Instalação

1. Entre na pasta do projeto:
```bash
cd "CRM-Sistema"
```

2. Instale as dependências:
```bash
npm install
```

3. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

4. Abra no navegador:
```
http://localhost:3000
```

## 📦 Build para Produção

```bash
npm run build
npm start
```

## 🌐 Deploy na Vercel

1. Instale a Vercel CLI:
```bash
npm i -g vercel
```

2. Faça login:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

## 📱 Funcionalidades Futuras (Roadmap)

- [ ] Sistema de login e autenticação
- [ ] Multi-usuário com permissões
- [ ] Notificações por email
- [ ] Integração com WhatsApp Business
- [ ] Gateway de pagamento (Mercado Pago, PagSeguru)
- [ ] Exportação de relatórios em PDF
- [ ] Backup automático na nuvem
- [ ] App mobile (PWA)
- [ ] Gráficos de evolução mensal
- [ ] Funil de vendas
- [ ] Gestão de comissões
- [ ] Calendário integrado
- [ ] API REST para integrações

## 🎯 Estrutura do Projeto

```
CRM-Sistema/
├── app/
│   ├── globals.css          # Estilos globais
│   ├── layout.tsx            # Layout principal
│   └── page.tsx              # Página principal (Dashboard)
├── components/               # Componentes reutilizáveis (futuro)
├── lib/
│   └── storage.ts            # Gerenciamento de dados (LocalStorage)
├── types/
│   └── index.ts              # Definições de tipos TypeScript
├── public/                   # Arquivos estáticos
├── package.json              # Dependências
├── tsconfig.json             # Configuração TypeScript
├── tailwind.config.ts        # Configuração Tailwind
└── README.md                 # Este arquivo
```

## 💾 Armazenamento de Dados

Atualmente os dados são salvos no **LocalStorage** do navegador. Isso significa:
- ✅ Não precisa de servidor/banco de dados
- ✅ Funciona offline
- ✅ Rápido e simples
- ⚠️ Dados ficam apenas no navegador atual

**Versões futuras** terão integração com banco de dados (Supabase, Firebase ou PostgreSQL).

## 🤝 Contribuindo

Sugestões e melhorias são bem-vindas! 

## 📄 Licença

Este projeto é de uso livre para fins pessoais e comerciais.

## 👨‍💻 Autor

Desenvolvido com ❤️ para gestão financeira eficiente.

---

**Versão:** 1.0.0  
**Data:** Janeiro 2025
