# Garagem Digital

Garagem Digital em HTML, CSS e JavaScript, sem bibliotecas externas ou etapa de build.

## Páginas

- `index.html`: landing page com galeria interativa de motos e acesso à garagem.
- `home.html`: interface do produto, com pesquisa, guia do veículo, garagem, projetos e comunidade.

## Executar

Use um servidor local, como o **Live Server** do VS Code, e abra `index.html` ou `home.html`.
Os módulos JavaScript precisam de HTTP; abrir o HTML por duplo clique não carrega os módulos.

No GitHub Pages, publique a branch `main` e a pasta `/ (root)` em **Settings > Pages**.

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

A camada de interface é pequena: templates HTML nativos são clonados com `template()` e preenchidos como texto com `fill()`. Abas, diálogos, ícones, botões e painéis são reutilizáveis. Os arquivos de página apenas inicializam os componentes; não há roteador, compilação ou framework externo.

O guia possui cinco modelos. Moto consultada, curtidas e garagem são salvos em `localStorage`, mantendo os dados da versão anterior. Não há login nem sincronização entre dispositivos. Comunidade e projetos são exemplos; consulte o manual da moto para especificações técnicas.

As páginas antigas em `pages/` estão reservadas para desenvolvimento futuro.
