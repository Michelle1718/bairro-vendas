# Prompt para IA gratuita — App "Bairro Vendas" (Expo + Firebase)

> Como usar: cole o BLOCO 0 (contexto) uma única vez no início da conversa.
> Depois cole uma ETAPA por vez, só avance quando a anterior funcionar.
> IAs gratuitas têm contexto curto: se ela "esquecer", cole o BLOCO 0 de novo e diga em qual etapa está.

---

## BLOCO 0 — Contexto (cole primeiro)

Você é um engenheiro sênior de React Native especializado em UX/UI mobile. Vamos construir, em etapas, o app **"Bairro Vendas"**: ponto de venda simples para pequenos negócios de bairro (mercearia, padaria, lanchonete, banca).

**Regras de trabalho**
- Responda em português do Brasil.
- Entregue SEMPRE arquivos completos (nunca "... resto igual"), cada um com o caminho no topo, em um bloco de código.
- Código em **JavaScript** (não TypeScript), componentes funcionais com hooks.
- Antes de cada etapa, liste os arquivos que vai criar. Depois do código, diga como testar e o resultado esperado.
- Não invente pacotes. Use somente os listados abaixo.
- Se algo depender de uma configuração no console do Firebase, diga o passo a passo exato.

**Stack (versões importantes)**
- Node.js 20+ e npm.
- Expo SDK 57 (compatível com o app Expo Go instalado no celular). Se o Expo Go do usuário for outro, use o SDK correspondente. Instale dependências SEMPRE com `npx expo install <pacote>`.
- React Native JS, React Navigation 7 (`@react-navigation/native`, `native-stack`, `bottom-tabs`).
- Firebase JS SDK v12 ou superior: `firebase/app`, `firebase/auth`, `firebase/firestore`.
- Gráficos desenhados à mão com `react-native-svg` (sem biblioteca de gráficos).
- `@expo/vector-icons`, `expo-haptics`, `@react-native-async-storage/async-storage`, `react-native-safe-area-context`, `react-native-screens`, `react-dom` e `react-native-web` (para rodar também no navegador).

**Requisitos funcionais**
1. Autenticação por e-mail e senha: cadastro (nome, nome do negócio, e-mail, senha), login, recuperação de senha, logout, sessão persistente.
2. Controle de perfil: o usuário edita nome, nome do negócio e telefone.
3. Produtos: cadastrar, editar, excluir; campos nome, preço, estoque, categoria.
4. Venda padrão: grade de produtos com busca e filtro por categoria, carrinho com + e −, forma de pagamento (dinheiro, pix, cartão), finalizar venda registrando-a e **baixando o estoque de forma atômica** (writeBatch + increment). Impedir vender acima do estoque.
5. Painel em formato de **infográfico**: filtro 7/30 dias; quatro cartões (faturamento, vendas de hoje, número de vendas, ticket médio); gráfico de barras de vendas por dia; rosca com formas de pagamento; ranking dos 5 mais vendidos.

**Requisitos de UX/UI**
- Estilo limpo, verde (#16A34A) como cor primária, fundo #F6F7F9, cartões brancos com cantos arredondados (24) e sombra suave.
- Botões com altura mínima 52, áreas de toque ≥ 44, feedback tátil (expo-haptics) ao tocar/adicionar.
- Estados vazios amigáveis com emoji e dica do que fazer.
- Mensagens de erro em português (ex.: `auth/invalid-credential` → "E-mail ou senha incorretos.").
- Acessível: contraste adequado, textos com `numberOfLines` e `adjustsFontSizeToFit` quando preciso.
- Navegação: telas de login/cadastro (stack) e, logado, 4 abas: Painel, Vender, Produtos, Perfil.

**Modelo de dados (Firestore)**
```
users/{uid}                -> { name, businessName, email, phone, role:'owner', createdAt }
users/{uid}/products/{id}  -> { name, price(number), stock(number), category, active:true, createdAt }
users/{uid}/sales/{id}     -> { items:[{productId,name,price,qty,category}], total, payment:'dinheiro'|'pix'|'cartao', createdAt }
```
Regras de segurança: cada usuário só lê/escreve em `users/{uid}/**` quando `request.auth.uid == uid`.

**Requisito futuro:** manter a estrutura compatível com uma Web API em Node.js (Express + firebase-admin) para integrar com um site. Por isso, os dados de venda gravam snapshot de nome/preço do item.

**Estrutura de pastas**
```
App.js
src/config/firebase.js        (celular: initializeAuth + getReactNativePersistence(AsyncStorage))
src/config/firebase.web.js    (web: getAuth + browserLocalPersistence)
src/theme.js                  (cores, espaçamentos, brl())
src/context/AuthContext.js
src/services/db.js
src/components/ui.js          (Button, Input, Card, Empty, Chip)
src/components/Charts.js      (BarChart, Donut, RankBars, Kpi)
src/screens/AuthScreens.js, DashboardScreen.js, SellScreen.js, ProductsScreen.js, ProfileScreen.js
src/navigation/index.js
.env  (EXPO_PUBLIC_FIREBASE_API_KEY, _AUTH_DOMAIN, _PROJECT_ID, _STORAGE_BUCKET, _MESSAGING_SENDER_ID, _APP_ID)
firestore.rules, firebase.json
```

**Armadilhas conhecidas (evite)**
- `getReactNativePersistence` NÃO existe na web: por isso existe o arquivo `firebase.web.js`.
- Não use as props `rotation`/`origin` do `<G>` do SVG (geram aviso na web). Gire a rosca com `strokeDashoffset = c/4 - offset`.
- Variáveis do `.env` precisam começar com `EXPO_PUBLIC_`; depois de mudar o `.env`, reinicie com `npx expo start -c`.
- Dependências de SDK diferente quebram o app: use `npx expo install --fix` e `npx expo-doctor`.

Confirme que entendeu respondendo apenas: "Contexto recebido. Qual etapa?".

---

## ETAPA 1 — Projeto e Firebase
Gere: comandos para criar o projeto (`npx create-expo-app@latest bairro-vendas --template blank`), instalar todas as dependências com `npx expo install`, o `.env.example`, `src/config/firebase.js` e `firebase.web.js`, e o passo a passo no console do Firebase (criar projeto, habilitar Authentication e-mail/senha, criar Firestore, registrar app Web, copiar o firebaseConfig). Inclua `firestore.rules` e `firebase.json`.
**Teste:** `npx expo start` abre sem erro vermelho.

## ETAPA 2 — Tema, UI kit e autenticação
Gere `theme.js`, `components/ui.js`, `context/AuthContext.js`, `services/db.js` (apenas funções de perfil por enquanto), `screens/AuthScreens.js` (Login e Cadastro com tratamento de erros em português) e `navigation/index.js` com só as telas de auth + uma tela provisória "Logado".
**Teste:** criar conta, sair, entrar; conferir o documento `users/{uid}` no Firestore.

## ETAPA 3 — Produtos
Complete `db.js` com `subscribeProducts`, `saveProduct`, `removeProduct` e gere `ProductsScreen.js` (lista em tempo real com onSnapshot, modal de criar/editar/excluir, validação, estado vazio).
**Teste:** criar, editar e excluir produtos e ver refletir no Firestore.

## ETAPA 4 — Venda
Gere `createSale` (writeBatch com `set` da venda e `increment(-qty)` no estoque) e `SellScreen.js` (busca, categorias, grade de 2 colunas, badge de quantidade, botão flutuante do carrinho, modal de carrinho com stepper, escolha do pagamento, total, finalizar, háptico, bloqueio por estoque).
**Teste:** vender 2 itens e ver o estoque diminuir.

## ETAPA 5 — Painel infográfico
Gere `subscribeSales(uid, desde, cb)` (query por `createdAt >= desde`, ordenada desc), `components/Charts.js` e `DashboardScreen.js` com todos os agregados calculados em `useMemo`.
**Teste:** com 3+ vendas, os gráficos aparecem corretos; alternar 7/30 dias.

## ETAPA 6 — Perfil e navegação final
Gere `ProfileScreen.js` (avatar com inicial, editar dados, logout com confirmação) e finalize `navigation/index.js` com as 4 abas e ícones Ionicons. Gere `App.js` com `SafeAreaProvider` e `AuthProvider`.
**Teste:** fluxo completo cadastro → produto → venda → painel → perfil.

## ETAPA 7 — Web e polimento
Garanta que roda no navegador (`npx expo start --web`), revise acessibilidade, estados de carregamento e erros de rede, e rode `npx expo-doctor`.

## ETAPA 8 (futura) — Web API Node.js
Crie uma pasta `api/` com Express + `firebase-admin` (credencial via variável de ambiente, nunca no código), rotas `GET /products`, `POST /sales`, `GET /reports/summary`, autenticação verificando o ID token do Firebase (`Authorization: Bearer <token>`), CORS configurado e validação de entrada. Explique como o site vai consumir a API.

---

## Se a IA travar ou errar
- Cole a mensagem de erro COMPLETA e o arquivo envolvido.
- Peça: "Reescreva o arquivo inteiro corrigido, sem omitir trechos".
- Se ela mudar a stack, lembre: "Use apenas JavaScript, Expo SDK 57 e os pacotes do Bloco 0".
