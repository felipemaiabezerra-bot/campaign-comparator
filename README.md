# Painel de campanhas — Meta Ads (Tower Home Loans)

Webapp em Next.js com as duas telas do painel:

- **Comparar duas campanhas** — escolhe A e B e um período, mostra tabela de diferenças, custo por lead por dia, conjuntos e anúncios, público alcançado, segmentação configurada, estados e posicionamentos.
- **Visão geral da conta** — período livre (inclusive datas específicas), gasto e leads por mês com subtotal por trimestre, leads por campanha, estados, posicionamentos, idade e gênero.

Os dados vêm da Graph API da Meta. O token fica **apenas no servidor**, em variável de ambiente: ele nunca é enviado ao navegador nem gravado no código.

---

## 1. Antes de começar: gerar o token da Meta

Faça isso você mesma, no seu login. O token é uma credencial — não mande por chat, e-mail ou WhatsApp.

1. Abra o **Business Manager** → Configurações do negócio → **Usuários** → *Usuários do sistema*.
2. Crie (ou use) um usuário do sistema com função **Administrador**.
3. Em *Atribuir ativos*, dê a ele acesso à conta de anúncios **Affiliate Marketing** com permissão de **Ver desempenho** (leitura basta).
4. Clique em **Gerar novo token**:
   - App: o app do seu Business Manager.
   - Permissões: `ads_read` (e `business_management`, se aparecer).
   - Expiração: **Nunca**, se a opção estiver disponível.
5. Copie o token e guarde num lugar seguro (gerenciador de senhas). Ele só aparece uma vez.

> Token de usuário do sistema não expira quando você troca a senha do Facebook — por isso ele é melhor que o token temporário do Graph API Explorer, que dura 1 a 2 horas.

## 2. Subir o código para o GitHub

1. Crie uma conta em github.com (se ainda não tiver) e um repositório **privado**, por exemplo `painel-meta`.
2. Suba os arquivos desta pasta. Pelo site: botão *Add file* → *Upload files* → arraste tudo **menos** as pastas `node_modules` e `.next`.
3. Pelo terminal, se preferir:

```bash
git init
git add .
git commit -m "Painel de campanhas Meta Ads"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/painel-meta.git
git push -u origin main
```

O arquivo `.gitignore` já impede que `node_modules`, `.next` e qualquer `.env` subam junto.

## 3. Publicar na Vercel

1. Crie a conta em vercel.com entrando com o GitHub.
2. *Add New* → *Project* → escolha o repositório `painel-meta` → *Import*.
3. Antes de clicar em **Deploy**, abra *Environment Variables* e cadastre:

| Nome | Valor |
|---|---|
| `META_ACCESS_TOKEN` | o token gerado no passo 1 |
| `META_AD_ACCOUNT_ID` | `1323854968064258` |
| `META_GRAPH_VERSION` | `v23.0` |
| `APP_PASSWORD` | uma senha sua, para entrar no painel |

4. Deploy. Em ~1 minuto a Vercel devolve um endereço tipo `painel-meta.vercel.app`.
5. Abra o endereço, digite a senha e o painel carrega.

Para dar acesso a outra pessoa, basta passar o endereço e a senha. Para tirar o acesso, troque `APP_PASSWORD` nas variáveis da Vercel e faça *Redeploy*.

## 4. Rodar no seu computador (opcional)

```bash
npm install
cp .env.example .env.local   # preencha os valores
npm run dev                  # abre em http://localhost:3000
```

---

## Estrutura

```
app/
  page.js              tela principal (monta o painel)
  login/page.js        tela de senha
  api/meta/route.js    rota que fala com a Graph API
  api/login/route.js   login e logout
  globals.css          estilo do painel
lib/
  meta.js              tradução dos pedidos do painel para a Graph API
  dashboard.js         toda a lógica e o HTML do painel
middleware.js          bloqueia tudo que não passou pela senha
```

## Manutenção

- **Trocar a conta de anúncios**: mude `META_AD_ACCOUNT_ID` na Vercel e faça *Redeploy*.
- **Token expirou ou foi revogado**: o painel mostra o aviso na tela; gere um novo token e atualize `META_ACCESS_TOKEN`.
- **Versão da Graph API**: a Meta aposenta versões antigas a cada ~2 anos. Se algum dia aparecer erro de versão, troque `META_GRAPH_VERSION` para a versão atual (ex.: `v24.0`).
- **Atualização dos dados**: a página consulta a API a cada 5 minutos enquanto estiver aberta, e o botão *Atualizar agora* força a consulta.

## Segurança

- O token nunca chega ao navegador: todas as chamadas à Meta acontecem no servidor (`app/api/meta`).
- Todas as rotas, inclusive a API, exigem a senha; sem `APP_PASSWORD` configurada o painel não abre.
- O cookie de sessão guarda só um hash da senha, é `HttpOnly` e dura 30 dias.
- O painel só **lê** dados. Nada nele altera campanhas, orçamentos ou anúncios.
