# Garagem Online

Site em HTML, CSS e JavaScript, com servidor local em Node.js e sem dependências de execução.

## Executar

Instale o Node.js 22 ou superior e execute na pasta do projeto:

```sh
npm start
```

Abra **http://localhost:3000**. Não é necessário instalar pacotes.
A comunidade fica em **http://localhost:3000/pages/comunidade.html**.
Para encerrar o servidor, pressione **Ctrl+C**.

## Páginas

- `index.html`: apresentação e galeria de fotos.
- `pages/inicio.html`: visão geral e atalhos.
- `pages/guia.html`: aula em vídeo, módulos e pesquisa de conteúdos.
- `pages/garagem.html`: veículos, ficha da moto e histórico de serviços.
- `pages/projetos.html`: resumo do projeto e quadro de tarefas.
- `pages/comunidade.html`: publicações, filtros, paginação e formulário.

Cada painel tem seu próprio HTML. O menu usa links entre as páginas e marca a página atual
com `aria-current="page"`. Os painéis podem ser abertos diretamente e não dependem de hashes.
O menu lateral e o cabeçalho ficam no HTML de cada página para que os links funcionem sem JavaScript.

## Organização

```text
index.html
pages/                 # um HTML por painel
assets/
  css/
    base.css           # estilos compartilhados
    core/              # tema e estilos básicos
    components/        # menu, formulários, guia, garagem, projetos e comunidade
    pages/             # layout comum do painel, visão geral e apresentação
  js/
    core/              # interface, requisições e normalização de postagens
    components/        # menu móvel, galeria, pesquisa do guia e comunidade
    data/              # comunidades e exemplos estáticos
    pages/             # inicialização das páginas
  images/              # fotos, marca e ícones
server.mjs             # arquivos estáticos e API local
data/posts/            # um JSON por postagem
tests/                 # verificação das páginas e da API
```

As páginas compartilham o tema e os componentes básicos. Cada uma carrega apenas seus estilos
e scripts: formulário e feed ficam na comunidade; a pesquisa de aulas fica no guia.
A interface usa `<template>` para os cartões e preenche textos com `textContent`.

## Publicações e interações

O formulário envia tipo, comunidade, título e descrição à API. O servidor valida os campos,
cria um identificador e salva a postagem em `data/posts/<id>.json`.
Curtidas, marcações de útil e comentários atualizam esse mesmo arquivo.
As postagens e interações continuam disponíveis após atualizar a página ou reiniciar o servidor.

| Rota                           | Função                                                     |
| ------------------------------ | ---------------------------------------------------------- |
| `GET /api/posts`               | Lista as postagens, das mais recentes para as mais antigas |
| `POST /api/posts`              | Cria uma postagem                                          |
| `POST /api/posts/:id/likes`    | Acrescenta uma curtida                                     |
| `POST /api/posts/:id/useful`   | Acrescenta uma marcação de útil                            |
| `POST /api/posts/:id/comments` | Adiciona um comentário com `{ "text": "Comentário" }`      |

O fluxo passa pelo formulário em `pages/comunidade.html`, pelo componente
`assets/js/components/community.js` e pelo servidor em `server.mjs`.
As requisições JSON usam `assets/js/core/api.js`. Os valores padrão das postagens ficam em
`assets/js/core/posts.js`, compartilhado pelo navegador e pelo servidor.

As gravações de interações passam por uma fila para preservar os contadores e comentários.
Cada atualização grava um arquivo temporário e o renomeia ao terminar, evitando leituras de
JSON incompleto. Postagens antigas recebem os campos ausentes ao serem lidas.

Os 25 arquivos `exemplo-*.json` são dados fictícios versionados. As publicações criadas pelo
formulário ficam apenas no computador, conforme o `.gitignore`.
Para remover uma publicação de ensaio, apague somente seu JSON e atualize a página.

## Versão estática

O site também funciona pelo Live Server e pelo GitHub Pages. No GitHub, publique a branch
`main`, pasta `/ (root)`, em **Settings > Pages**.

Esses ambientes não executam o servidor Node. A comunidade mostra os exemplos de
`assets/js/data/posts.js` e desativa publicação e interações. Para gravar dados, use `npm start`.
Os módulos JavaScript precisam de HTTP; abrir o HTML por duplo clique não carrega os módulos.

## Limites da demonstração

Guia, garagem e projetos usam conteúdo fixo. Os botões de edição, troca de veículo,
progresso e tarefas são demonstrativos. A pesquisa do guia filtra as seis aulas.
O vídeo é uma apresentação da CG Titan pelo canal Honda Motos Brasil.

Não há login, banco de dados, edição ou exclusão pela interface. Novas publicações e
comentários usam o autor `Usuario`. Cada clique acrescenta uma reação; não há limite por
pessoa nem opção de desfazer. O servidor escuta somente neste computador.

## Formatação e verificação

O padrão está em `.prettierrc.json` e `.editorconfig`: dois espaços, finais de linha LF e
largura de referência de 100 caracteres. Tags curtas ficam na mesma linha; tags longas são
quebradas automaticamente. O VS Code está configurado para formatar ao salvar com Prettier.

Para verificar as páginas e o fluxo da API:

```sh
npm test
```

Os testes usam uma cópia temporária dos arquivos e não alteram as postagens do projeto.
