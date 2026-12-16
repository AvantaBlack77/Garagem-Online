# Garagem Online

Garagem Online em HTML, CSS e JavaScript, sem bibliotecas externas ou etapa de build.

## Páginas

- `index.html`: landing page com galeria interativa de motos e acesso à garagem.
- `home.html`: interface do produto, com pesquisa, guia do veículo, garagem, projetos e comunidade.

## Executar

Para a apresentação, instale o Node.js e rode no terminal da pasta do projeto:

```sh
npm start
```

Abra **http://localhost:3000/home.html#comunidade**. Não é necessário instalar dependências.
Para encerrar o servidor, pressione **Ctrl+C** no terminal.

O formulário envia tipo, comunidade, título e descrição para o servidor local. Cada publicação cria um arquivo
`data/posts/<id>.json` e aparece no início da comunidade. Ao atualizar a página ou reiniciar o
servidor, as postagens são carregadas novamente desses arquivos.

Os 25 arquivos `data/posts/exemplo-*.json` são postagens fictícias versionadas para a
demonstração. O `.gitignore` abre uma exceção para esses exemplos; os JSONs gerados pelo
formulário continuam apenas no computador.

O Live Server também exibe o site, mas a publicação de arquivos requer o servidor Node acima.
Os módulos JavaScript precisam de HTTP; abrir o HTML por duplo clique não carrega os módulos.

No GitHub Pages, publique a branch `main` e a pasta `/ (root)` em **Settings > Pages**.
Nessa versão estática, os exemplos aparecem e o botão de publicar fica desativado, com uma
orientação para abrir o servidor local. O GitHub Pages não executa o `server.mjs`.

## Roteiro da demonstração técnica

1. Execute `npm start` e abra a seção Comunidade.
2. Clique em **Criar postagem**, escolha tipo e comunidade, preencha título e descrição e publique.
3. Mostre o cartão que apareceu no início da lista.
4. Abra a pasta `data/posts` no VS Code e mostre o arquivo JSON criado.
5. Atualize a página para mostrar que a postagem continua salva.
6. Clique em Curtir ou Marcar como útil, envie um comentário e mostre os campos atualizados
   no mesmo JSON. Recarregue a página para confirmar a persistência.

Explique o fluxo em quatro partes:

- **HTML (`home.html`):** o formulário coleta tipo, comunidade, título e descrição.
- **Navegador (`assets/js/components/community.js`):** `preventDefault()` evita recarregar a
  página; `fetch()` envia um `POST` com `JSON.stringify()` para `/api/posts`.
- **Node (`server.mjs`):** `JSON.parse()` lê os dados; o servidor valida os campos e usa
  `writeFile()` para salvar um JSON com identificador, título, descrição e data. A resposta
  tem status `201`, que indica criação. O `GET /api/posts` lê os arquivos e retorna a lista.
- **DOM (`community.js` e `assets/js/core/ui.js`):** o JavaScript clona um `<template>`, preenche
  os textos com `textContent` e insere o cartão com `prepend()`. Na abertura da página,
  outro `fetch()` busca as postagens salvas usando `GET`.

Uma fala de apoio: “O formulário coleta os dados. O navegador envia um JSON por HTTP.
O Node salva esse conteúdo em um arquivo e devolve a postagem criada. O JavaScript usa
essa resposta para preencher um cartão e inseri-lo na página pelo DOM.”

O servidor usa apenas módulos nativos do Node e escuta somente neste computador. É uma
demonstração local: não há login, banco de dados, edição ou exclusão pela interface.
Para remover uma postagem de ensaio, apague apenas o JSON correspondente em `data/posts`
e atualize a página.

### Interações no mesmo arquivo

- `POST /api/posts`: cria a postagem com `author`, `initials`, `tag`, `community`, `title`,
  `description`, `createdAt`, `likes: 0`, `useful: 0` e `comments: []`.
- `POST /api/posts/:id/likes`: acrescenta uma curtida.
- `POST /api/posts/:id/useful`: acrescenta uma marcação de útil.
- `POST /api/posts/:id/comments`: recebe `{ "text": "Comentário" }` e adiciona
  um comentário com identificador e data ao array `comments`.

Novas postagens e comentários recebem automaticamente o autor `Usuario`. Não há campos de
nome nos formulários. Tipo e comunidade ficam lado a lado em telas largas.

As interações leem o arquivo, alteram os dados e gravam o JSON novamente. A resposta atualiza
os contadores e comentários no DOM. As gravações de interações são sequenciais; um arquivo
temporário é renomeado ao concluir a gravação para evitar leituras de JSON incompleto.
Arquivos antigos recebem os campos ausentes ao serem lidos, sem apagar conteúdo existente.

Nesta demonstração, cada clique acrescenta uma reação. Não há identificação de usuário,
limite de uma reação por pessoa ou opção de desfazer. No GitHub Pages, as interações ficam
desativadas porque dependem do servidor Node local.

## Formatação

O padrão está em `.prettierrc.json` e `.editorconfig`: indentação com 2 espaços, linhas de até 100 caracteres como referência e atributos HTML separados por linha.

No VS Code, instale a extensão **Prettier** recomendada pelo projeto. A formatação ao salvar já está configurada em `.vscode/settings.json`.

## Organização

```text
assets/
  css/
    base.css           # importa os estilos compartilhados
    core/              # variáveis de tema e estilos básicos
    components/        # botões, painéis, formulários, guia etc.
    pages/             # layout específico de cada página
  js/
    core/              # funções de interface e armazenamento
    data/              # modelos, publicações e projetos de exemplo
    components/        # uma função por componente
    pages/             # inicialização da landing page e da home
  images/              # fotografias e ícones
```

A camada de interface é pequena: templates HTML nativos são clonados com `template()` e preenchidos como texto com `fill()`. Ícones, botões e painéis compartilham estilos e utilitários. Os arquivos de página apenas inicializam os componentes; não há roteador, compilação ou framework externo.

O `home.html` contém os cinco painéis. O menu lateral alterna o painel visível pelo endereço
(`#inicio`, `#guia`, `#garagem`, `#projetos`, `#comunidade`), sem carregar outra página.

- **Visão geral:** resumos e atalhos para os outros painéis.
- **Guia do veículo:** uma aula selecionada, com capa local e player YouTube ao abrir,
  descrição, ações visuais e seis aulas organizadas em módulos ao lado. O vídeo online é
  uma apresentação da CG Titan pelo canal Honda Motos Brasil, não um manual técnico de
  um ano específico. Os módulos usam `<details>`; um filtro curto em `js/pages/home.js`
  pesquisa os textos. Os demais botões de aula e progresso são demonstrativos.
- **Minha garagem:** lista de dois veículos e ficha da CG Titan selecionada, com fotografia
  correspondente ao modelo, quilometragem e histórico coerentes. Adicionar veículo,
  editar, atualizar km e registrar serviço são ações visuais, sem gravação.
- **Projetos:** resumo do projeto e quadro de tarefas por etapa, com ações demonstrativas.
- **Comunidade:** feed e comunidades ao lado. O botão Criar postagem abre uma janela
  nativa `<dialog>` com o formulário funcional. Ao publicar, o JSON é gravado, a janela
  fecha e o novo cartão aparece no início do feed com data e comunidade/modelo da moto.
  Cancelar fecha o formulário sem publicar. Curtir, comentar e marcar como útil gravam as
  interações no JSON da postagem e continuam disponíveis após atualizar a página.

A lateral filtra as publicações por CG 160, Biz 125, Pop 110i, Bros 160, Factor 150 ou NMax.
A opção inicial é sempre Todas as comunidades, sem guardar a seleção entre recarregamentos.
As contagens vêm das postagens carregadas. O feed filtra primeiro e exibe até oito publicações
por página, com Anterior, Próxima e números de página. Mudar o filtro volta à primeira página.
Criar postagem preenche a comunidade selecionada; ao publicar, a lista e as contagens são
atualizadas, voltando à primeira página para mostrar a nova publicação.

Os estilos dos novos painéis ficam em `assets/css/pages/home.css`, reutilizando botões,
painéis e campos compartilhados. A lista em `assets/js/data/communities.js` é compartilhada
pelo filtro, pelo formulário e pela validação do Node. Não há bibliotecas externas.

A marca usa a imagem fornecida pelo projeto, com um recorte visual da moto
em CSS. O arquivo original permanece intacto em `assets/images/garagem-online-logo.jpeg`.

Guia, garagem e projetos usam dados fixos para a demonstração. Os dados anteriores em
`localStorage` são preservados, mas não alimentam essas fichas. Não há login nem sincronização
entre dispositivos. Consulte o manual da moto para especificações técnicas.

Os estilos responsivos de cada componente ficam no seu próprio arquivo; `css/pages/` concentra o layout das páginas.
