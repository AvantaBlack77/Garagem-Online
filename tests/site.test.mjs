import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const panels = ['inicio', 'guia', 'garagem', 'projetos', 'comunidade'];
let folder;
let server;
let baseUrl;

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'garagem-online-test-'));
  for (const entry of ['server.mjs', 'package.json', 'index.html', 'pages', 'assets', 'data']) {
    await cp(join(project, entry), join(folder, entry), { recursive: true });
  }
  server = spawn(process.execPath, ['server.mjs'], {
    cwd: folder,
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  baseUrl = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('O servidor não iniciou.')), 10000);
    let output = '';
    server.stdout.on('data', (chunk) => {
      output += chunk;
      const address = output.match(/http:\/\/localhost:(\d+)/);
      if (address) {
        clearTimeout(timeout);
        resolve('http://127.0.0.1:' + address[1]);
      }
    });
    server.once('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    server.once('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error('Servidor encerrado: ' + code));
    });
  });
});

after(async () => {
  if (server && server.exitCode === null) {
    const stopped = once(server, 'exit');
    server.kill();
    await stopped;
  }
  // Remove apenas a pasta temporária criada por este teste.
  if (
    folder &&
    resolve(folder).startsWith(resolve(tmpdir()) + sep) &&
    dirname(folder) === resolve(tmpdir())
  ) {
    await rm(folder, { recursive: true, force: true });
  }
});

test('somente index.html na raiz e um arquivo por painel', async () => {
  const rootHtml = (await readdir(project)).filter((file) => file.endsWith('.html'));
  assert.deepEqual(rootHtml, ['index.html']);
  for (const panel of panels) {
    const response = await fetch(baseUrl + '/pages/' + panel + '.html');
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp('id="' + panel + '"'));
    assert.equal((html.match(/aria-current="page"/g) || []).length, 1);
    assert.match(html, new RegExp('href="' + panel + '\\.html" aria-current="page"'));
    assert.doesNotMatch(html, /data-view|home\.html/);
  }
});

test('links, estilos, scripts e imagens locais acessíveis', async () => {
  for (const page of ['index.html', ...panels.map((panel) => 'pages/' + panel + '.html')]) {
    const pageUrl = baseUrl + '/' + page;
    const html = await (await fetch(pageUrl)).text();
    for (const [, reference] of html.matchAll(/(?:href|src)="([^"\s]+)"/g)) {
      if (reference.startsWith('#') || /^https?:/.test(reference)) continue;
      const response = await fetch(new URL(reference, pageUrl));
      assert.equal(response.status, 200, page + ': ' + reference);
    }
  }
});

test('servidor mantém arquivos internos fora das rotas públicas', async () => {
  for (const file of [
    '/server.mjs',
    '/package.json',
    '/data/posts/exemplo-manual.json',
    '/pages/ausente.html',
  ]) {
    assert.equal((await fetch(baseUrl + file)).status, 404, file);
  }
});

test('criação, reações e comentários persistem no JSON e na listagem', async () => {
  const send = (url, data = {}) =>
    fetch(baseUrl + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  const response = await send('/api/posts', {
    title: 'Postagem de teste',
    description: 'Verificação em uma pasta temporária.',
    community: 'Honda CG 160',
    tag: 'Relato',
  });
  assert.equal(response.status, 201);
  const created = await response.json();
  const endpoint = '/api/posts/' + created.id;
  const likes = await Promise.all(Array.from({ length: 3 }, () => send(endpoint + '/likes')));
  assert.ok(likes.every((result) => result.status === 200));
  assert.equal((await send(endpoint + '/useful')).status, 200);
  assert.equal((await send(endpoint + '/comments', { text: 'Comentário de teste' })).status, 201);
  const saved = JSON.parse(
    await readFile(join(folder, 'data/posts', created.id + '.json'), 'utf8'),
  );
  assert.equal(saved.likes, 3);
  assert.equal(saved.useful, 1);
  assert.equal(saved.comments[0].text, 'Comentário de teste');
  const posts = await (await fetch(baseUrl + '/api/posts')).json();
  assert.deepEqual(
    posts.find((post) => post.id === created.id),
    saved,
  );
  assert.equal((await send('/api/posts', { title: '' })).status, 400);
  assert.equal((await send(endpoint + '/comments', { text: '' })).status, 400);
});
