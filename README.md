# Bairro Vendas

Aplicativo de ponto de venda para pequenos negócios, feito com Expo, React Native e Firebase. Permite cadastrar produtos, registrar vendas com validação e baixa de estoque, acompanhar resultados e editar o perfil.

O painel usa uma identidade visual amarela e oferece modo escuro, alternável em **Perfil > Aparência**. A preferência fica salva no dispositivo.

## Requisitos

- Node.js 20 ou superior e npm
- Uma conta Google para criar o projeto no Firebase
- Expo Go no celular, se quiser testar no dispositivo

## Instalação e ativação

1. Abra um terminal nesta pasta e instale as dependências:

   ```bash
   npm install
   ```

2. Crie e configure um projeto no [Firebase Console](https://console.firebase.google.com/):
   - Crie um projeto e, em **Configurações do projeto > Seus apps**, adicione um app **Web**.
   - Copie os valores da configuração do Firebase.
   - Em **Authentication > Sign-in method**, habilite **E-mail/senha**.
   - Em **Firestore Database**, crie um banco de dados.
   - Na aba **Regras** do Firestore, publique o conteúdo do arquivo `firestore.rules`. As regras limitam o acesso de cada conta aos próprios dados.

3. Se o arquivo `.env` ainda não existir, crie-o a partir do exemplo. No PowerShell, use:

   ```powershell
   if (!(Test-Path .env)) { Copy-Item .env.example .env }
   ```

   Preencha no `.env` os valores obtidos no Firebase. As credenciais deste projeto já estão configuradas no `.env` local; esse arquivo não é compartilhado pelo controle de versão.

   | Variável | Campo da configuração Firebase |
   | --- | --- |
   | `EXPO_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
   | `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `EXPO_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
   | `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `EXPO_PUBLIC_FIREBASE_APP_ID` | `appId` |

4. Inicie o Expo:

   ```bash
   npx expo start -c
   ```

   - **Celular:** escaneie o QR code com o Expo Go.
   - **Navegador:** pressione `w` no terminal ou execute `npm run web`.
   - **Emulador Android:** execute `npm run android` com um emulador aberto.

Depois de alterar o `.env`, pare e reinicie o Expo com `npx expo start -c` para carregar as novas configurações.

## Publicar a versão Web no Firebase Hosting

O projeto já está configurado para publicar no Hosting do Firebase `bairro-vendas-5e07d`. No terminal, na pasta do projeto:

1. Instale a CLI do Firebase, se ainda não estiver instalada:

   ```bash
   npm install -g firebase-tools
   ```

2. Entre na conta Google que tem acesso ao projeto:

   ```bash
   firebase login
   ```

3. Gere os arquivos estáticos da versão Web e publique:

   ```bash
   npx expo export --platform web
   firebase deploy --only hosting
   ```

O site ficará disponível em `https://bairro-vendas-5e07d.web.app`. O comando `firebase init` não é necessário: a configuração do Hosting já está em `firebase.json`.

## Primeiro uso

1. Crie sua conta com nome, nome do negócio, e-mail e senha.
2. Abra **Produtos** e cadastre os itens e quantidades disponíveis.
3. Em **Vender**, adicione os produtos ao carrinho, escolha a forma de pagamento e finalize a venda.
4. Consulte os gráficos e indicadores em **Painel** e atualize seus dados em **Perfil**.

As vendas são gravadas no Firestore e o estoque é validado e atualizado junto com a venda em uma única transação. O login permanece salvo no dispositivo ou navegador.

## Solução de problemas

- **A tela pede para conectar o Firebase:** confira se os seis valores estão preenchidos no `.env` e reinicie com `npx expo start -c`.
- **Não consegue entrar ou criar conta:** confirme que o provedor **E-mail/senha** está habilitado em Authentication.
- **Acesso negado ao salvar ou carregar dados:** publique as regras de `firestore.rules` no Firestore e confirme que está usando a conta autenticada correta.
- **O navegador não carrega:** use `npm run web`; a configuração web do Firebase é carregada separadamente da configuração para celular.

O arquivo `.env` contém a configuração do seu projeto e não deve ser enviado ao controle de versão. As regras do Firestore são a proteção de acesso aos dados; não as substitua por regras abertas em produção.
