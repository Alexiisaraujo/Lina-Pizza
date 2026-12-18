# LINA PIZZA — site e painel

Site institucional em português brasileiro para a fábrica de pizzetas congeladas LINA PIZZA, em Curitiba - PR.

## Publicar no Git

Todos os arquivos deste pacote estão na raiz, sem pastas. Basta extrair o ZIP e enviar todos os arquivos para o repositório.

## Arquivos principais

- `index.html`: site público.
- `style.css`: identidade visual e responsividade do site.
- `script.js`: menu, WhatsApp, animações e leitura das configurações.
- `admin.html`: painel administrativo.
- `admin.css`: estilos do painel.
- `admin.js`: gestão de conteúdo, tema, visibilidade, produtos adicionais e backup.
- `supabase-config.js`: URL e chave pública anon do Supabase.
- `schema.sql`: tabela de configuração do site.
- `logo.png`: logotipo carregado diretamente pelo HTML/JavaScript; pode ser trocado por outro arquivo mantendo o nome ou alterando o caminho no código.
- `pizzetas.jpg`, `pizzeta-mussarela.jpg`, `pizzeta-linguica.jpg`: fotos ilustrativas de pizzetas individuais de tamanho mini.

## Dados comerciais incluídos

- Pizzetas de mussarela e linguiça.
- 12 cm e 80 g por unidade.
- Pacotes com 5 unidades.
- R$ 6,00 por unidade; R$ 5,00 por unidade em pedidos a partir de 25 unidades (o pacote fechado de 5 torna 25 a primeira quantidade acima de 20).
- Pedidos todos os dias; entregas às quintas-feiras ou retirada combinada.
- Conservação congelada por até 30 dias.
- Pagamento por PIX, dinheiro ou transferência.
- WhatsApp: 55 41 9 8540-6475.

## Programa de revendedores

A comunicação explica o modelo solicitado: a pessoa divulga e reúne os pedidos dos clientes, encomenda apenas a quantidade já vendida, retira na fábrica e paga na retirada. Assim não precisa comprar estoque antecipadamente. Combine diretamente disponibilidade, retirada e condições comerciais antes de iniciar.

## Logo e imagens

O logotipo é referenciado pelo código (`logo.png`) e também pode ser substituído por uma URL no painel. As imagens de produto são fotos ilustrativas de pizzetas pequenas; substitua-as por fotos reais da produção quando estiverem disponíveis.

## Configurar Supabase (opcional, para sincronizar o painel)

1. Crie um projeto Supabase.
2. Execute `schema.sql` no SQL Editor.
3. Preencha `url` e `anonKey` em `supabase-config.js` com a URL do projeto e a chave pública anon.
4. Nunca coloque a chave `service_role` no navegador.
5. Crie um usuário administrativo no Supabase Auth. As políticas da tabela devem permitir leitura pública e escrita apenas para usuários autenticados; revise RLS antes de publicar.

Sem Supabase, o painel pode ser aberto em modo de demonstração local. Nesse modo, as alterações ficam apenas naquele navegador e não constituem autenticação segura.

## Observação sobre a história

O texto de marca foi escrito a partir das informações fornecidas: origem argentina, chegada a Curitiba com uma mala e muitos sonhos, experiência com pizzetas e homenagem à mãe pelo nome LINA. Revise qualquer detalhe autobiográfico antes da publicação final.


## Atualização visual

A versão atual usa identidade visual escura com detalhes dourados, logotipo premium em `logo.png`, seção de parceria para novos revendedores antes da história e uma seção final que reúne a chegada da família argentina a Curitiba com a homenagem à mãe que inspirou o nome LINA.

Todos os arquivos do pacote ficam na raiz do ZIP para facilitar o envio ao GitHub.
