# LINA PIZZA — site, painel e Firebase

Site institucional em português brasileiro para a fábrica de pizzetas congeladas LINA PIZZA, em Curitiba - PR.

## Publicar no Git

Todos os arquivos deste pacote ficam diretamente na raiz, sem pastas internas. Extraia o ZIP e envie todos os arquivos para o repositório GitHub.

## Arquivos principais

- `index.html`: site público.
- `style.css`: identidade visual escura e responsiva.
- `script.js`: leitura pública do Firestore, links de WhatsApp, menu e animações.
- `admin.html`: painel protegido.
- `admin.css`: estilos do painel.
- `admin.js`: autenticação, gestão de conteúdo, visibilidade, produtos extras e backup.
- `firebase-config.js`: configuração pública e inicialização do Firebase.
- `firestore.rules`: regras de segurança do Cloud Firestore; personalize o e-mail do administrador antes de publicar.
- `logo.png`: logotipo da marca.
- `pizzetas.jpg`, `pizzeta-mussarela.jpg`, `pizzeta-linguica.jpg`: imagens ilustrativas de pizzetas individuais.

## Estrutura comercial da página

A página agora prioriza empresas: cafeterias, cafés, bares, botecos, restaurantes, lanchonetes, mercados e lojas de conveniência. Os botões dessa área abrem o WhatsApp com uma mensagem específica para compra no atacado. Depois da apresentação comercial e dos produtos aparece a parceria para empreendedores, com outra mensagem pronta para quem deseja revender.

## Conectar e ativar Firebase

A configuração do seu aplicativo web já está inserida em `firebase-config.js` com os dados que você enviou para o projeto `lina-pizza`. A configuração web (incluindo `apiKey`) identifica o projeto e não é uma senha. A segurança real deve ser aplicada no Authentication e nas regras do Firestore.

1. Abra o [Firebase Console](https://console.firebase.google.com/) e selecione o projeto `lina-pizza`.
2. Em **Authentication → Sign-in method**, ative **E-mail/senha**.
3. Em **Authentication → Users**, crie manualmente o usuário administrador com seu e-mail e uma senha forte. O site não oferece cadastro público.
4. Em **Firestore Database**, crie o banco de dados (se ainda não existir).
5. Abra `firestore.rules` e substitua `COLOQUE_SEU_EMAIL_ADMIN_AQUI` pelo e-mail exato da conta administradora criada no passo 3.
6. Publique essas regras na aba **Rules** do Firestore. Elas permitem leitura pública apenas do documento de configuração do site e escrita apenas ao administrador cujo e-mail foi indicado.
7. Publique os arquivos no GitHub Pages ou em sua hospedagem. Como usamos módulos JavaScript, teste pelo endereço publicado ou por um servidor local, não abrindo `index.html` diretamente como `file://`.
8. Acesse `admin.html`, entre com o usuário criado e salve uma alteração. O site público lê automaticamente o documento `siteConfig/public` no Firestore.

### Importante sobre segurança

- Não compartilhe a senha do administrador.
- Não adicione usuários extras ao Authentication sem atualizar e revisar as regras.
- Restrinja a chave de API do Google/Firebase por domínios HTTP autorizados no Google Cloud Console quando o domínio de produção estiver definido.
- Nunca coloque credenciais privadas ou chaves de servidor no JavaScript do navegador.
- O arquivo `firestore.rules` é essencial. Sem publicá-lo, o acesso ao banco pode ficar bloqueado ou excessivamente aberto conforme as regras padrão do projeto.

## Dados comerciais incluídos

- Pizzetas de mussarela e linguiça; 12 cm e 80 g por unidade.
- Pacotes com 5 unidades.
- R$ 6,00 por unidade; R$ 5,00 por unidade a partir de 25 unidades.
- Pedidos todos os dias; entregas às quintas-feiras ou retirada combinada.
- Conservação congelada por até 30 dias.
- Pagamento por PIX, dinheiro ou transferência.
- WhatsApp: 55 41 9 8540-6475.

## Mensagens prontas do WhatsApp

- Empresas: solicita catálogo, preços e condições para compra no atacado.
- Empreendedores: pergunta como funciona vender primeiro, fazer o pedido, retirar e pagar na retirada.

A parceria para revendedores deve ser iniciada somente após combinar disponibilidade, retirada e condições comerciais com cada pessoa.

## História da marca

O texto foi escrito a partir das informações fornecidas: origem argentina, chegada a Curitiba com uma mala e muitos sonhos, e homenagem à mãe pelo nome LINA. Revise os detalhes autobiográficos antes da publicação final.


## Correções do painel e Vercel

- Acesse o administrador em `https://lina-pizza.vercel.app/admin`.
- O arquivo `vercel.json` encaminha `/admin` para `admin.html`.
- `admin.html` usa `<base href="/">` e caminhos absolutos para que CSS, imagens e módulos Firebase carreguem corretamente na rota sem extensão.
- O atributo HTML `hidden` agora é respeitado pelo CSS. Isso evita que a tela de login e o painel apareçam juntos por conflito entre `display:grid` e `hidden`.
- O painel mostra mensagens mais claras para erros de autenticação, domínio não autorizado e regras do Firestore.
- O botão de salvar indica quando está publicando e impede envios duplicados.
- Antes de publicar as regras, substitua `SUBSTITUA_PELO_EMAIL_ADMIN` pelo e-mail exato do usuário administrador do Firebase Authentication.
- Em Firebase Authentication > Settings > Authorized domains, confirme `lina-pizza.vercel.app`.
- No Vercel, publique todos os arquivos na raiz do repositório. Não é necessário configurar Build Command para este site estático.
