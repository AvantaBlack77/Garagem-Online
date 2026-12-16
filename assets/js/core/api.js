export async function requestJson(url, { method = 'GET', data } = {}) {
  const response = await fetch(url, {
    method,
    ...(data === undefined
      ? {}
      : {
          headers: { 'Content-Type': 'application/json' },
          // Objeto JavaScript para texto JSON.
          body: JSON.stringify(data),
        }),
  });
  // Resposta JSON para objeto JavaScript.
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Não foi possível concluir a solicitação.');
  return result;
}
