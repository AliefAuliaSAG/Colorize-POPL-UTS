import test from 'node:test';
import assert from 'node:assert/strict';
import {hslToHex,hexToHsl,palette,ramp,schemes} from '../app/colors.ts';
const base={h:350,s:80,l:50};
test('nine harmonies and wrapped offsets',()=>{assert.equal(schemes.length,9);assert.equal(palette(base,0)[1].h,170);assert.deepEqual(palette(base,3).map(c=>c.h),[350,110,230]);});
test('hex round trips',()=>{for(const c of ['#123456','#ff0000','#abcdef','#000000','#ffffff'])assert.equal(hslToHex(hexToHsl(c)),c);});
test('ramps preserve base and ordered lightness',()=>{for(const shift of [-60,0,60])for(const mode of ['classic','shifted','muted']){const r=ramp(base,shift,mode);assert.deepEqual(r[3],base);assert.ok(r.every((c,i)=>c.h>=0&&c.h<360&&c.s>=0&&c.s<=100&&c.l>=0&&c.l<=100&&(!i||c.l>=r[i-1].l)));}});

import {previewTheme, contrastRatio, readableText, palette as makePalette} from '../app/colors.ts';
test('all nine preview themes support extreme colors and both modes',()=>{
 for(let h=0;h<360;h+=30) for(const s of [0,50,100]) for(const l of [0,10,50,90,100]) for(let i=0;i<9;i++) for(const dark of [false,true]) for(const mode of ['classic','shifted','muted']){
 const colors=makePalette({h,s,l},i), t=previewTheme(colors,dark,24,mode);
 assert.equal(t.series.length,colors.length);
 for(const c of t.series) assert.ok(contrastRatio(c,t.mutedSurface)>=3);
 for(const c of [...t.series,t.primary,t.secondary,t.accent,t.sidebar,t.surface]) assert.ok(contrastRatio(c,readableText(c))>=4.5);
 }
});

test('variation modes alter preview roles across all harmonies',()=>{for(let i=0;i<9;i++)for(const dark of [false,true]){const p=palette({h:210,s:80,l:50},i);const a=previewTheme(p,dark,24,'classic'),b=previewTheme(p,dark,24,'shifted'),c=previewTheme(p,dark,24,'muted');assert.notDeepEqual(a.series,b.series);assert.notDeepEqual(b.series,c.series);assert.notDeepEqual(a.sidebar,c.sidebar);assert.deepEqual(a,previewTheme(p,dark,0,'classic'));assert.notDeepEqual(b.series,previewTheme(p,dark,-24,'shifted').series);}});
