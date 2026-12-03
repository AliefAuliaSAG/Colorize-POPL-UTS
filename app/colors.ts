export interface HSL {
  h: number; // 0 to 360
  s: number; // 0 to 100
  l: number; // 0 to 100
}

export interface HSV {
  h: number; // 0 to 360
  s: number; // 0 to 100
  v: number; // 0 to 100
}

export function hslToHex({ h, s, l }: HSL): string {
  s /= 100;
  l /= 100;

  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  const toHex = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

export function hexToHsl(hex: string): HSL {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(c => c + c).join('');
  }

  const num = parseInt(cleanHex, 16);
  const r = (num >> 16) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100,
  };
}

export function hslToHsv({ h, s, l }: HSL): HSV {
  const lightness = l / 100;
  const saturation = s / 100;
  const v = lightness + saturation * Math.min(lightness, 1 - lightness);
  const hsvS = v === 0 ? 0 : 2 * (1 - lightness / v);

  return {
    h: normalizeHue(h),
    s: hsvS * 100,
    v: v * 100,
  };
}

export function hsvToHsl({ h, s, v }: HSV): HSL {
  const sat = s / 100;
  const val = v / 100;
  const l = val * (1 - sat / 2);
  const hslS = l === 0 || l === 1 ? 0 : (val - l) / Math.min(l, 1 - l);

  return {
    h: normalizeHue(h),
    s: hslS * 100,
    l: l * 100,
  };
}

export function normalizeHue(h: number): number {
  return (h % 360 + 360) % 360;
}

export function getContrastTextColor(hex: string): string {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? '#0f172a' : '#ffffff';
}

export const schemes = [
  {name:'Complementary', offsets:[0,180], detail:'Opposite hues · bold contrast'},
  {name:'Analogous', offsets:[0,-30,30], detail:'Neighboring hues · natural unity'},
  {name:'Split complementary', offsets:[0,150,210], detail:'Softer contrast around the opposite hue'},
  {name:'Triadic', offsets:[0,120,240], detail:'Three evenly spaced hues'},
  {name:'Tetradic', offsets:[0,60,180,240], detail:'Two complementary pairs'},
  {name:'Square', offsets:[0,90,180,270], detail:'Four evenly spaced hues'},
  {name:'Monochromatic', offsets:[0,0,0,0,0], detail:'One hue, five lightness levels'},
  {name:'Double analogous', offsets:[0,-60,-30,30,60], detail:'A broad family of neighboring hues'},
  {name:'Accented analogous', offsets:[0,-30,30,180], detail:'Related hues with a contrasting accent'},
];

export const clamp = (n:number) => Math.max(0,Math.min(100,n));

export function palette(base:HSL,index:number):HSL[] {
 return schemes[index].offsets.map((offset,i)=>({...base,h:normalizeHue(base.h+offset),l:index===6&&i>0? (i<3?base.l*(i===1?.35:.65):base.l+(100-base.l)*(i===3?.35:.7)):base.l}));
}

export function ramp(base:HSL, shift:number, mode:string):HSL[] {
 return [-1,-.66,-.33,0,.33,.66,1].map(t=>({h:normalizeHue(base.h+t*shift),s:clamp(mode==='muted'?base.s*(1-Math.abs(t)*.7):base.s+(t<0?-t*(100-base.s)*.18:-t*base.s*.35)),l:clamp(t<0?base.l*(1+t*.83):base.l+(100-base.l)*t*.88)}));
}

// WCAG relative luminance, used for preview foregrounds.
export function luminance(hex:string):number {
 const rgb=hex.replace('#','').match(/.{2}/g)!.map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));
 return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
}
export function contrastRatio(a:string,b:string):number {const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
export function readableText(bg:string):string {return contrastRatio(bg,'#ffffff')>contrastRatio(bg,'#000000')?'#ffffff':'#000000';}
export function previewTheme(colors:HSL[],dark:boolean,shift:number,mode:string){
 const ramps=colors.map(c=>ramp(c,mode==='classic'?0:shift,mode));
 // Use actual off-center ramp steps so the selected variation affects all UI roles.
 const selected=ramps.map(r=>r[dark?4:2]);
 const raw=selected.map(hslToHex);
 const tone=(c:HSL,l:number,s=c.s)=>hslToHex({...c,l,s});
 const neutral=(l:number)=>tone(selected[0],l,Math.min(selected[0].s,18));
 const surface=neutral(dark?11:98), mutedSurface=neutral(dark?17:93), pageTone=neutral(dark?6:88);
 const bodyText=readableText(surface), softText=dark?'#c4c4c4':'#454545';
 const visible=(c:HSL,bg:string)=>{const original=hslToHex(c);if(contrastRatio(original,bg)>=3)return original;for(let d=1;d<=100;d++){for(const l of [c.l-d,c.l+d])if(l>=0&&l<=100){const x=tone(c,l);if(contrastRatio(x,bg)>=3)return x;}}return readableText(bg);};
 const series=selected.map(c=>visible(c,mutedSurface));
 const primary=visible(selected[0],surface), secondary=visible(selected[1]??ramps[0][4],surface), accent=visible(selected[2]??ramps[0][dark?5:1],surface);
 const support=visible(selected[3]??selected[1]??selected[0],mutedSurface);
 const sidebar=tone(ramps[0][1],dark?21:17,Math.min(ramps[0][1].s,75));
 return {raw,series,primary,secondary,accent,support,surface,mutedSurface,pageTone,bodyText,softText,sidebar,primaryRamp:ramps[0].map(hslToHex),accentRamp:(ramps[2]??ramps[1]??ramps[0]).map(hslToHex),ramps:ramps.map(r=>r.map(hslToHex))};
}
