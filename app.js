import { TYPES, validRegion, pointToImage, dragToRegion, exportData, parseImport } from './geometry.js';

const $ = id => document.getElementById(id);
const els = { image: $('photo'), stage: $('image-stage'), overlay: $('overlay'), draft: $('draft'), imageInput: $('image-input'), jsonInput: $('json-input'), demo: $('demo-button'), export: $('export-button'), label: $('image-label'), dimensions: $('dimensions'), info: $('image-info'), message: $('message'), form: $('region-form'), title: $('form-title'), pill: $('selection-pill'), type: $('region-type'), note: $('region-note'), x: $('coord-x'), y: $('coord-y'), w: $('coord-w'), h: $('coord-h'), error: $('form-error'), save: $('save-button'), cancel: $('cancel-button'), list: $('region-list'), count: $('count'), theme: $('pink-theme') };
let image = { name: 'sentetik-demo.svg', width: 960, height: 540, url: 'demo.svg', owned: false };
let annotations = [];
let selectedId = null;
let nextId = 1;
let dragStart = null;
let dragging = false;

function notify(text, error = false) { els.message.textContent = text; els.message.classList.toggle('error', error); els.message.hidden = false; }
function clearMessage() { els.message.hidden = true; }
function showError(text) { els.error.textContent = text; els.error.hidden = false; }
function clearError() { els.error.hidden = true; }
function readRegion() {
  const fields = [els.x, els.y, els.w, els.h];
  if (fields.some(field => field.value.trim() === '')) return null;
  const region = fields.map(field => Number(field.value));
  return validRegion(region, image.width, image.height) ? region : null;
}
function setRegion(region) { [els.x.value, els.y.value, els.w.value, els.h.value] = region; }
function resetForm() { selectedId = null; els.form.reset(); els.x.value = els.y.value = els.w.value = els.h.value = ''; els.title.textContent = 'Yeni bölge'; els.pill.textContent = 'Yeni'; els.save.textContent = 'Bölge ekle'; els.cancel.hidden = true; clearError(); render(); }
function select(id) { const item = annotations.find(a => a.id === id); if (!item) return; selectedId = id; els.type.value = item.type; els.note.value = item.note; setRegion(item.region); els.title.textContent = 'Bölgeyi düzenle'; els.pill.textContent = 'Seçili'; els.save.textContent = 'Değişiklikleri kaydet'; els.cancel.hidden = false; clearError(); render(); }
function newId() { while (annotations.some(a => a.id === `region-${nextId}`)) nextId++; return `region-${nextId++}`; }
function render() {
  els.label.textContent = image.name === 'sentetik-demo.svg' ? 'Sentetik demo görseli' : image.name;
  els.dimensions.textContent = `${image.width} × ${image.height} px`;
  els.info.textContent = `${annotations.length} bölge · Koordinatlar orijinal pikselde`;
  els.count.textContent = annotations.length;
  els.overlay.replaceChildren();
  annotations.forEach((item, index) => {
    const [x,y,w,h] = item.region;
    const box = document.createElement('div'); box.className = `region-box${selectedId === item.id ? ' selected' : ''}`;
    Object.assign(box.style, { left:`${x/image.width*100}%`, top:`${y/image.height*100}%`, width:`${w/image.width*100}%`, height:`${h/image.height*100}%` });
    const number = document.createElement('span'); number.className = 'box-number'; number.textContent = index + 1; box.append(number); els.overlay.append(box);
  });
  els.list.replaceChildren();
  if (!annotations.length) { const empty = document.createElement('p'); empty.className = 'empty'; empty.textContent = 'Henüz bölge yok. Görselde sürükleyin veya koordinatları elle girin.'; els.list.append(empty); }
  annotations.forEach((item,index) => {
    const row = document.createElement('div'); row.className = `region-row${selectedId === item.id ? ' selected' : ''}`;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'region-select'; button.setAttribute('aria-label', `${index+1}. bölgeyi seç ve düzenle: ${item.type}${item.note ? ', '+item.note : ''}`); button.addEventListener('click', () => select(item.id));
    const badge = document.createElement('span'); badge.className = 'region-index'; badge.textContent = index+1;
    const text = document.createElement('span'); text.className = 'region-text';
    const title = document.createElement('strong'); title.textContent = `${item.type}${item.note ? ' · '+item.note : ''}`;
    const coords = document.createElement('small'); coords.textContent = `x ${item.region[0]} · y ${item.region[1]} · ${item.region[2]} × ${item.region[3]} px`;
    text.append(title,coords); button.append(badge,text);
    const del = document.createElement('button'); del.type = 'button'; del.className = 'delete-button'; del.textContent = '×'; del.setAttribute('aria-label', `${index+1}. bölgeyi sil`); del.addEventListener('click', () => { annotations = annotations.filter(a => a.id !== item.id); if (selectedId === item.id) resetForm(); else render(); notify('Bölge silindi.'); });
    row.append(button,del); els.list.append(row);
  });
}
function useImage(next) { if (image.owned) URL.revokeObjectURL(image.url); image = next; els.image.src = next.url; annotations = []; resetForm(); clearMessage(); }
els.demo.addEventListener('click', () => useImage({ name:'sentetik-demo.svg', width:960, height:540, url:'demo.svg', owned:false }));
els.imageInput.addEventListener('change', async () => {
  const file = els.imageInput.files?.[0]; if (!file) return;
  if (!['image/png','image/jpeg'].includes(file.type)) { notify('PNG veya JPEG görsel seçin.', true); els.imageInput.value = ''; return; }
  const url = URL.createObjectURL(file);
  try { const bitmap = await createImageBitmap(file); const { width, height } = bitmap; bitmap.close(); if (!width || !height) throw new Error(); useImage({ name:file.name, width, height, url, owned:true }); notify('Görsel açıldı. Bölge çizerek başlayabilirsiniz.'); }
  catch { URL.revokeObjectURL(url); notify('Görsel açılamadı.', true); }
  els.imageInput.value = '';
});
els.stage.addEventListener('pointerdown', event => { if (event.button !== 0) return; dragStart = pointToImage(event.clientX,event.clientY,els.image.getBoundingClientRect(),image.width,image.height); dragging = false; els.stage.setPointerCapture(event.pointerId); clearMessage(); });
els.stage.addEventListener('pointermove', event => { if (!dragStart) return; const end = pointToImage(event.clientX,event.clientY,els.image.getBoundingClientRect(),image.width,image.height); const region = dragToRegion(dragStart,end,image.width,image.height); if (!region) return; dragging = true; const [x,y,w,h] = region; Object.assign(els.draft.style,{left:`${x/image.width*100}%`,top:`${y/image.height*100}%`,width:`${w/image.width*100}%`,height:`${h/image.height*100}%`}); els.draft.hidden = false; });
els.stage.addEventListener('pointerup', event => { if (!dragStart) return; const end = pointToImage(event.clientX,event.clientY,els.image.getBoundingClientRect(),image.width,image.height); const region = dragToRegion(dragStart,end,image.width,image.height); dragStart = null; els.draft.hidden = true; if (dragging && region) { resetForm(); setRegion(region); els.note.focus(); notify('Bölge koordinatları hazır. Tür ve notu ekleyip kaydedin.'); } dragging = false; });
els.stage.addEventListener('pointercancel', () => { dragStart = null; dragging = false; els.draft.hidden = true; });
els.form.addEventListener('submit', event => { event.preventDefault(); const region = readRegion(); if (!region) { showError(`Tam sayı koordinat girin. Bölge ${image.width} × ${image.height} px görsel sınırları içinde olmalı ve boyutları sıfırdan büyük olmalı.`); return; } if (!TYPES.includes(els.type.value)) { showError('Geçerli bir tür seçin.'); return; } clearError(); if (selectedId) { const item = annotations.find(a => a.id === selectedId); if (item) Object.assign(item,{ type:els.type.value, note:els.note.value.trim(), region }); notify('Bölge güncellendi.'); } else { const item = { id:newId(), type:els.type.value, note:els.note.value.trim(), region }; annotations.push(item); notify('Bölge eklendi.'); } resetForm(); });
els.cancel.addEventListener('click',resetForm);
els.export.addEventListener('click', () => { const data = exportData(image,annotations); const blob = new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `${image.name.replace(/\.[^.]+$/,'')}-isaretlemeler.json`; link.click(); setTimeout(() => URL.revokeObjectURL(url),1000); notify('JSON dosyası indirildi.'); });
els.jsonInput.addEventListener('change', async () => { const file = els.jsonInput.files?.[0]; if (!file) return; try { const parsed = parseImport(await file.text(),image); annotations = parsed; nextId = 1; resetForm(); notify(`${annotations.length} bölge içe aktarıldı.`); } catch(error) { notify(error.message,true); } els.jsonInput.value = ''; });
els.theme.checked = localStorage.getItem('theme') === 'pink';
els.theme.addEventListener('change', () => localStorage.setItem('theme',els.theme.checked ? 'pink' : 'default'));
render();
