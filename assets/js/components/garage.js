import { models } from '../data/models.js';
import { read } from '../core/storage.js';

export function initGarage() {
  const stored = read('garage', {}) || {};
  const model = models.find((item) => item.id === stored.model) || models[0];
  const nickname = typeof stored.nickname === 'string' ? stored.nickname.slice(0, 30) : 'Minha moto';
  const mileage =
    Number.isInteger(stored.mileage) && stored.mileage >= 0 && stored.mileage <= 999999
      ? stored.mileage
      : 0;

  document.getElementById('garage-model').textContent = model.brand + ' ' + model.name;
  document.getElementById('garage-nickname').textContent = nickname;
  document.getElementById('garage-year').textContent = model.year;
  document.getElementById('garage-mileage').textContent = mileage.toLocaleString('pt-BR') + ' km';
}
