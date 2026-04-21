import { useState } from 'react';
import { useApp } from '../store/appStore';
import { MeetingCard, SentimentBadge, TopicTag } from '../components/UIComponents';
import { Search as SearchIcon } from 'lucide-react';

export default function SearchPage() {
  const { meetings, navigateTo } = useApp();
  const [q, setQ] = useState('');
  const [sentiment, setSentiment] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const results = q.trim().length < 2 ? [] : meetings.filter(m => {
    const lq = q.toLowerCase();
    const matchText = (
      (m.title || '').toLowerCase().includes(lq) ||
      (m.summary || '').toLowerCase().includes(lq) ||
      (m.keyDecisions || []).some(d => d.toLowerCase().includes(lq)) ||
      (m.actionItems || []).some(a => a.task.toLowerCase().includes(lq)) ||
      (m.topicTags || []).some(t => t.toLowerCase().includes(lq)) ||
      (m.transcript || []).some(msg => msg.message?.toLowerCase().includes(lq))
    );
    const matchSentiment = sentiment === 'all' || m.sentiment === sentiment;
    const date = new Date(m.createdAt);
    const matchFrom = !dateFrom || date >= new Date(dateFrom);
    const matchTo = !dateTo || date <= new Date(dateTo + 'T23:59:59');
    return matchText && matchSentiment && matchFrom && matchTo;
  });

  // Highlight matching text
  const highlight = (text, query) => {
    if (!query || !text) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>{text.slice(0, idx)}<mark style={{ background: 'var(--accent-dim)', color: 'var(--accent)', borderRadius: 2, padding: '0 2px' }}>{text.slice(idx, idx + query.length)}</mark>{text.slice(idx + query.length)}</>
    );
  };

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Search</h1>
        <p className="page-sub">Search across all meetings, decisions, action items, and transcripts</p>
      </div>

      <div className="card mb-4" style={{ padding: '16px 20px' }}>
        <div className="search-bar" style={{ marginBottom: 12 }}>
          <SearchIcon size={16} style={{ color: 'var(--text3)' }} />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search meetings, decisions, tasks, topics..."
            autoFocus
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <select className="select" style={{ width: 140 }} value={sentiment} onChange={e => setSentiment(e.target.value)}>
            <option value="all">All Sentiments</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
            <option value="mixed">Mixed</option>
          </select>
          <div className="flex items-center gap-2">
            <label style={{ fontSize: 12, color: 'var(--text2)', flexShrink: 0 }}>From</label>
            <input type="date" className="input" style={{ width: 140 }} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <label style={{ fontSize: 12, color: 'var(--text2)', flexShrink: 0 }}>To</label>
            <input type="date" className="input" style={{ width: 140 }} value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      {q.trim().length >= 2 && (
        <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 12 }}>
          {results.length} result{results.length !== 1 ? 's' : ''} for "<span className="hl">{q}</span>"
        </div>
      )}

      {q.trim().length < 2 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>Start typing to search</h3>
          <p>Type at least 2 characters to search across all your meetings</p>
        </div>
      ) : results.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">😕</div>
          <h3>No results found</h3>
          <p>Try different keywords or adjust your filters</p>
        </div>
      ) : (
        <div className="card">
          {results.map(m => (
            <div key={m.id} className="meeting-card" onClick={() => navigateTo('meeting-detail', m.id)}>
              <div className="mc-icon">🎙</div>
              <div className="mc-body">
                <div className="mc-title">{highlight(m.title || 'Untitled Meeting', q)}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 3 }}>
                  {highlight((m.summary || '').slice(0, 100) + (m.summary?.length > 100 ? '…' : ''), q)}
                </div>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {m.topicTags?.slice(0, 3).map(t => <TopicTag key={t} tag={t} />)}
                </div>
              </div>
              <div className="mc-right">
                <SentimentBadge sentiment={m.sentiment} />
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                  {new Date(m.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
