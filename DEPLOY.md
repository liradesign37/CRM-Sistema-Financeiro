# 🚀 Guia de Deploy - GitHub + Vercel

## 📦 Passo 1: Subir para o GitHub

### 1.1 Inicializar Git
```bash
git init
git add .
git commit -m "🎉 Inicial commit - CRM Sistema Financeiro"
```

### 1.2 Criar repositório no GitHub
1. Acesse: https://github.com/new
2. Nome do repositório: `crm-sistema-financeiro`
3. Descrição: `Sistema completo de gestão financeira e clientes`
4. Deixe como **Public** ou **Private**
5. Clique em **Create repository**

### 1.3 Conectar e enviar código
```bash
git remote add origin https://github.com/SEU-USUARIO/crm-sistema-financeiro.git
git branch -M main
git push -u origin main
```

---

## 🌐 Passo 2: Deploy na Vercel

### Método 1: Via Website (Mais Fácil)

1. Acesse: https://vercel.com/signup
2. Faça login com sua conta GitHub
3. Clique em **Add New** → **Project**
4. Importe o repositório `crm-sistema-financeiro`
5. Clique em **Deploy**
6. Aguarde o deploy finalizar
7. Acesse a URL fornecida (ex: `crm-sistema.vercel.app`)

### Método 2: Via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy para produção
vercel --prod
```

---

## ✅ Pronto!

Seu CRM está no ar! 🎉

### URLs de Exemplo:
- **Produção:** `https://crm-sistema.vercel.app`
- **GitHub:** `https://github.com/seu-usuario/crm-sistema-financeiro`

---

## 🔄 Atualizar o Sistema

Sempre que fizer alterações:

```bash
git add .
git commit -m "📝 Descrição da alteração"
git push
```

A Vercel vai fazer o deploy automático! ⚡

---

## 🛠️ Comandos Úteis

```bash
# Ver logs
vercel logs

# Ver domínios
vercel domains

# Ver projetos
vercel list

# Remover deploy
vercel remove [deployment-url]
```

---

## 🌟 Dicas

1. **Domínio Customizado**: Na Vercel você pode adicionar seu próprio domínio
2. **Analytics**: Ative o Vercel Analytics para ver acessos
3. **Preview**: Cada branch gera uma URL de preview automática
4. **Variáveis de Ambiente**: Configure em Settings → Environment Variables

---

## 📱 Compartilhar

Depois do deploy, compartilhe a URL com quem quiser acessar:
```
https://seu-crm.vercel.app
```

---

## ⚠️ Notas Importantes

- Os dados ficam salvos no navegador (LocalStorage)
- Cada usuário tem seus próprios dados
- Para dados compartilhados, será necessário adicionar banco de dados (versão futura)
- O deploy é **100% GRÁTIS** na Vercel!

---

**Qualquer dúvida, consulte:**
- Docs Vercel: https://vercel.com/docs
- Docs Next.js: https://nextjs.org/docs
