import test from 'node:test';
import assert from 'node:assert/strict';
import { pointToImage, dragToRegion, exportData, parseImport, validRegion } from './geometry.js';

test('aynı orijinal piksel bölgesi farklı gösterim boyutlarında değişmez', () => {
  const image = { width:960, height:540 };
  const small = { left:10, top:20, width:480, height:270 };
  const large = { left:30, top:40, width:960, height:540 };
  const a = dragToRegion(pointToImage(70,65,small,image.width,image.height), pointToImage(120,115,small,image.width,image.height),image.width,image.height);
  const b = dragToRegion(pointToImage(150,130,large,image.width,image.height), pointToImage(250,230,large,image.width,image.height),image.width,image.height);
  assert.deepEqual(a,[120,90,100,100]);
  assert.deepEqual(b,a);
});

test('dışa aktarılan JSON yeniden içe alındığında bölgeler ve notlar korunur', () => {
  const image = { name:'sentetik-demo.svg',width:960,height:540 };
  const annotations = [
    { id:'region-1',type:'parça',region:[120,90,35,35],note:'Vida konumu' },
    { id:'region-2',type:'etiket',region:[580,190,165,135],note:'Seri numarası' }
  ];
  assert.deepEqual(parseImport(JSON.stringify(exportData(image,annotations)),image),annotations);
});

test('geçersiz, negatif ve sınırı aşan bölgeler reddedilir', () => {
  const image = { name:'demo.png',width:960,height:540 };
  for (const region of [[-1,0,10,10],[950,10,20,10],[0,0,0,10],[0,0,1.5,10],[0,530,10,11]]) {
    assert.equal(validRegion(region,960,540),false);
    assert.throws(() => parseImport(JSON.stringify(exportData(image,[{id:'a',type:'parça',region,note:'x'}])),image));
  }
});
