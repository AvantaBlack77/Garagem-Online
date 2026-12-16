import { createServer } from 'node:http';
import { mkdir, readFile, readdir, writeFile, rename } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { communities } from './assets/js/data/communities.js';
import { completePost } from './assets/js/core/posts.js';

const projectFolder = dirname(fileURLToPath(import.meta.url));
const postsFolder = resolve(projectFolder, 'data/posts');
const port = Number(process.env.PORT || 3000);

await mkdir(postsFolder, { recursive: true });

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

function reject(status, message) {
  throw Object.assign(new Error(message), { status });
}

// Leitura do JSON enviado pelo navegador.
async function readJson(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > 16000) reject(413, 'O conteúdo é muito grande.');
  }
  try {
    return JSON.parse(body);
  } catch {
    reject(400, 'Envie um JSON válido.');
  }
}

// Gravação temporária para evitar a leitura de JSON incompleto.
async function savePost(file, post) {
  await writeFile(file + '.tmp', JSON.stringify(post, null, 2) + '\n');
  await rename(file + '.tmp', file);
}

// Listagem por data, da mais recente para a mais antiga.
async function listPosts(response) {
  const files = (await readdir(postsFolder)).filter((file) => file.endsWith('.json'));
  const posts = [];

  for (const file of files) {
    const content = await readFile(resolve(postsFolder, file), 'utf8');
    posts.push(completePost(JSON.parse(content)));
  }

  posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  sendJson(response, 200, posts);
}

// Validação e criação de postagens.
async function createPost(request, response) {
  const data = await readJson(request);

  // Leitura e limpeza dos campos.
  const title = typeof data?.title === 'string' ? data.title.trim() : '';
  const description = typeof data?.description === 'string' ? data.description.trim() : '';
  const community = data?.community ?? 'Honda CG 160';
  const tag = data?.tag ?? 'Relato';

  // Conferência de tipo, comunidade e tamanho.
  if (!['Relato', 'Dúvida', 'Dica', 'Projeto'].includes(tag)) {
    reject(400, 'Selecione um tipo de postagem válido.');
  }

  if (!communities.some((item) => item.name === community)) {
    sendJson(response, 400, { error: 'Selecione uma comunidade válida.' });
    return;
  }

  if (!title || !description || title.length > 120 || description.length > 2000) {
    sendJson(response, 400, {
      error: 'Preencha título (até 120 caracteres) e descrição (até 2000 caracteres).',
    });
    return;
  }

  // Identificador, data e contadores iniciais.
  const post = {
    id: randomUUID(),
    author: 'Usuario',
    initials: 'US',
    tag,
    community,
    title,
    description,
    createdAt: new Date().toISOString(),
    likes: 0,
    useful: 0,
    comments: [],
  };

  // Um arquivo JSON por postagem.
  await writeFile(resolve(postsFolder, `${post.id}.json`), JSON.stringify(post, null, 2) + '\n', {
    flag: 'wx',
  });
  // Confirma a criação e devolve a postagem completa.
  sendJson(response, 201, post);
}

// Curtidas, marcações e comentários no arquivo da postagem.
async function updatePost(request, response, id, action) {
  const data = await readJson(request);
  const file = resolve(postsFolder, `${id}.json`);
  const post = completePost(JSON.parse(await readFile(file, 'utf8')));

  if (action === 'likes') post.likes++;
  if (action === 'useful') post.useful++;
  if (action === 'comments') {
    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    if (!text || text.length > 1000) {
      reject(400, 'Preencha o comentário (até 1000 caracteres).');
    }
    post.comments.push({
      id: randomUUID(),
      author: 'Usuario',
      text,
      createdAt: new Date().toISOString(),
    });
  }

  await savePost(file, post);
  sendJson(response, action === 'comments' ? 201 : 200, post);
}

// Tipos de conteúdo dos arquivos estáticos.
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

// Entrega de HTML, CSS e JS ao navegador.
async function serveFile(pathname, response) {
  const path = pathname === '/' ? '/index.html' : pathname;
  const file = resolve(projectFolder, '.' + path);
  const isPage =
    path === '/index.html' ||
    /^\/pages\/(inicio|guia|garagem|projetos|comunidade)\.html$/.test(path);
  const isAsset = file.startsWith(resolve(projectFolder, 'assets') + sep);

  if (!isPage && !isAsset) {
    sendJson(response, 404, { error: 'Arquivo não encontrado.' });
    return;
  }

  try {
    const content = await readFile(file);
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(file)] || 'application/octet-stream',
    });
    response.end(content);
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'EISDIR') throw error;
    sendJson(response, 404, { error: 'Arquivo não encontrado.' });
  }
}

// Fila de gravação para preservar interações simultâneas.
let updateQueue = Promise.resolve();
const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');

    // GET consulta as postagens; POST cria uma nova.
    if (pathname === '/api/posts') {
      if (request.method === 'GET') return await listPosts(response);
      if (request.method === 'POST') return await createPost(request, response);
      response.setHeader('Allow', 'GET, POST');
      sendJson(response, 405, { error: 'Use GET ou POST.' });
      return;
    }

    const interaction = pathname.match(
      /^\/api\/posts\/([a-zA-Z0-9_-]{1,100})\/(likes|useful|comments)$/,
    );
    if (interaction) {
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST');
        reject(405, 'Use POST para registrar uma interação.');
      }
      const update = updateQueue.then(() =>
        updatePost(request, response, interaction[1], interaction[2]),
      );
      updateQueue = update.catch(() => {});
      return await update;
    }

    if (request.method === 'GET') return await serveFile(pathname, response);
    sendJson(response, 405, { error: 'Método não permitido.' });
  } catch (error) {
    const status = error.status || (error.code === 'ENOENT' ? 404 : 500);
    if (status === 500) console.error(error);
    sendJson(response, status, {
      error:
        status === 500
          ? 'Não foi possível salvar a postagem.'
          : status === 404
            ? 'Postagem não encontrada.'
            : error.message,
    });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Garagem Online: http://localhost:${server.address().port}/pages/comunidade.html`);
  console.log(`Postagens salvas em: ${postsFolder}`);
});
