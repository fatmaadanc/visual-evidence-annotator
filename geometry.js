export const TYPES = ['parça', 'etiket', 'diğer'];

export function validRegion(region, width, height) {
  if (!Array.isArray(region) || region.length !== 4 || !region.every(n => Number.isInteger(n))) return false;
  const [x, y, w, h] = region;
  return x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height;
}

export function pointToImage(clientX, clientY, rect, width, height) {
  return {
    x: Math.min(width, Math.max(0, (clientX - rect.left) * width / rect.width)),
    y: Math.min(height, Math.max(0, (clientY - rect.top) * height / rect.height))
  };
}

export function dragToRegion(start, end, width, height) {
  const x1 = Math.max(0, Math.min(width, Math.round(Math.min(start.x, end.x))));
  const y1 = Math.max(0, Math.min(height, Math.round(Math.min(start.y, end.y))));
  const x2 = Math.max(0, Math.min(width, Math.round(Math.max(start.x, end.x))));
  const y2 = Math.max(0, Math.min(height, Math.round(Math.max(start.y, end.y))));
  const region = [x1, y1, x2 - x1, y2 - y1];
  return validRegion(region, width, height) ? region : null;
}

export function exportData(image, annotations) {
  return {
    image_name: image.name,
    image_width: image.width,
    image_height: image.height,
    annotations: annotations.map(({ id, type, region, note }) => ({ id, type, region: [...region], note }))
  };
}

export function parseImport(text, image) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('JSON dosyası okunamadı.'); }
  if (!data || data.image_name !== image.name || data.image_width !== image.width || data.image_height !== image.height) {
    throw new Error('JSON bu görselle eşleşmiyor. Önce dosyada belirtilen görseli açın.');
  }
  if (!Array.isArray(data.annotations)) throw new Error('annotations bir liste olmalı.');
  const ids = new Set();
  return data.annotations.map((item, index) => {
    if (!item || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id) || !TYPES.includes(item.type) ||
        typeof item.note !== 'string' || item.note.length > 240 || !validRegion(item.region, image.width, image.height)) {
      throw new Error(`${index + 1}. bölge geçersiz. Tür, not, kimlik ve koordinatları kontrol edin.`);
    }
    ids.add(item.id);
    return { id: item.id, type: item.type, region: [...item.region], note: item.note };
  });
}
