const memory = new Map();
const dirty = new Set();
export function read(key,fallback=null) {
  if (dirty.has(key)) return memory.get(key) ?? fallback;
  try { return JSON.parse(localStorage.getItem(key)) ?? memory.get(key) ?? fallback; }
  catch { return memory.get(key) ?? fallback; }
}
export function write(key,value) {
  memory.set(key,value);
  try {
    if (value === null) localStorage.removeItem(key); else localStorage.setItem(key,JSON.stringify(value));
    dirty.delete(key);
  } catch { dirty.add(key); }
}
export function forget() {
  const keys = new Set([...memory.keys(),...dirty]);
  try { for (let i=0;i<localStorage.length;i++) keys.add(localStorage.key(i)); } catch {}
  for (const key of keys) if (key?.startsWith('xl_')) write(key,null);
}
