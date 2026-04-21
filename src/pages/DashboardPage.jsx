import { useApp } from '../store/appStore';
import { MeetingCard, MetricCard, SentimentBadge } from '../components/UIComponents';
import { Plus, TrendingUp, CheckSquare, Users } from 'lucide-react';

export default function DashboardPage() {
  const { meetings, navigateTo } = useApp();

  const totalActions = meetings.reduce((s, m) => s + (m.actionItems?.length || 0), 0);
  const doneActions = meetings.reduce((s, m) => s + (m.actionItems?.filter(a => a.done).length || 0), 0);
  const completionRate = totalActions > 0 ? Math.round((doneActions / totalActions) * 100) : 0;
  const uniqueSpeakers = new Set(meetings.flatMap(m => (m.speakers || []).map(s => s.name))).size;

  const sentimentCount = meetings.reduce((acc, m) => {
    const s = m.sentiment || 'neutral';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const recentMeetings = meetings.slice(0, 8);

  return (
    <div className="page fade-in">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">{meetings.length} meetings analyzed · All your insights in one place</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigateTo('new')}>
          <Plus size={15} /> New Meeting
        </button>
      </div>

      <div className="grid-4 mb-4">
        <MetricCard value={meetings.length} label="Total Meetings" icon="🎙" />
        <MetricCard value={totalActions} label="Action Items" icon="✅" />
        <MetricCard value={`${completionRate}%`} label="Completion Rate" icon="📈" />
        <MetricCard value={uniqueSpeakers} label="Speakers" icon="👥" />
      </div>

      {meetings.length > 0 && (
        <div className="grid-2 gap-4 mt-4">
          <div className="card">
            <div className="section-title"><TrendingUp size={15} style={{color:'var(--accent)'}} /> Sentiment Overview</div>
            <div className="flex gap-3 flex-wrap mt-2">
              {Object.entries(sentimentCount).map(([s, n]) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SentimentBadge sentiment={s} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{n}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="section-title"><CheckSquare size={15} style={{color:'var(--accent)'}} /> Action Progress</div>
            <div style={{ marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>
                <span>{doneActions} done</span><span>{totalActions - doneActions} pending</span>
              </div>
              <div className="bar-track" style={{ height: 10 }}>
                <div className="bar-fill" style={{ width: `${completionRate}%`, background: 'var(--accent)' }} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginTop: 10 }}>{completionRate}%</div>
            </div>
          </div>
        </div>
      )}

      <div className="card mt-4">
        <div className="section-title"><Users size={15} style={{color:'var(--accent)'}} /> Recent Meetings</div>
        {recentMeetings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎙</div>
            <h3>No meetings yet</h3>
            <p>Paste a transcript to analyze your first meeting with AI</p>
            <button className="btn btn-primary" onClick={() => navigateTo('new')}>
              <Plus size={15} /> Analyze First Meeting
            </button>
          </div>
        ) : (
          recentMeetings.map(m => (
            <MeetingCard key={m.id} meeting={m} onClick={() => navigateTo('meeting-detail', m.id)} />
          ))
        )}
      </div>
    </div>
  );
}
