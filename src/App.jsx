import { useEffect, useState } from 'react';
import Auth from './components/Auth';
import Calculators from './components/Calculators';
import LogBoard from './components/LogBoard';
import { Posts, Profile, Users } from './components/Social';
import { FOODS, FOOD_TRACKER } from './config/foods';
import { api } from './utils/api';
import { uid } from './utils/stats';
import CustomBuilder from './components/CustomBuilder';
import TrackerView from './components/TrackerView';
import { THEMES } from './config/trackers';
import { useStore } from './store/useStore';
import { exportJSON, importJSON, importPDF } from './utils/io';

function Main({ me, setMe, logout }) {
  const [state, update, status] = useStore();
  const [active, setActive] = useState('habit');
  if (!state) return <p style={{ padding: 24 }}>{status}</p>;
  const tracker = state.trackers.find(t => t.id === active);
  const foods = state.entries.foods ?? FOODS;
  const pages = ['Food library', 'Calculators', 'Public post', 'Profile', ...(me.role === 'admin' ? ['Users'] : [])];

  const restore = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = await importJSON(file);
      if (window.confirm('Replace all current data with this backup?')) { update(data); setActive(data.trackers[0]?.id ?? 'new'); }
    } catch (err) { window.alert(`Import failed: ${err.message}`); }
  };

  const restorePDF = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { tracker: t, rows } = await importPDF(file);
      update(s => ({
        trackers: s.trackers.some(x => x.id === t.id) ? s.trackers : [...s.trackers, t],
        entries: { ...s.entries, [t.id]: [...new Map([...(s.entries[t.id] ?? []), ...rows].map(r => [r.id, r])).values()] },
      }));
      setActive(t.id);
    } catch (err) { window.alert(`Import failed: ${err.message}`); }
  };

  const remove = () => {
    if (!window.confirm(`Delete "${tracker.name}" and its entries?`)) return;
    update(s => ({ trackers: s.trackers.filter(t => t.id !== active), entries: { ...s.entries, [active]: [] } }));
    setActive('new');
  };

  return (
    <div className="app">
      <nav>
        <h2>Habit Tracker</h2>
        <small className="muted" role="status">{status}</small>
        {state.trackers.map(t => <button key={t.id} aria-current={t.id === active} onClick={() => setActive(t.id)}>{t.name}</button>)}
        {pages.map(p => <button key={p} aria-current={p === active} onClick={() => setActive(p)}>{p}</button>)}
        <button onClick={logout}>Log out</button>
        <button aria-current={active === 'new'} onClick={() => setActive('new')}>+ Custom tracker</button>
      </nav>
      <main>
        <header className="row">
          <h1>{tracker?.name ?? (active === 'new' ? 'New tracker' : active)}</h1>
          <select value={state.theme} aria-label="Theme" onChange={e => update({ theme: e.target.value })}>{THEMES.map(t => <option key={t}>{t}</option>)}</select>
          <label className="file">Accent<input type="color" value={state.accent || '#1565ff'} onChange={e => update({ accent: e.target.value })} /></label>
          {state.accent && <button onClick={() => update({ accent: '' })}>Reset accent</button>}
          <label className="file">Import PDF<input type="file" accept=".pdf" onChange={restorePDF} /></label>
          <button onClick={() => exportJSON(state)}>Back up data</button>
          <label className="file">Import backup<input type="file" accept=".json" onChange={restore} /></label>
          {tracker && !['habit', 'expense', 'workout', 'meals', 'study'].includes(active) && <button onClick={remove}>Delete tracker</button>}
        </header>
        {tracker
          ? <TrackerView foods={foods} key={active} tracker={tracker} rows={state.entries[active] ?? []}
              onRows={rows => update(s => ({ entries: { ...s.entries, [active]: rows } }))}
              onTracker={next => update(s => ({ trackers: s.trackers.map(t => (t.id === next.id ? next : t)) }))} />
          : active === 'Food library' ? <LogBoard hideDate tracker={FOOD_TRACKER} rows={foods}
              onAdd={v => update(s => ({ entries: { ...s.entries, foods: [...foods, { ...v, id: uid() }] } }))}
              onUpdate={v => update(s => ({ entries: { ...s.entries, foods: foods.map(x => (x.id === v.id ? { ...v, date: x.date } : x)) } }))}
              onDelete={id => update(s => ({ entries: { ...s.entries, foods: foods.filter(x => x.id !== id) } }))} />
          : active === 'Calculators' ? <Calculators me={me} />
          : active === 'Public post' ? <Posts me={me} />
          : active === 'Profile' ? <Profile me={me} setMe={setMe} logout={logout} />
          : active === 'Users' && me.role === 'admin' ? <Users me={me} />
          : <CustomBuilder onCreate={t => { update(s => ({ trackers: [...s.trackers, t] })); setActive(t.id); }} />}
      </main>
    </div>
  );
}

export default function App() {
  const [me, setMe] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('token'));
  useEffect(() => {
    if (!ready) api('me').then(setMe).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);
  const logout = async () => {
    await api('logout', 'POST').catch(() => {});
    localStorage.removeItem('token');
    setMe(null);
  };
  if (!ready) return null;
  return me ? <Main key={me.id} me={me} setMe={setMe} logout={logout} /> : <Auth onLogin={setMe} />;
}
