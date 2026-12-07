# 📖 Como Usar o CRM Sistema Financeiro

## 🚀 Iniciando o Sistema

### Opção 1: Duplo clique no arquivo
```
INICIAR.bat
```

### Opção 2: Pelo terminal
```bash
npm run dev
```

Depois abra o navegador em: **http://localhost:3000**

---

## 🎯 Funcionalidades Principais

### 1. 📊 Dashboard
**O que faz:** Visão geral completa do negócio

**Você vê:**
- Total de receitas, gastos e saldo
- Clientes ativos
- Alertas de pagamentos
- Gráficos interativos
- Progresso da meta mensal
- Últimos pagamentos

**Dica:** É a primeira tela que aparece quando você abre o sistema!

---

### 2. 👥 Clientes
**O que faz:** Gerenciar sua base de clientes

**Como adicionar um cliente:**
1. Clique em "👥 Clientes" no menu lateral
2. Clique no botão "➕ Adicionar"
3. Preencha os dados:
   - Nome/Empresa
   - Contato (telefone)
   - Tipo de Contrato (Semanal/Quinzenal/Mensal/Avulso)
   - Valor do Contrato
   - Dia de Vencimento (1-31)
   - Status (Ativo/Inativo)
4. Clique em "Salvar"

**Buscar cliente:** Use a barra de busca no topo

**Excluir cliente:** Clique em "Excluir" na linha do cliente

---

### 3. 💳 Pagamentos
**O que faz:** Registrar todos os recebimentos

**Como registrar um pagamento:**
1. Clique em "💳 Pagamentos"
2. Clique em "➕ Adicionar"
3. Preencha:
   - Cliente
   - Período (ex: "Janeiro/2025" ou "Semana 1 - Jan/2025")
   - Valor
   - Data de Vencimento
   - Forma de Pagamento (PIX, Dinheiro, etc)
   - Data de Pagamento (se já foi pago)
4. Clique em "Salvar"

**Status automático:**
- ✅ **Pago** - Se tiver data de pagamento
- ⏳ **Pendente** - Se não foi pago e não venceu
- 🔴 **Atrasado** - Se não foi pago e já venceu

---

### 4. 💸 Gastos
**O que faz:** Controlar todas as despesas

**Como registrar um gasto:**
1. Clique em "💸 Gastos"
2. Clique em "➕ Adicionar"
3. Preencha:
   - Data
   - Categoria (Materiais, Aluguel, Salários, Marketing, Outros)
   - Descrição
   - Valor
   - Forma de Pagamento
   - Status (Pago/Pendente)
4. Clique em "Salvar"

---

### 5. 📅 Agenda
**O que faz:** Mostra próximos vencimentos automaticamente

**Funciona sozinha!**
- Lista todos os clientes ativos
- Calcula o próximo vencimento
- Mostra quantos dias faltam
- Destaca em vermelho se faltam 3 dias ou menos

**Não precisa fazer nada aqui, apenas acompanhar!**

---

### 6. 🔔 Alertas
**O que faz:** Central de notificações importantes

**Você vê:**
- 🔴 **Pagamentos Atrasados** - Urgente!
- ⚠️ **Vencem em 7 Dias** - Fique atento
- 😴 **Clientes Inativos** - Clientes que pararam

**Verifique aqui todo dia!**

---

### 7. 📋 Relatórios
**O que faz:** Relatório executivo completo

**Informações:**
- Resumo financeiro
- Lucro líquido e margem
- Performance vs Meta
- Pontos de atenção
- Botão para exportar PDF (em breve)

**Use para:** Reuniões, apresentações, decisões

---

## 🎨 Personalizações

### Modo Escuro/Claro
Clique no botão **🌙 / ☀️** no fim do menu lateral

### Busca Global
Use a barra de busca no topo para encontrar qualquer coisa rapidamente

### Sidebar
Clique no **X** ou **☰** para abrir/fechar o menu lateral

---

## 💡 Dicas de Uso

### 1. Configure sua meta
No Dashboard, você pode editar a "Meta Mensal" (padrão: R$ 10.000)

### 2. Organize os períodos
Para pagamentos semanais, use: "Semana 1", "Semana 2", etc.
Para mensais: "Janeiro/2025", "Fevereiro/2025", etc.

### 3. Cores de status
- 🟢 Verde = Pago / Ativo
- 🟡 Amarelo = Pendente
- 🔴 Vermelho = Atrasado / Inativo

### 4. Dados de exemplo
O sistema vem com alguns dados de exemplo. Você pode excluí-los e adicionar os seus!

### 5. Backup dos dados
Os dados ficam salvos no navegador. Para fazer backup:
- **Opção 1:** Use sempre o mesmo navegador e computador
- **Opção 2:** Exporte os dados (funcionalidade futura)
- **Opção 3:** Deploy na nuvem com banco de dados (versão avançada)

---

## ⚠️ Importante

### Dados no LocalStorage
- Seus dados ficam salvos **apenas no seu navegador**
- Se limpar o cache do navegador, perde os dados
- Cada navegador/computador tem dados separados
- Recomendado: Use sempre o mesmo navegador

### Para Dados em Nuvem
Se precisar acessar de vários dispositivos, entre em contato para implementar banco de dados online!

---

## 🆘 Problemas Comuns

### "O sistema não abre"
- Certifique-se que instalou as dependências: `npm install`
- Verifique se a porta 3000 está livre

### "Perdi meus dados"
- Verifique se está no mesmo navegador
- Não limpe o cache/cookies do navegador

### "Gráfico não aparece"
- Recarregue a página (F5)
- Verifique se tem dados cadastrados

### "Erro ao adicionar"
- Preencha todos os campos obrigatórios
- Valores numéricos não podem ter letras

---

## 📞 Suporte

Para dúvidas, sugestões ou problemas:
- Abra uma issue no GitHub
- Ou entre em contato direto

---

## 🎓 Tutoriais em Vídeo (Futuros)

- [ ] Como cadastrar o primeiro cliente
- [ ] Como registrar pagamentos
- [ ] Como acompanhar vencimentos
- [ ] Como usar os relatórios
- [ ] Como fazer backup dos dados

---

**Divirta-se usando seu CRM! 🚀**

Qualquer dúvida, estamos aqui para ajudar! 😊
