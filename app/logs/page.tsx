'use client';

import Link from 'next/link';
import {useEffect, useState} from 'react';
import {clearLogs, getLogs, LOG_EVENT, LOG_KEY, logger, type LogEntry, type LogLevel} from '../logger';

const levels: LogLevel[] = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [level, setLevel] = useState('ALL');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const refresh = () => setLogs(getLogs());
    const storage = (event: StorageEvent) => { if (event.key === LOG_KEY || event.key === null) refresh(); };
    const initial = window.setTimeout(refresh, 0);
    window.addEventListener(LOG_EVENT, refresh);
    window.addEventListener('storage', storage);
    return () => {
      window.clearTimeout(initial);
      window.removeEventListener(LOG_EVENT, refresh);
      window.removeEventListener('storage', storage);
    };
  }, []);
  const filtered = logs.filter(log => (level === 'ALL' || log.level === level) &&
    JSON.stringify(log).toLowerCase().includes(search.toLowerCase()));
  function exportLogs() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(filtered, null, 2)], {type:'application/json'}));
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'colorize-logs.json'; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <main className="studio log-dashboard">
    <header className="mast"><div><span className="eyebrow">COLOR STUDIO / MONITORING</span><h1>Activity logs<span>.</span></h1><p>Local activity history · live updates · latest 500 records</p></div><Link className="outline" href="/">Back to Colorize</Link></header>
    <div className="log-summary">{levels.map(item => <button className="panel log-stat" key={item} onClick={() => setLevel(item)} aria-pressed={level === item}><span className={'log-level '+item.toLowerCase()}>{item}</span><strong>{logs.filter(log => log.level === item).length}</strong></button>)}</div>
    <section className="panel log-panel">
      <div className="log-toolbar">
        <input aria-label="Search logs" placeholder="Search logs..." value={search} onChange={e => setSearch(e.target.value)}/>
        <select aria-label="Filter level" value={level} onChange={e => setLevel(e.target.value)}><option value="ALL">All levels</option>{levels.map(item => <option key={item}>{item}</option>)}</select>
        <button className="outline" onClick={exportLogs}>Export JSON</button>
        <button className="outline" onClick={() => {if (window.confirm('Clear all local logs?')) {try {clearLogs();setNotice('Logs cleared.');} catch {setNotice('Unable to clear storage.');}}}}>Clear logs</button>
        <button className="outline" onClick={() => {logger.debug('Test event',{source:'dashboard'});logger.info('Test event',{source:'dashboard'});logger.warn('Simulated warning',{source:'dashboard'});logger.error('Simulated error',{source:'dashboard'});setNotice('Four simulated records generated.');}}>Generate test logs</button>
      </div>
      <p role="status" className="log-meta">{notice || ('Showing '+filtered.length+' of '+logs.length+' records')}</p>
      <div className="log-table-wrap"><table className="log-table"><thead><tr><th>Time (local)</th><th>Level</th><th>Message</th><th>Details</th></tr></thead><tbody>
        {filtered.map((log,index) => <tr key={log.timestamp+'-'+index}><td>{new Date(log.timestamp).toLocaleString()}</td><td><span className={'log-level '+log.level.toLowerCase()}>{log.level}</span></td><td>{log.message}</td><td><code>{log.data ? JSON.stringify(log.data) : '—'}</code></td></tr>)}
        {!filtered.length && <tr><td colSpan={4}>No matching logs. Use Colorize or generate test logs.</td></tr>}
      </tbody></table></div>
    </section>
    <p className="log-meta">Stored only in this browser and origin. Not a centralized server log. Test events are simulated.</p>
  </main>;
}
