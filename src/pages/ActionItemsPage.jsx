import { useState } from 'react';
import { useApp } from '../store/appStore';
import { ActionItemRow } from '../components/UIComponents';
import { CheckSquare } from 'lucide-react';

const FILTERS = ['all', 'pending', 'done'];
const PRIORITIES = ['all', 'high', 'medium', 'low'];

export default function ActionItemsPage() {
  const { meetings, toggleActionItem } = useApp();
  const [filter, setFilter] = useState('all');
  const [priority, setPriority] = useState('all');
  const [search, setSearch] = useState('');

  // Flatten all action items with meeting context
  const allItems = meetings.flatMap(m =>
    (m.actionItems || []).map((item, idx) => ({ ...item, meetingId: m.id, meetingTitle: m.title, idx }))
  );

  let filtered = allItems;
  if (filter === 'pending') filtered = filtered.filter(i => !i.done);
  if (filter === 'done') filtered = filtered.filter(i => i.done);
  if (priority !== 'all') filtered = filtered.filter(i => i.priority === priority);
  if (search.trim()) {
    const lq = search.toLowerCase();
    filtered = filtered.filter(i =>
      i.task.toLowerCase().includes(lq) ||
      (i.assignee || '').toLowerCase().includes(lq)
    );
  }

  const totalDone = allItems.filter(i => i.done).length;
  const completionRate = allItems.length > 0 ? Math.round((totalDone / allItems.length) * 100) : 0;

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Action Items</h1>
        <p className="page-sub">{totalDone}/{allItems.length} completed · {completionRate}% done across all meetings</p>
      </div>

      {/* Stats */}
      <div className="grid-3 mb-4">
        {['high', 'medium', 'low'].map(p => {
          const count = allItems.filter(i => i.priority === p).length;
          const done = allItems.filter(i => i.priority === p && i.done).length;
          return (
            <div key={p} className="card card-sm">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', textTransform: 'capitalize' }}>{p} Priority</span>
                <span style={{ fontSize: 18, fontWeight: 800 }}>{count}</span>
              </div>
              <div className="bar-track mt-2">
                <div className="bar-fill" style={{
                  width: count > 0 ? `${(done / count) * 100}%` : '0%',
                  background: p === 'high' ? 'var(--negative)' : p === 'medium' ? 'var(--mixed)' : 'var(--positive)'
                }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{done}/{count} done</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap items-center">
        <div className="tabs" style={{ flex: '0 0 auto', margin: 0 }}>
          {FILTERS.map(f => (
            <button key={f} className={`tab${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}
              style={{ padding: '6px 14px' }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <select className="select" style={{ width: 120 }} value={priority} onChange={e => setPriority(e.target.value)}>
          {PRIORITIES.map(p => <option key={p} value={p}>{p === 'all' ? 'All Priority' : p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
        </select>
        <input className="input" style={{ flex: 1, minWidth: 160 }} placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Items grouped by meeting */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><CheckSquare size={48} style={{opacity:.3}}/></div>
          <h3>No action items</h3>
          <p>Analyze a meeting to automatically extract action items.</p>
        </div>
      ) : (
        (() => {
          const grouped = {};
          filtered.forEach(item => {
            if (!grouped[item.meetingId]) grouped[item.meetingId] = { title: item.meetingTitle, items: [] };
            grouped[item.meetingId].items.push(item);
          });
          return Object.entries(grouped).map(([mid, group]) => (
            <div key={mid} className="card mb-4">
              <div className="section-title" style={{ marginBottom: 8, fontSize: 12 }}>
                🎙 {group.title || 'Untitled Meeting'}
              </div>
              {group.items.map((item) => (
                <ActionItemRow
                  key={`${item.meetingId}-${item.idx}`}
                  item={item}
                  onToggle={() => toggleActionItem(item.meetingId, item.idx)}
                />
              ))}
            </div>
          ));
        })()
      )}
    </div>
  );
}
