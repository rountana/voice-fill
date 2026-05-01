export const CSS = `
.vf-widget {
  position: fixed;
  z-index: 2147483647;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  font-family: system-ui, -apple-system, sans-serif;
}

/* ── Mic button ─────────────────────────────────────────── */
.vf-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: none;
  background: #4F46E5;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(0,0,0,.22);
  transition: background .18s, transform .1s, box-shadow .18s;
  flex-shrink: 0;
}
.vf-btn:hover  { transform: scale(1.06); box-shadow: 0 6px 18px rgba(0,0,0,.28); }
.vf-btn:active { transform: scale(0.96); }

.vf-btn.vf-listening  { background: #EF4444; animation: vf-pulse 1.4s ease-in-out infinite; }
.vf-btn.vf-processing { background: #F59E0B; }
.vf-btn.vf-success    { background: #10B981; }
.vf-btn.vf-error      { background: #EF4444; }

@keyframes vf-pulse {
  0%, 100% { box-shadow: 0 4px 14px rgba(239,68,68,.35); }
  50%       { box-shadow: 0 4px 28px rgba(239,68,68,.75); }
}

/* spinner overlay inside button */
.vf-spinner {
  display: none;
  width: 22px;
  height: 22px;
  border: 3px solid rgba(255,255,255,.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: vf-spin .7s linear infinite;
}
.vf-btn.vf-processing .vf-mic-icon { display: none; }
.vf-btn.vf-processing .vf-spinner  { display: block; }

@keyframes vf-spin {
  to { transform: rotate(360deg); }
}

/* ── Transcript panel ───────────────────────────────────── */
.vf-panel {
  width: 290px;
  background: #fff;
  border-radius: 14px;
  padding: 14px 16px 12px;
  box-shadow: 0 6px 28px rgba(0,0,0,.13);
  display: none;
  flex-direction: column;
  gap: 6px;
}
.vf-panel.vf-open { display: flex; }

.vf-transcript {
  font-size: 15px;
  line-height: 1.45;
  min-height: 22px;
  color: #111827;
  word-break: break-word;
}
.vf-transcript.vf-interim { color: #9CA3AF; }

.vf-status-bar {
  font-size: 12px;
  color: #6B7280;
  display: flex;
  align-items: center;
  gap: 6px;
}
.vf-status-bar.vf-err { color: #DC2626; }
.vf-status-bar.vf-ok  { color: #059669; }

/* ── Field highlight ────────────────────────────────────── */
.vf-field-flash {
  animation: vf-flash 1.1s ease forwards;
}
@keyframes vf-flash {
  0%   { outline: 3px solid transparent; outline-offset: 2px; }
  15%  { outline: 3px solid #4F46E5;     outline-offset: 2px; }
  75%  { outline: 3px solid #4F46E5;     outline-offset: 2px; }
  100% { outline: 3px solid transparent; outline-offset: 2px; }
}
`
