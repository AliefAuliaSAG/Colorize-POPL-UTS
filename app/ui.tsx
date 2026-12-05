'use client';

import {logger} from './logger';
import Link from 'next/link';
import React, {useMemo, useRef, useState} from 'react';
import {
  HSL,
  previewTheme,
  readableText,
  HSV,
  hexToHsl,
  hslToHex,
  hslToHsv,
  hsvToHsl,
  normalizeHue,
  palette,
  ramp,
  schemes,
} from './colors';

const wheelSize = 320;
const wheelCenter = wheelSize / 2;
const ringMidRadius = 44; // percentage of picker width

function clamp01(value:number){
  return Math.max(0, Math.min(1, value));
}

function sampleColor(colors:string[], index:number, fallback:string){
  return colors[index] ?? fallback;
}

export default function ColorizeUI(){
  const [base,setBase]=useState<HSL>({h:210,s:80,l:50});
  const [active,setActive]=useState(0);
  const [draft,setDraft]=useState<string|null>(null);
  const [shift,setShift]=useState(24);
  const [mode,setMode]=useState('shifted');
  const [notice,setNotice]=useState('');
  const [previewDark,setPreviewDark]=useState(false);
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const squareRef = useRef<HTMLDivElement | null>(null);

  const hsv = useMemo(()=>hslToHsv(base),[base]);
  const colors = palette(base,active);
  const hex = hslToHex(base);
  const effectiveShift=mode==='classic'?0:shift;
  const theme=previewTheme(colors,previewDark,effectiveShift,mode);
  const {series,primary,secondary,accent,pageTone,surface,mutedSurface,bodyText,softText,sidebar,primaryRamp,accentRamp,ramps}=theme;

  function updateHue(nextHue:number){
    const nextHsv: HSV = {...hsv, h: normalizeHue(nextHue)};
    setBase(prev=>hsvToHsl({...hslToHsv(prev), h:nextHsv.h}));
  }

  function handleWheelPointer(clientX:number, clientY:number){
    const rect = wheelRef.current?.getBoundingClientRect();
    if(!rect) return;
    const x = (clientX - rect.left) / rect.width * wheelSize - wheelCenter;
    const y = (clientY - rect.top) / rect.height * wheelSize - wheelCenter;
    const angle = Math.atan2(y, x) * 180 / Math.PI + 90;
    updateHue(angle);
    setDraft(null);
  }

  function handleSquarePointer(clientX:number, clientY:number){
    const rect = squareRef.current?.getBoundingClientRect();
    if(!rect) return;
    const x = clamp01((clientX - rect.left) / rect.width);
    const y = clamp01((clientY - rect.top) / rect.height);
    setBase(prev=>hsvToHsl({h:prev.h, s:x*100, v:(1-y)*100}));
    setDraft(null);
  }

  function update(k:keyof HSL,v:number){
    setDraft(null);
    setBase(p=>({...p,[k]:v}));
  }

  function commit(){
    if(draft===null)return;
    const raw=draft.trim().replace(/^#/,'');
    if(/^(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(raw)){
      setBase(hexToHsl('#'+raw));
      logger.info('HEX color updated',{color:'#'+raw});
      setDraft(null);
    } else {
      setNotice('Enter a valid 3- or 6-digit HEX code.');
      logger.warn('Invalid HEX color input');
    }
  }

  async function copy(value:string){
    try{
      await navigator.clipboard.writeText(value);
      setNotice('Copied '+value);
      logger.info('Color palette copied',{value});
    }catch(error){
      logger.error('Clipboard operation failed',{error:error instanceof Error?error.message:String(error)});
      setNotice('Clipboard unavailable. Select the HEX text to copy manually.');
    }
  }

  const swatch=(c:HSL,key:number|string,label?:string)=>{
    const value=hslToHex(c);
    return <button key={key} className="swatch" title={'Copy '+value} onClick={()=>copy(value)} style={{background:value,color:readableText(value)}}><small>{label}</small><span>{value.toUpperCase()}</span></button>;
  };

  const indicatorAngle = (hsv.h - 90) * Math.PI / 180;
  const indicatorX = 50 + Math.cos(indicatorAngle) * ringMidRadius;
  const indicatorY = 50 + Math.sin(indicatorAngle) * ringMidRadius;
  const squareX = hsv.s;
  const squareY = 100 - hsv.v;

  return <div className="studio">
    <header className="mast">
      <div>
        <span className="eyebrow">COLOR STUDIO / 03</span>
        <h1>Colorize<span>.</span></h1>
        <p>Build palettes with a more intuitive wheel, generate harmony variations, and preview them in dashboards, banners, cards, and pop-ups.</p>
      </div>
      <div className="log-nav"><Link className="outline" href="/logs">Activity logs</Link><button className="outline" onClick={()=>{const next={h:Math.floor(Math.random()*360),s:65+Math.random()*25,l:45+Math.random()*15};setDraft(null);setBase(next);logger.info("Random color generated",{color:hslToHex(next)});}}>↻ Random color</button></div>
    </header>

    <div className="workspace">
      <section className="panel controls">
        <div className="section-head">
          <div>
            <span className="eyebrow">01 / BASE COLOR</span>
            <h2>Reference-style color wheel</h2>
          </div>
          <span className="chip" style={{background:hex,color:readableText(hex)}}>{hex.toUpperCase()}</span>
        </div>

        <div className="picker-shell">
          <div
            ref={wheelRef}
            className="ring-picker"
            onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId); handleWheelPointer(e.clientX, e.clientY);}}
            onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) handleWheelPointer(e.clientX, e.clientY);}}
            onPointerUp={e=>e.currentTarget.releasePointerCapture(e.pointerId)}
            aria-label="Hue ring"
          >
            <div className="ring-track" />
            <div
              ref={squareRef}
              className="sv-square"
              style={{background:`hsl(${hsv.h} 100% 50%)`}}
              onPointerDown={e=>{e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); handleSquarePointer(e.clientX, e.clientY);}}
              onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) handleSquarePointer(e.clientX, e.clientY);}}
              onPointerUp={e=>e.currentTarget.releasePointerCapture(e.pointerId)}
              aria-label="Saturation and value square"
            >
              <div className="sv-white" />
              <div className="sv-black" />
              <div className="square-indicator" style={{left:`${squareX}%`, top:`${squareY}%`, background:hex}} />
            </div>
            <div className="ring-indicator" style={{left:`${indicatorX}%`, top:`${indicatorY}%`, background:`hsl(${hsv.h} 100% 50%)`}} />
          </div>
        </div>

        <p className="hint">The outer ring changes hue. The inner square adjusts saturation and brightness like your reference picker.</p>

        <div className="hex-input">
          <input aria-label="Native color picker" type="color" value={hex} onChange={e=>{setDraft(null);setBase(hexToHsl(e.target.value));logger.info("Native color selected",{color:e.target.value});}}/>
          <input aria-label="HEX code" value={draft??hex.toUpperCase()} onChange={e=>setDraft(e.target.value)} onBlur={commit} onKeyDown={e=>{if(e.key==='Enter')commit();}}/>
          <button className="outline" onClick={()=>copy(hex)}>Copy</button>
        </div>

        <div className="slider-grid">
          {(['h','s','l'] as const).map((k,i)=><label className="slider" key={k}><span>{['Hue','Saturation','Lightness'][i]} <b>{Math.round(base[k])}{k==='h'?'°':'%'}</b></span><input type="range" min="0" max={k==='h'?359:100} value={base[k]} onChange={e=>update(k,Number(e.target.value))} style={{background:k==='h'?'linear-gradient(90deg,red,yellow,lime,cyan,blue,magenta,red)':`linear-gradient(90deg,${hslToHex({...base,[k]:0})},${hslToHex({...base,[k]:100})})`}}/></label>)}
          <label className="slider"><span>Value / Brightness <b>{Math.round(hsv.v)}%</b></span><input type="range" min="0" max="100" value={hsv.v} onChange={e=>setBase(hsvToHsl({...hsv,v:Number(e.target.value)}))} style={{background:`linear-gradient(90deg,#0b0f16, hsl(${hsv.h} 100% 50%), #ffffff)`}}/></label>
        </div>
      </section>

      <section className="panel harmonies">
        <div className="section-head">
          <div>
            <span className="eyebrow">02 / COLOR THEORY</span>
            <h2>Choose a harmony</h2>
          </div>
          <span className="muted">9 schemes</span>
        </div>
        <div className="scheme-grid">{schemes.map((s,i)=><button key={s.name} aria-pressed={active===i} className={'scheme '+(active===i?'selected':'')} onClick={()=>{setActive(i);logger.info("Color harmony selected",{harmony:schemes[i].name});}}><div className="mini-strip">{palette(base,i).map((c,j)=><span key={j} style={{background:hslToHex(c)}}/>)}</div><strong>{s.name}</strong><small>{s.detail}</small></button>)}</div>
        <div className="section-head current"><h3>{schemes[active].name}</h3><button className="outline" onClick={()=>copy(colors.map(hslToHex).join(', '))}>Copy palette</button></div>
        <div className="strip">{colors.map((c,i)=>swatch(c,i,i===0?'Base':`Color ${i+1}`))}</div>
      </section>
    </div>

    <section className="panel ramps">
      <div className="section-head">
        <div>
          <span className="eyebrow">03 / PALETTE VARIATIONS</span>
          <h2>Light, shadow & hue shifts</h2>
          <p>Each harmony color gets its own seven-step ramp for shading, tinting, and hue-shifted rendering.</p>
        </div>
        <button className="outline" onClick={()=>copy(colors.map(c=>ramp(c,effectiveShift,mode).map(hslToHex).join(', ')).join('\n'))}>Copy all ramps</button>
      </div>
      <div className="ramp-settings">
        <div className="segmented">{[['classic','Classic'],['shifted','Hue shifted'],['muted','Muted']].map(([id,label])=><button key={id} aria-pressed={mode===id} className={mode===id?'selected':''} onClick={()=>{setMode(id);logger.info("Color variation changed",{mode:id});}}>{label}</button>)}</div>
        <label className="slider"><span>Hue shift (shadow → light) <b>{effectiveShift>0?'+':''}{effectiveShift}°</b></span><input type="range" min="-60" max="60" value={shift} disabled={mode==='classic'} onChange={e=>setShift(Number(e.target.value))} onPointerUp={e=>logger.debug("Hue shift adjusted",{degrees:Number(e.currentTarget.value)})} onKeyUp={e=>logger.debug("Hue shift adjusted",{degrees:Number(e.currentTarget.value)})}/></label>
      </div>
      <p className="hint">Positive shifts make highlights warmer on the wheel and shadows cooler. Reverse it to explore stylized lighting, UI themes, or character rendering palettes.</p>
      {colors.map((c,i)=><div key={i} className="ramp-row"><div className="ramp-label"><span className="dot" style={{background:hslToHex(c)}}/> <strong>{i===0?'Base':`Color ${i+1}`}</strong><small>{Math.round(c.h)}° hue</small></div><div className="strip">{ramp(c,effectiveShift,mode).map((v,j)=>swatch(v,j,['Deep','Shadow','Midtone','Base','Light','Tint','Highlight'][j]))}</div></div>)}
    </section>

    <section className="panel examples-panel">
      <div className="section-head">
        <div>
          <span className="eyebrow">04 / EXAMPLES</span>
          <h2>Examples in context</h2>
          <p>All examples follow the selected variation mode and hue shift. Preview tones adapt for contrast in light and dark mode.</p>
        </div>
        <button className="outline" onClick={()=>{setPreviewDark(!previewDark);logger.info("Preview theme changed",{theme:previewDark?"light":"dark"});}}>{previewDark?'Light':'Dark'} examples</button>
      </div>

      <div className="ramp-settings"><div className="segmented">{[['classic','Classic'],['shifted','Hue shifted'],['muted','Muted']].map(([id,label])=><button key={id} aria-pressed={mode===id} className={mode===id?'selected':''} onClick={()=>{setMode(id);logger.info("Color variation changed",{mode:id});}}>{label}</button>)}</div><span className="muted">{mode==='classic'?'Fixed hue':`Hue shift: ${effectiveShift}°`} · Live preview</span></div>
      <div className="mini-strip" style={{marginBottom:12}}>{series.map((color,i)=><span key={i} style={{background:color}} title={color}/>)}</div>
      <div className="examples-grid" style={{background:pageTone}}>
        <article className="example-card dashboard-example" style={{background:surface, color:bodyText}}>
          <div className="dashboard-sidebar" style={{background:sidebar, color:readableText(sidebar)}}>
            <div className="dash-identity"><span className="dash-brand" style={{background:primary,color:readableText(primary)}}>C</span><strong>Color Studio</strong></div>
            <div className="dash-nav" aria-label="Example dashboard navigation">
              {['Overview','Performance','Reports','Users'].map((label,i)=><div key={label} className="dash-link" style={i===0?{background:primary,color:readableText(primary)}:undefined}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{i===0?<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>:i===1?<><path d="M3 20V4M3 20h18M6 15l5-6 4 3 6-7"/></>:i===2?<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></>:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0116 0v2"/></>}</svg><span>{label}</span></div>)}
            </div>
          </div>
          <div className="dashboard-main">
            <div className="dashboard-topbar">
              <div>
                <small style={{color:softText}}>Dashboard</small>
                <h3>Conversion snapshot</h3>
              </div>
              <button className="mini-action" style={{background:accent, color:readableText(accent)}}>Export</button>
            </div>
            <div className="stats-grid">
              {['Revenue','Traffic','Signups'].map((label, i)=><div className="stat-box" key={label} style={{background:i===0?primaryRamp[6]:mutedSurface}}><small style={{color:i===0?readableText(primaryRamp[6]):softText}}>{label}</small><strong style={{color:i===0?readableText(primaryRamp[6]):bodyText}}>{['$48.2k','182k','1,249'][i]}</strong><div className="sparkline"><span style={{background:series[i%series.length]}} /><span style={{background:series[(i+1)%series.length]}} /><span style={{background:series[(i+2)%series.length]}} /><span style={{background:series[(i+3)%series.length]}} /></div></div>)}
            </div>
            <div className="chart-card" style={{background:mutedSurface}}>
              <div className="chart-row"><span>Weekly trend</span><span style={{color:softText}}>Last 7 days</span></div>
              <div className="bar-chart">
                {[48,74,59,82,68,91,77].map((n,i)=><span key={i} style={{height:`${n}%`, background:series[i%series.length]}} />)}
              </div>
            </div>
          </div>
        </article>

        <article className="example-card banner-example" style={{background:`linear-gradient(135deg, ${primaryRamp[1]}, ${accent}, ${secondary})`, color:readableText(sidebar)}}>
          <div className="banner-copy" style={{background:sidebar,color:readableText(sidebar),padding:20,borderRadius:16}}>
            <span className="banner-chip">Marketing banner</span>
            <h3>Launch bold color systems faster</h3>
            <p>Turn one picked color into presentation-ready palettes and examples.</p>
            <div className="banner-actions">
              <button style={{background:accentRamp[6], color:readableText(accentRamp[6])}}>Explore</button>
              <button className="ghost-light" style={{color:readableText(sidebar),borderColor:readableText(sidebar)}}>See examples</button>
            </div>
          </div>
          <div className="banner-orbs">
            <span style={{background:primaryRamp[5]}} />
            <span style={{background:accentRamp[6]}} />
            <span style={{background:secondary}} />
          </div>
        </article>

        <article className="example-card cards-example" style={{background:surface, color:bodyText}}>
          <div className="example-head"><h3>Cards</h3><small style={{color:softText}}>Product / content previews</small></div>
          <div className="cards-row">
            {series.map((color, i)=><div key={i} className="mini-card" style={{background:mutedSurface}}><div className="mini-card-media" style={{background:`linear-gradient(135deg, ${color}, ${ramps[i][6]})`}} /><div className="mini-card-copy"><strong>{['Starter','Growth','Pro','Studio','Enterprise'][i]}</strong><p style={{color:softText}}>Flexible palette usage for cards, promos, or collections.</p><button style={{background:color, color:readableText(color)}}>{'Select'}</button></div></div>)}
          </div>
        </article>

        <article className="example-card modal-example" style={{background:primaryRamp[0]}}>
          <div className="modal-window" style={{background:surface, color:bodyText}}>
            <div className="modal-top"><span className="modal-badge" style={{background:accent, color:readableText(accent)}}>Pop-up</span><button className="close-dot">×</button></div>
            <h3>Save this palette?</h3>
            <p style={{color:softText}}>Store the harmony set, hue-shift ramps, and UI examples as a reusable preset.</p>
            <div className="modal-strip">{series.slice(0,5).map((value, i)=><span key={i} style={{background:value}} />)}</div>
            <div className="modal-actions"><button className="ghost" style={{borderColor:primaryRamp[2], color:bodyText}}>Later</button><button style={{background:primary, color:readableText(primary)}}>Save preset</button></div>
          </div>
        </article>
      </div>
    </section>

    <footer aria-live="polite" className="status">{notice||'Tip: click any swatch to copy its HEX code.'}</footer>
  </div>;
}
