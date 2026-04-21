import { useState } from 'react';
import { useApp } from '../store/appStore';
import { MeetingCard } from '../components/UIComponents';
import { Search, Plus } from 'lucide-react';

const SENTIMENTS = ['all', 'positive', 'neutral', 'negative', 'mixed'];

export default function AllMeetingsPage() {
  const { meetings, navigateTo } = useApp();
  const [q, setQ] = useState('');
  const [sentiment, setSentiment] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  let filtered = [...meetings];
  if (q.trim()) {
    const lq = q.toLowerCase();
    filtered = filtered.filter(m =>
      (m.title || '').toLowerCase().includes(lq) ||
      (m.summary || '').toLowerCase().includes(lq) ||
      (m.topicTags || []).some(t => t.toLowerCase().includes(lq))
    );
  }
  if (sentiment !== 'all') {
    filtered = filtered.filter(m => (m.sentiment || 'neutral') === sentiment);
  }
  if (sortBy === 'newest') filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  else if (sortBy === 'oldest') filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  else if (sortBy === 'actions') filtered.sort((a, b) => (b.actionItems?.length || 0) - (a.actionItems?.length || 0));

  return (
    <div className="page fade-in">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">All Meetings</h1>
          <p className="page-sub">{meetings.length} meetings · {filtered.length} shown</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigateTo('new')}>
          <Plus size={15} /> New
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-4" style={{ padding: '14px 16px' }}>
        <div className="flex gap-3 items-center flex-wrap">
          <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ color: 'var(--text3)', flexShrink: 0 }} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search meetings..." />
          </div>
          <select className="select" style={{ width: 130 }} value={sentiment} onChange={e => setSentiment(e.target.value)}>
            {SENTIMENTS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select className="select" style={{ width: 130 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="actions">Most actions</option>
          </select>
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>No meetings found</h3>
            <p>{meetings.length === 0 ? 'Analyze your first meeting to see it here.' : 'Try adjusting your filters.'}</p>
            {meetings.length === 0 && (
              <button className="btn btn-primary" onClick={() => navigateTo('new')}>
                <Plus size={15} /> New Meeting
              </button>
            )}
          </div>
        ) : (
          filtered.map(m => (
            <MeetingCard key={m.id} meeting={m} onClick={() => navigateTo('meeting-detail', m.id)} />
          ))
        )}
      </div>
    </div>
  );
}
