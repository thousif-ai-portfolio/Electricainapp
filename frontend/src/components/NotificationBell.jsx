import { useEffect, useRef, useState } from 'react';
import api from '../api/client.js';
import Icon from './Icon.jsx';
import { exactDate, friendlyDate } from '../utils/format.js';
import { useAuth } from '../auth/AuthContext.jsx';

// Navbar bell: polls /api/notifications every 30s, shows an unread badge, and
// opens a dropdown with the latest items. Opening it marks everything read.
export default function NotificationBell() {
  const { isLoggedIn } = useAuth();
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) return;

    let cancelled = false;
    async function poll() {
      try {
        const { data } = await api.get('/api/notifications');
        if (!cancelled) {
          setUnread(data.unread);
          setItems(data.items);
        }
      } catch {
        // Ignore polling errors (e.g. token expired) — the next poll retries.
      }
    }

    poll();
    const interval = setInterval(poll, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isLoggedIn]);

  // Close the dropdown when clicking anywhere else.
  useEffect(() => {
    function onClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (!isLoggedIn) return null;

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      try {
        await api.post('/api/notifications/read-all');
        setUnread(0);
      } catch { /* non-fatal */ }
    }
  }

  return (
    <div className="bell-wrap" ref={wrapRef}>
      <button className="bell-btn" onClick={toggle} aria-label="Notifications">
        <Icon name="bell" size={19} />
        {unread > 0 && <span className="bell-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="bell-dropdown">
          <div className="bell-head">Notifications</div>
          {items.length === 0 ? (
            <p className="muted small bell-empty">Nothing yet.</p>
          ) : (
            items.map((n) => (
              <div key={n.id} className={`bell-item ${n.isRead ? '' : 'unread'}`}>
                <div>{n.message}</div>
                <div className="muted small" title={exactDate(n.createdAt)}>{friendlyDate(n.createdAt)}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
