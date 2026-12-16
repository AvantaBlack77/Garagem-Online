import { createServer } from 'node:http';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectFolder = dirname(fileURLToPath(import.meta.url));
const postsFolder = resolve(projectFolder, 'data/posts');
const port = Number(process.env.PORT || 3000);

await mkdir(postsFolder, { recursive: true });

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

// GET: lê os arquivos JSON e devolve as postagens mais recentes primeiro.
async function listPosts(response) {
  const files = (await readdir(postsFolder)).filter((file) => file.endsWith('.json'));
  const posts = [];

  for (const file of files) {
    const content = await readFile(resolve(postsFolder, file), 'utf8');
    posts.push(JSON.parse(content));
  }

  posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  sendJson(response, 200, posts);
}

// POST: recebe o formulário, valida os campos e grava um arquivo por postagem.
async function createPost(request, response) {
  let body = '';

  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > 16000) {
      sendJson(response, 413, { error: 'A postagem é muito grande.' });
      return;
    }
  }

  let data;
  try {
    data = JSON.parse(body);
  } catch {
    sendJson(response, 400, { error: 'Envie um JSON válido.' });
    return;
  }

  const title = typeof data?.title === 'string' ? data.title.trim() : '';
  const description = typeof data?.description === 'string' ? data.description.trim() : '';

  if (!title || !description || title.length > 120 || description.length > 2000) {
    sendJson(response, 400, {
      error: 'Preencha título (até 120 caracteres) e descrição (até 2000 caracteres).',
    });
    return;
  }

  const post = {
    id: randomUUID(),
    title,
    description,
    createdAt: new Date().toISOString(),
  };

  await writeFile(resolve(postsFolder, `${post.id}.json`), JSON.stringify(post, null, 2) + '\n', {
    flag: 'wx',
  });
  sendJson(response, 201, post);
}

// O mesmo servidor entrega o HTML, o CSS e o JavaScript ao navegador.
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

async function serveFile(pathname, response) {
  const path = pathname === '/' ? '/index.html' : pathname;
  const file = resolve(projectFolder, '.' + path);
  const isPage = path === '/index.html' || path === '/home.html';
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

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');

    if (pathname === '/api/posts') {
      if (request.method === 'GET') return await listPosts(response);
      if (request.method === 'POST') return await createPost(request, response);
      response.setHeader('Allow', 'GET, POST');
      sendJson(response, 405, { error: 'Use GET ou POST.' });
      return;
    }

    if (request.method === 'GET') return await serveFile(pathname, response);
    sendJson(response, 405, { error: 'Método não permitido.' });
  } catch (error) {
    console.error(error);
    sendJson(response, 500, { error: 'Não foi possível acessar os arquivos das postagens.' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Garagem Online: http://localhost:${port}/home.html#comunidade`);
  console.log(`Postagens salvas em: ${postsFolder}`);
});
