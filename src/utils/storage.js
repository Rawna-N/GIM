// Small, safe wrapper around localStorage (private mode / quota errors never crash the app).
export const storage = {
  getRaw(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  },
  setRaw(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* ignore */ }
  },
  get(key) {
    const raw = this.getRaw(key);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  },
  set(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {
      console.warn('[GIM] Could not persist data:', e?.message);
    }
  },
  remove(key) {
    try { window.localStorage.removeItem(key); } catch { /* ignore */ }
  },
};
