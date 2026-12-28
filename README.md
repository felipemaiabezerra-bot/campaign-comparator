# Painel de campanhas — Meta Ads (Tower Home Loans)

Webapp em Next.js com três telas:

- **Comparar duas campanhas** — escolhe A e B e um período, mostra tabela de diferenças, o custo diário, conjuntos e anúncios, público alcançado, segmentação configurada, estados e posicionamentos.
- **Visão geral da conta** — período livre (inclusive datas específicas), gasto e leads por mês com subtotal por trimestre, leads por campanha, estados, posicionamentos, idade e gênero.
- **Análise da campanha** — escolhe uma campanha e devolve um diagnóstico: veredito, os sinais com o número que sustenta cada um, se dá para subir o orçamento, onde está o desperdício e um plano de ação em ordem.
- **Criativos** — cada vídeo e imagem com miniatura, custo por lead, gancho (quantos param 3 segundos), retenção (quantos seguem até o ThruPlay), frequência, uma **nota de 0 a 100** e um veredito: escalar, manter, trocar. Dá para filtrar só os vencedores e ver os melhores de todas as campanhas de uma vez. O mesmo criativo rodando em várias campanhas aparece uma vez só, somado. Vídeo × imagem lado a lado.
- **CRM · GoHighLevel** — aba separada, com período próprio: funil, atendentes, receita e a lista de leads. Nada dela se mistura com os números da Meta.

O painel fala **português, espanhol e inglês**. O seletor fica na barra de abas (e na tela de senha). A escolha fica guardada no navegador de quem acessa — cada pessoa vê no idioma dela, sem mexer em configuração do servidor. Na primeira visita o painel segue o idioma do navegador.

### Custo por lead por dia
O painel mostra, de uma vez: média do período, melhor dia, pior dia e a tendência (média dos 3 últimos dias com lead contra os 3 anteriores). No gráfico, a linha tracejada é a média; barra **verde** é um dia pelo menos 10% mais barato que a média, **vermelha** 10% mais caro, **cinza** é dia sem lead. Abaixo do gráfico vem a tabela dia a dia — gasto, leads, custo por lead e quanto aquele dia ficou acima ou abaixo da média — do mais recente para o mais antigo. O dia de hoje aparece marcado como parcial.

### Colunas alinhadas
Na comparação, cada bloco (KPIs, custo diário, conjuntos e anúncios, estados, público, segmentação, posicionamentos, CRM) ocupa uma faixa fixa da grade. O mesmo painel de A e de B fica sempre na mesma altura, mesmo quando um lado tem três conjuntos e o outro tem um só — a faixa acompanha o lado mais alto e o outro fica com espaço em branco embaixo. Em tela estreita as colunas empilham: primeiro a campanha A inteira, depois a B.

### Como a aba Análise decide
Ela aplica regras fixas — as mesmas que a gente usa para julgar uma campanha — aos números que a Meta devolve. Não há adivinhação: cada sinal mostra o número que o sustenta.

| Sinal | Verde | Amarelo | Vermelho |
|---|---|---|---|
| Fase de aprendizagem | todos os conjuntos concluíram | algum ainda aprendendo | aprendizagem travada (não chega a 50 conversões/7 dias) |
| Leads por semana | 50 ou mais | 25 a 49 | menos de 25 |
| Tendência do custo por lead | estável ou caindo | +5% a +15% | +15% ou mais |
| Frequência | até 1,8 | 1,8 a 2,5 | acima de 2,5 |
| CTR (7 dias vs 7 anteriores) | estável | queda de 10% a 20% | queda acima de 20% |
| Dias sem lead | menos de 20% dos dias | 20% a 35% | acima de 35% |
| Uso do orçamento | 80% ou mais | abaixo de 80% | — |
| Custo por lead vs meta | na meta ou abaixo | até 30% acima | mais de 30% acima |
| Gasto mal distribuído | — | 5% a 15% do gasto no item mais caro | acima de 15% |

O dia de hoje fica de fora de todas as contas de tendência, porque ainda é parcial.

**Orçamento.** O painel só libera o aumento de 20% quando nenhum destes pontos está aberto: conjunto em aprendizagem, custo por lead subindo, custo acima da meta, campanha que não gasta o orçamento atual, público saturado. Quando algum está, ele diz qual e dá a data para reavaliar (três dias).

**Custo por lead alvo.** Campo opcional no topo. Sem ele, a análise compara a campanha com ela mesma; com ele, também compara com o que você considera aceitável — e passa a bloquear o aumento de orçamento enquanto o custo estiver acima.

**O que ela não vê:** o criativo, o texto do anúncio, a página de destino e o que acontece com o lead depois que ele entra no CRM. Para isso existe a aba CRM · GoHighLevel — e o seu julgamento.

### Como a aba Criativos julga
A Meta entrega, por anúncio, quantas pessoas viram 3 segundos do vídeo, metade, o ThruPlay (15 s ou o vídeo inteiro) e o fim. O painel junta isso por criativo — o vídeo do depoimento rodando em três anúncios é uma linha só — e calcula:

- **Gancho** = viram 3 s ÷ impressões. Abaixo de 15% o começo não prende; acima de 25% prende bem. Só é calculado com 1.000 impressões ou mais.
- **Retenção** = ThruPlay ÷ viram 3 s. Abaixo de 20% quem parou vai embora; acima de 35% o vídeo segura.
- **Veredito** pelo custo por lead contra a média de todos os criativos do período: 20% mais barato → *Escalar*; 30% mais caro → *Trocar*; no meio → *Manter*. Barato mas com frequência acima de 2,5 → *Bom, mas cansando*. Menos de 3 leads → *Poucos dados*, sem julgamento.

- **Nota (0 a 100)** — a posição do criativo entre os outros do mesmo período. Custo por lead pesa 50%, CTR de link 20%, gancho 15% e retenção 15%. Imagem não tem gancho nem retenção, então esse peso vai para as outras duas. Criativo abaixo do mínimo de leads não recebe nota. Passe o mouse na nota para ver quanto cada parte contribuiu.
- **Vencedor** = nota 60 ou mais **e** custo por lead igual ou abaixo da média do período. As duas condições juntas: nota alta com lead caro não entra.

### Filtrar os que performaram melhor
Acima dos cards há quatro controles:

- **Mostrar** — todos, só os vencedores, só os candidatos a sair, ou só os que ainda não têm dado suficiente.
- **Tipo** — vídeos, imagens ou os dois.
- **Ordem** — nota, veredito, custo por lead, gasto ou gancho.
- **Ranking** — recorta os **top 3, 5, 10 ou 20** por nota, entre os que sobraram dos outros filtros. Quem não tem nota (volume abaixo do mínimo) fica de fora do recorte.
- **Leads mín.** — o piso para um criativo receber nota. Padrão 3. Subir para 10 ou 20 tira os que parecem bons por sorte de poucos leads.

O botão **Melhores de sempre** faz de uma vez o que você faria em cinco cliques: todas as campanhas, desde o início, só os vencedores, ordenado por nota, top 10. É a lista de quais criativos merecem voltar ao ar ou servir de base para o próximo vídeo. As escolhas ficam guardadas no navegador.

**Posição no ranking.** O selo na miniatura e a coluna `#` da tabela mostram a posição do criativo **na conta inteira**, não na lista filtrada. Então o "top 3 entre vídeos" pode aparecer como #1, #2 e #5 — os três melhores vídeos, com a colocação real de cada um entre todos os criativos. É de propósito: a colocação é uma propriedade do criativo, não do filtro que você escolheu.

**Uma ressalva que o rodapé repete.** O custo por lead depende também do formulário, do público e do leilão da época. Dois criativos que rodaram em meses diferentes não são comparáveis só pela nota — um criativo de setembro que apontava para um formulário com verificação por SMS sai pior que um de outubro sem ela, e a diferença é o formulário, não o criativo. Gancho, retenção e CTR de link medem o criativo em si e atravessam períodos melhor. Quando só um criativo tem leads suficientes no período, não há com quem comparar custo por lead: a nota passa a vir só de gancho e retenção.

A "Leitura" no topo diz em três frases o que importa: se vídeo ou imagem está trazendo lead mais barato, qual é o melhor criativo, e qual está gastando dinheiro sem devolver. Quando um vídeo tem o melhor gancho e outro a melhor retenção, ela sugere o óbvio que ninguém testa: o começo de um com o resto do outro.

**Miniaturas.** O painel procura a foto em quatro lugares, nesta ordem, e para no primeiro que responde: o `thumbnail_url`/`image_url` do criativo; a imagem guardada por *hash* (`act_X/adimages`); a capa do vídeo (`/{video_id}?fields=picture`); e a foto da própria publicação (`full_picture`). Isso cobre imagem simples, vídeo simples, vídeo dentro de `object_story_spec` e Advantage+ com vários ativos. Se mesmo assim um card ficar com o quadradinho cinza, passe o mouse: ele diz se a Meta não devolveu miniatura ou se a URL expirou (as URLs do CDN da Meta valem por algumas horas; o painel refaz a cada 5 minutos).

**Assistir.** Clique na miniatura de um vídeo para assistir ali mesmo, com som e tela cheia; numa imagem, abre a imagem grande. O endereço do arquivo é pedido à Meta só na hora do clique (`/{video_id}?fields=source`), porque ele expira em algumas horas, e fica guardado 20 minutos no servidor. Se a Meta não liberar o arquivo, o painel mostra a **prévia do anúncio** (`/{ad_id}/previews`, o mesmo iframe do Gerenciador — só precisa de `ads_read`), com o vídeo tocando dentro do anúncio. Se nem a prévia vier, a janela mostra *Abrir no Facebook*, *Tentar tocar aqui pelo Facebook* (player oficial do Facebook, só funciona com vídeo público) e, em *Por quê?*, a resposta exata da Meta.

**Para os vídeos tocarem dentro do painel.** Os vídeos de anúncio pertencem à **página** Tower Home Loans, não à conta de anúncios. O token só com `ads_read` enxerga as métricas, mas não o arquivo. Para liberar:

1. business.facebook.com/settings → **Usuários → Usuários do sistema** → o usuário que gerou o `META_ACCESS_TOKEN`.
2. **Atribuir ativos → Páginas → Tower Home Loans** → ligar acesso a **Conteúdo** (ver) → Salvar.
3. No mesmo usuário, **Gerar novo token** no app do painel, marcando `ads_read` (e `ads_management`, se usa a escrita) **mais** `pages_read_engagement` e `pages_show_list`.
4. Na Vercel, troque `META_ACCESS_TOKEN` pelo novo e faça **Redeploy**.

Se a permissão `pages_read_engagement` não aparecer na lista ao gerar o token, adicione-a no app em developers.facebook.com → **Casos de uso / Permissões**.

Com a alteração ligada (3d), cada card tem *Pausar* para o anúncio daquele criativo.

#### Filtros da lista "Leads do período"
Quatro filtros que se combinam: **campanha**, **atendente**, **status** (deletados / sem os deletados / fechados) e **etapa**, mais a busca por nome.

O seletor de etapa é montado a partir dos leads do período, com a contagem de cada uma ao lado — então o próprio dropdown já é um resumo do funil. A ordem é a do pipeline no GoHighLevel (`stageOrder`), não alfabética. Depois das etapas reais vêm quatro que o painel inventa, porque na tabela elas ocupam a coluna Etapa: *Fechado*, *Perdido*, *Deletado* e *Sem etapa*. O valor do filtro é sempre o nome em português; só o rótulo na tela é traduzido, para que trocar de idioma não desligue o filtro.

Trocar o período pode fazer a etapa escolhida deixar de existir — nesse caso o filtro se limpa sozinho, em vez de ficar ligado por baixo mostrando zero resultados.

## Por que o GoHighLevel ficou numa aba separada
Meta e CRM medem coisas diferentes e em ritmos diferentes: a Meta conta o lead na hora em que o formulário é enviado, o CRM conta o que aconteceu com ele depois. Misturar os dois na mesma tela leva a conclusões erradas. Na aba de comparação o bloco do CRM continua existindo por campanha, mas separado por uma linha divisória. Na visão geral da conta não há mais bloco de CRM — ele vive na aba própria.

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
| `GHL_API_TOKEN` | opcional — token do GoHighLevel (funil e receita) |
| `GHL_LOCATION_ID` | opcional — ID da subconta do GoHighLevel |
| `GHL_DISCARD_TAGS` | opcional — tags de contato deletado, separadas por vírgula |
| `GHL_ADVANCED_STAGES` | opcional — trechos do nome das etapas que contam como "avançou" na aba Funil por agente |
| `GHL_CLOSED_STAGES` | opcional — trechos do nome das etapas que contam como "fechou" (oportunidade ganha sempre conta) |
| `GHL_USER_NAMES` | opcional — nomes dos atendentes por ID (`id:Nome,id:Nome`), se o token não tiver users.readonly |
| `GHL_APP_URL` | opcional — endereço do seu GHL para os links "Abrir no GHL" (padrão app.gohighlevel.com) |
| `ALERT_TO`, `CRON_SECRET`, `WHATSAPP_*` | opcionais — resumo diário no WhatsApp, ver 3c |
| `APP_WRITE_PASSWORD` | opcional — liga a alteração de campanhas pelo painel, ver 3d |

4. Deploy. Em ~1 minuto a Vercel devolve um endereço tipo `painel-meta.vercel.app`.
5. Abra o endereço, digite a senha e o painel carrega.

Para dar acesso a outra pessoa, basta passar o endereço e a senha. Para tirar o acesso, troque `APP_PASSWORD` nas variáveis da Vercel e faça *Redeploy*.

## 3b. Ligar o GoHighLevel (funil e receita)

Sem estas duas variáveis o painel funciona normalmente — só não mostra o que aconteceu com os leads depois que entraram.

1. No GoHighLevel, entre na **subconta** da Tower (não na agência).
2. **Settings** → **Private Integrations** → **Create new integration**.
3. Nome: `Painel de campanhas`. Marque os escopos de leitura:
   - `contacts.readonly`
   - `opportunities.readonly`
   - `locations.readonly`
   - `users.readonly` (para mostrar o nome do atendente de cada lead)
4. Crie e **copie o token** (aparece uma vez só).
5. O **Location ID** está em Settings → Business Profile, ou na URL da subconta (`/location/<ID>/`).
6. Cadastre os dois na Vercel como `GHL_API_TOKEN` e `GHL_LOCATION_ID` e faça Redeploy.

### Se aparecer "Usuário xxxxxx" em vez do nome
O token não tem o escopo `users.readonly`. Em Settings → Private Integrations, abra a integração, marque `users.readonly` e salve (não precisa gerar token novo). Se preferir não mexer no token, cadastre `GHL_USER_NAMES` na Vercel com `id:Nome,id:Nome` — os IDs são os que aparecem no painel.

### Contatos deletados
Contatos com tag de descarte entram no funil como **Deletados**, agrupados, com a contagem por tag ao lado. As tags padrão são `deletado`, `deleted`, `out of state` e `sem interesse`; para mudar, cadastre `GHL_DISCARD_TAGS` na Vercel com a lista separada por vírgula. Basta a tag conter o texto (não diferencia maiúsculas).

### Conferência de leads
Qualquer número de contatos no painel (No CRM, oportunidades, fechados, cada etapa do funil, Deletados, atendentes) é clicável e abre uma gaveta lateral com a lista dos contatos por trás daquele número: nome, data, campanha, atendente, situação no pipeline, tags e o botão **Abrir no GHL**, que leva direto ao cadastro. Se o seu GoHighLevel usa domínio próprio, cadastre `GHL_APP_URL` para os links abrirem nele.

### Como o painel liga lead e campanha
Cada contato criado pela integração nativa do Facebook traz a atribuição da origem. O painel lê essa atribuição, pega o ID da campanha (e do conjunto e do anúncio, quando existem) e junta com o gasto do Meta. Contatos sem atribuição aparecem contados à parte, como "sem atribuição".

Se os números vierem zerados, os nomes dos campos de atribuição da sua conta podem ser diferentes. Para conferir, estando logada no painel, abra o console do navegador na página e rode:

```js
fetch('/api/ghl',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({view:'debug',period:{date_preset:'last_30d'}})}).then(r=>r.json()).then(console.log)
```

Isso mostra a atribuição crua dos últimos contatos, sem expor o token. Mande o resultado para ajustar o mapeamento em `lib/ghl.js`.

## 3d. Alterar campanhas pelo painel (pausar, ativar, orçamento)

Por padrão o painel é **só leitura**. Para ele poder mexer nas campanhas, três coisas precisam acontecer — e as três são decisões suas, de propósito:

1. **O token da Meta precisa de mais permissão.** O token de leitura (`ads_read`) não serve. Gere um novo token do usuário do sistema com `ads_management` (e `business_management`), e em *Atribuir ativos* mude a conta Affiliate Marketing de "Ver desempenho" para **"Gerenciar campanhas"**. Troque `META_ACCESS_TOKEN` na Vercel.
2. **Cadastre `APP_WRITE_PASSWORD`** na Vercel, com 8 caracteres ou mais e **diferente** da senha de entrada. Quem só olha o painel não deve conseguir pausar campanha.
3. Redeploy.

Sem `APP_WRITE_PASSWORD`, os botões nem aparecem. Com ela, aparecem:

- Na **comparação**: em cada anúncio e conjunto, *Pausar* / *Ativar*; no cabeçalho da campanha, *Orçamento US$ 132* (abre o campo para o valor novo) e *Pausar* / *Ativar* da campanha inteira.
- Na **Análise**: os itens do plano viram botões — *Pausar agora* ao lado de "Pause Mafe Rent", *Subir para US$ 158* ao lado da recomendação de orçamento.

### O que acontece quando você clica
Abre uma caixa mostrando **exatamente** a mudança (`Mafe Rent: ativo → pausado`, `ESP 043: US$ 132 → US$ 158`), um campo de motivo opcional e o campo da senha de alteração. Nada acontece sem a senha. Depois de aplicar, o painel relê os dados da Meta e mostra o estado real, não o que foi pedido.

Dois avisos aparecem automaticamente:
- **Orçamento acima de 20%**: a caixa avisa que a Meta reinicia a fase de aprendizagem. Você ainda pode confirmar — é aviso, não trava.
- **Pausar a campanha inteira**: avisa que para toda a entrega.

### O que o painel pode e o que não pode alterar
Só duas coisas, por decisão: **status** (ativo/pausado) de campanha, conjunto e anúncio, e **orçamento diário** de campanha e conjunto (entre US$ 1 e US$ 100.000). Qualquer outro campo — segmentação, criativo, lance, nome, formulário — é recusado pelo servidor antes de chegar à Meta. Se um dia precisar de mais, é uma linha em `lib/meta.js`, adicionada de propósito.

### Registro
Cada alteração fica registrada com hora, de/para, motivo e o IP de quem fez, em três lugares: no bloco *Alterações feitas pelo painel* da aba Análise (memória da instância — some quando a Vercel recicla), nos logs da Vercel (permanente enquanto o plano guardar), e no **histórico de atividade do próprio Gerenciador de Anúncios**, que é a fonte definitiva.

Cinco erros de senha de alteração no mesmo IP bloqueiam por 10 minutos.

## 3c. Resumo diário no WhatsApp

Uma vez por dia o servidor roda a mesma análise da aba Análise nas campanhas ativas e manda um resumo curto. Sem configurar nada disso o painel funciona igual — o resumo só não sai.

Na aba **Análise da campanha**, no fim da página, há um bloco *Resumo no WhatsApp* com dois botões: **Ver o que seria enviado** (só mostra o texto) e **Enviar teste agora** (manda de verdade). Use o primeiro antes de configurar, para ver se o conteúdo te serve.

### O que cadastrar sempre
| Nome | Valor |
|---|---|
| `ALERT_TO` | seu número com código do país, ex.: `+1 617 555 0100`. **Só este número recebe** — não há campo de destinatário na tela |
| `CRON_SECRET` | uma frase longa inventada por você; é o que autoriza o agendador a chamar a rota |

### Caminho A — WhatsApp Cloud API (da Meta)
Você já tem portfólio empresarial na Meta, então é o caminho natural.

1. developers.facebook.com → seu app → **Adicionar produto** → WhatsApp.
2. Anote o **ID do número de telefone** (não é o número, é um ID numérico) e gere um **token permanente** (usuário do sistema com a permissão `whatsapp_business_messaging`).
3. Cadastre na Vercel: `WHATSAPP_PROVIDER=meta`, `WHATSAPP_PHONE_ID`, `WHATSAPP_TOKEN`.
4. **O passo que derruba todo mundo:** mensagem iniciada pelo negócio, fora da janela de 24 horas desde a sua última resposta, exige um **modelo aprovado**. Em WhatsApp Manager → Modelos de mensagem, crie um modelo de categoria *Utilidade*, idioma português (Brasil), com o corpo contendo só `{{1}}`. Aprovação costuma sair em minutos. Cadastre o nome dele em `WHATSAPP_TEMPLATE`.
   - Sem modelo, o envio só funciona se você tiver mandado mensagem para o número nas últimas 24h. Serve para testar, não para o dia a dia.

### Caminho B — Twilio
Mais rápido de testar (o sandbox funciona na hora), cobrado por mensagem.

1. Conta em twilio.com → Messaging → Try WhatsApp → siga o código de entrada do sandbox.
2. Cadastre `WHATSAPP_PROVIDER=twilio`, `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` (o número do sandbox).

### Horário
O agendamento está em `vercel.json`: `0 12 * * *`, ou seja, **12h UTC** — 8h da manhã em Massachusetts no horário de verão, 7h fora dele. Para mudar, edite o arquivo e faça Redeploy. No plano gratuito da Vercel o agendador roda **uma vez por dia** e o horário é aproximado; frequência maior exige plano pago.

### O que o resumo traz
Só as campanhas ativas com gasto (até três, da que mais gasta para a que menos gasta), com o veredito, os números do período, até três problemas e a primeira ação recomendada. Campanha sem problema aparece com bolinha verde e uma linha. O texto é sempre em português, independente do idioma escolhido na tela.

## 3e. Relatório diário de ligações (aba CRM)

Na aba **CRM · GoHighLevel**, no topo, há o bloco **Ligações do dia**: um dia por vez, com o seletor de data, os botões de dia anterior/seguinte e "Hoje".

O dia é fechado automaticamente todo dia e vai para o WhatsApp — mesmo caminho do resumo de campanhas, mesmo `CRON_SECRET`, mesmo `ALERT_TO`.

### A pegadinha que define esta parte

**A API pública do GoHighLevel não tem rota de ligações.** O pedido está aberto no fórum de ideias do GHL desde 2023 e nunca foi atendido. O que existe é a exportação de mensagens por localização, e uma ligação é uma mensagem de canal `Call`:

```
GET /conversations/messages/export?locationId=…&channel=Call
    &startDate=…&endDate=…&sortBy=createdAt&sortOrder=asc&limit=1000
```

Isso resolve o dia inteiro em uma ou duas requisições. A alternativa — varrer as conversas e pedir as mensagens de cada uma — custaria umas 200 requisições por dia e não caberia no tempo de uma função da Vercel.

Duas coisas a documentação do GHL **não** diz, e por isso o código negocia em vez de chutar: qual valor do cabeçalho `Version` vale hoje (a doc antiga diz `2021-04-15`, a atual diz `v3`) e em que formato `startDate`/`endDate` são aceitos. O painel tenta as combinações na primeira consulta e guarda a que funcionou.

E há um cuidado que evita número errado com cara de número certo: um parâmetro que a API não entende ela **ignora em silêncio**, devolvendo a localização inteira. Como o pedido é em ordem crescente, a primeira mensagem da primeira página tem de cair dentro do dia; se não cair, aquela combinação é descartada.

### Antes de confiar nos números: "Verificar acesso"

O botão **Verificar acesso** é a primeira coisa a usar depois do deploy. Ele diz, com dado real, se o token alcança as ligações, em que versão, em que formato de data, quantas ligações vieram, quantas têm duração e quantas têm atendente. Não devolve nome, telefone nem conteúdo de mensagem.

Se der erro de permissão: no GHL, em **Settings → Private Integrations**, marque os escopos de **Conversations** e **Conversations/Message** e gere o token de novo. O painel usa o mesmo `GHL_API_TOKEN` do funil — não há variável nova.

### O que o relatório traz

| Número | Como é calculado |
|---|---|
| Ligações | todas as mensagens de canal `Call` do dia |
| Conversas | ligações com **1 minuto ou mais** — a mesma definição da análise do ano |
| Horas ao telefone | soma da duração só das conversas |
| Por atendente | agrupado por `userId`, com o mesmo mapa de nomes do resto da aba |
| Por hora | hora local de Massachusetts, não UTC |
| Tentativas | contatos que passaram de 6 ligações no dia |

A referência de 14% de taxa de conversa, o dia típico de 124 ligações e o limite de 6 tentativas saíram da análise do ano de 2026 (36.039 ligações). Estão todos em `CALL_RULES`, em `lib/callreport.js`: mexer ali muda a tela e a mensagem do WhatsApp juntas.

Três avisos que o painel dá e vale ler:

- **"Dia em andamento"** — hoje ainda vai mudar. O relatório fechado é o do dia anterior.
- **"Os números são um piso"** — a paginação não terminou dentro do tempo. Não é o total do dia.
- **"vieram sem duração"** — sem duração não existe "conversa", e o painel mostra só volume em vez de inventar 0%.

### Horário

O segundo agendamento está em `vercel.json`: `0 11 * * *`, ou seja **11h UTC** — 7h da manhã em Massachusetts no horário de verão. O plano gratuito da Vercel permite **dois** agendamentos, um disparo por dia cada, então o resumo de campanhas das 8h continua intacto.

O relatório é sempre do **dia anterior**, nunca "de agora". O agendador da Vercel atrasa até uma hora, e sempre para frente: calcular o dia a partir do relógio faria o relatório pular ou repetir um dia quando o disparo atrasasse.

Para testar sem mandar mensagem: `/api/cron/calls?key=SEU_CRON_SECRET&dry=1` devolve o texto e o relatório inteiro em JSON. Com `&date=2026-10-19` fecha um dia específico.

## 4. Rodar no seu computador (opcional)

```bash
npm install
cp .env.example .env.local   # preencha os valores
npm run dev                  # abre em http://localhost:3000
```

---

## Idiomas

Os textos ficam todos em `lib/i18n.js`. Português é a língua de origem: as chaves do dicionário são a frase em português exatamente como aparece no código.

- `ES` e `EN` — palavras e frases fixas (títulos, rótulos, colunas, mensagens).
- `PHRASES` — frases com número ou data no meio; `{0}`, `{1}`… são os pedaços variáveis.
- Cada idioma tem também o formato de número, moeda e data: pt-BR mostra `US$ 1.234,56` e `16/09`; es-US e en-US mostram `$1,234.56`, e o inglês inverte a data para `09/16`.

Para acrescentar um idioma, copie o bloco `ES`, traduza os valores e adicione a linha correspondente em `LANGS`. Frase sem tradução aparece em português — nada quebra.

## Estrutura

```
app/
  page.js              tela principal (monta o painel)
  api/cron/alerts/     rota que o agendador da Vercel chama (protegida por CRON_SECRET)
  api/alerts/test/     prévia e envio de teste, atrás da senha do painel
  api/meta/write/      pausar/ativar/orçamento — senha própria, lista fechada de campos
  api/meta/video/      endereço do vídeo de um criativo, pedido na hora de assistir
  login/page.js        tela de senha
  api/meta/route.js    rota que fala com a Graph API
  api/ghl/route.js     rota que fala com o GoHighLevel
  api/ghl/calls/       relatório de ligações de um dia; ?probe=1 é o diagnóstico
  api/cron/calls/      fecha o dia anterior e manda no WhatsApp (CRON_SECRET)
  api/login/route.js   login e logout
  globals.css          estilo do painel
lib/
  meta.js              tradução dos pedidos do painel para a Graph API
  ghl.js               leitura de contatos, oportunidades e pipelines do GoHighLevel
  ghlcalls.js          ligações do GHL pela exportação de mensagens (canal Call) e os helpers de fuso
  callreport.js        as regras do relatório de ligações — tela E WhatsApp, mesmo motor
  calldaily.js         junta busca e motor: é o que a tela e o cron pedem
  dashboard.js         toda a lógica e o HTML do painel
  analysis.js          as regras do diagnóstico — usadas pela tela E pelo resumo
  alerts.js            monta o resumo diário a partir da análise
  whatsapp.js          envio pela Cloud API da Meta ou pelo Twilio
  writegate.js         senha de alteração e freio de tentativas
  changes.js           registro das alterações feitas pelo painel
  i18n.js              textos da interface em português, espanhol e inglês
test/
  analysis.test.mjs    cinco cenários de campanha; roda com `npm test`
  alerts.test.mjs      o resumo de ponta a ponta, sem mandar mensagem de verdade
  write.test.mjs       a escrita: centavos, recusas, senha, freio — sem tocar na Meta
  creatives.test.mjs   agrupamento por criativo, regras de gancho/retenção/veredito e o player
  calls.test.mjs       relatório de ligações: fuso, motor, negociação com o GHL e tradução
middleware.js          bloqueia tudo que não passou pela senha
```

### Quando aparece "não respondeu a tempo"
A Vercel corta a função no limite da conta (10 segundos no plano Hobby, se nada disser o contrário). Uma consulta larga — **todos os criativos, desde o início** — faz dezenas de chamadas em sequência à Graph API e passa disso. O painel cortava no meio e mostrava erro de conexão.

Desde a v21.1:

- As rotas `/api/meta`, `/api/meta/video` e `/api/ghl` declaram `maxDuration = 60`.
- `lib/meta.js` carrega um **orçamento de tempo por pedido** (45 s por padrão, `META_BUDGET_MS`) e um teto por chamada (15 s, `META_CALL_TIMEOUT_MS`). Quando o prazo está acabando, ele para de paginar e para de buscar miniatura e devolve o que já tem, em vez de ser cortado.
- Uma chamada que trava agora vira erro `timeout`, com a mensagem certa na tela: *"A consulta ficou grande demais e passou do tempo. Escolha um período menor ou uma campanha só."*

Se mesmo assim der timeout com "Desde o início", a conta tem histórico demais para uma consulta só — use "Últimos 90 dias" ou filtre por campanha. O orçamento está em variável de ambiente justamente para poder ser afrouxado sem mexer no código.

## Manutenção

- **Trocar a conta de anúncios**: mude `META_AD_ACCOUNT_ID` na Vercel e faça *Redeploy*.
- **Token expirou ou foi revogado**: o painel mostra o aviso na tela; gere um novo token e atualize `META_ACCESS_TOKEN`.
- **Versão da Graph API**: a Meta aposenta versões antigas a cada ~2 anos. Se algum dia aparecer erro de versão, troque `META_GRAPH_VERSION` para a versão atual (ex.: `v24.0`).
- **Atualização dos dados**: a página consulta a API a cada 5 minutos enquanto estiver aberta, e o botão *Atualizar agora* força a consulta.

## Segurança

- O token nunca chega ao navegador: todas as chamadas à Meta acontecem no servidor (`app/api/meta`).
- Todas as rotas, inclusive a API, exigem a senha; sem `APP_PASSWORD` configurada o painel não abre.
- O cookie de sessão guarda só um hash da senha, é `HttpOnly` e dura 30 dias.
- Por padrão o painel só **lê** dados. A alteração de campanhas só existe com `APP_WRITE_PASSWORD` cadastrada, é limitada a status e orçamento diário, pede a senha a cada mudança e fica registrada (ver 3d).
