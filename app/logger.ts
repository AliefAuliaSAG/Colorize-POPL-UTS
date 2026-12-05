export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
type LogData = Record<string, unknown>;
export type LogEntry = { timestamp: string; application: string; level: LogLevel; message: string; data?: LogData };
export const LOG_KEY = 'colorize.logs.v1';
export const LOG_EVENT = 'colorize:logs';
export const LOG_LIMIT = 500;
export function getLogs(): LogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const entries = JSON.parse(window.localStorage.getItem(LOG_KEY) ?? '[]');
    return Array.isArray(entries) ? entries : [];
  } catch { return []; }
}
export function clearLogs() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(LOG_KEY);
  window.dispatchEvent(new Event(LOG_EVENT));
}
function writeLog(level: LogLevel, message: string, data?: LogData) {
  const entry: LogEntry = { timestamp: new Date().toISOString(), application: 'Colorize', level, message, data };
  switch (level) {
    case 'DEBUG': console.debug(entry); break;
    case 'INFO': console.info(entry); break;
    case 'WARN': console.warn(entry); break;
    case 'ERROR': console.error(entry); break;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOG_KEY, JSON.stringify([entry, ...getLogs()].slice(0, LOG_LIMIT)));
      window.dispatchEvent(new Event(LOG_EVENT));
    } catch { console.warn('Colorize: log storage unavailable'); }
  }
}
export const logger = {
  debug: (message: string, data?: LogData) => writeLog('DEBUG', message, data),
  info: (message: string, data?: LogData) => writeLog('INFO', message, data),
  warn: (message: string, data?: LogData) => writeLog('WARN', message, data),
  error: (message: string, data?: LogData) => writeLog('ERROR', message, data),
};
