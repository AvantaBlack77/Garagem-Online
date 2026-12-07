const key = 'garagem-digital-v1';
let cache = {};
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) cache = saved;
} catch {
  /* A interface também funciona sem armazenamento. */
}

export function read(name, fallback) {
  return cache[name] ?? fallback;
}

export function save(name, value) {
  cache[name] = value;
  try {
    localStorage.setItem(key, JSON.stringify(cache));
    return true;
  } catch {
    return false;
  }
}
