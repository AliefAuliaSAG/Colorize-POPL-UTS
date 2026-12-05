import test from 'node:test';
import assert from 'node:assert/strict';
import {logger} from '../app/logger.ts';
test('logger emits structured records at matching console levels', (t)=>{
  for (const level of ['info','warn','error']) {
    const spy=t.mock.method(console,level,()=>{});
    logger[level]('example',{mode:'classic'});
    const entry=spy.mock.calls[0].arguments[0];
    assert.equal(entry.level,level.toUpperCase());
    assert.equal(entry.application,'Colorize');
    assert.equal(entry.message,'example');
    assert.equal(entry.data.mode,'classic');
    assert.ok(Number.isFinite(Date.parse(entry.timestamp)));
  }
});

test('local history is bounded, newest first and clearable', async (t)=>{
  const {getLogs,clearLogs,LOG_LIMIT}=await import('../app/logger.ts');
  const store=new Map();
  const previous=Object.getOwnPropertyDescriptor(globalThis,'window');
  Object.defineProperty(globalThis,'window',{configurable:true,value:{
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    dispatchEvent:()=>true
  }});
  t.after(()=>{if(previous)Object.defineProperty(globalThis,'window',previous);else delete globalThis.window;});
  t.mock.method(console,'info',()=>{});
  for(let i=0;i<LOG_LIMIT+2;i++)logger.info('event',{i});
  assert.equal(getLogs().length,LOG_LIMIT);
  assert.equal(getLogs()[0].data.i,LOG_LIMIT+1);
  clearLogs();
  assert.deepEqual(getLogs(),[]);
});
