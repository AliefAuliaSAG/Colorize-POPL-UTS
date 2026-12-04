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
