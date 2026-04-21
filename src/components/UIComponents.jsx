// SpeakerAvatar
export function SpeakerAvatar({ name, initials, color, size = 'md' }) {
  return (
    <div className={`avatar avatar-${size}`} style={{ background: color || '#1D9E75' }}
      title={name}>
      {initials || (name || '?').slice(0, 2).toUpperCase()}
    </div>
  );
}

// SentimentBadge
export function SentimentBadge({ sentiment }) {
  const s = (sentiment || 'neutral').toLowerCase();
  return <span className={`badge badge-${s}`}>{s}</span>;
}

// PriorityBadge
export function PriorityBadge({ priority }) {
  const p = (priority || 'medium').toLowerCase();
  return <span className={`badge badge-${p}`}>{p}</span>;
}

// TopicTag
export function TopicTag({ tag }) {
  return <span className="badge badge-tag">{tag}</span>;
}

// SpeakerBar
export function SpeakerBar({ speaker }) {
  return (
    <div className="speaker-bar-item">
      <div className="speaker-bar-info">
        <SpeakerAvatar name={speaker.name} initials={speaker.initials} color={speaker.color} size="sm" />
        <span className="speaker-bar-name truncate" style={{ fontSize: 12 }}>{speaker.name}</span>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${speaker.talkTimePercent}%`, background: speaker.color }} />
      </div>
      <span className="bar-pct">{speaker.talkTimePercent}%</span>
    </div>
  );
}

// ActionItemRow
export function ActionItemRow({ item, onToggle }) {
  return (
    <div className="action-row">
      <div className={`action-check${item.done ? ' checked' : ''}`} onClick={onToggle}>
        {item.done && <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>}
      </div>
      <div className="action-text">
        <div className={`action-task${item.done ? ' done' : ''}`}>{item.task}</div>
        <div className="action-meta">
          {item.assignee && <span className="action-assignee">👤 {item.assignee}</span>}
          {item.dueDate && <span className="action-assignee">📅 {item.dueDate}</span>}
          <PriorityBadge priority={item.priority} />
        </div>
      </div>
    </div>
  );
}

// TranscriptMessage
export function TranscriptMessage({ msg }) {
  return (
    <div className="transcript-msg">
      <SpeakerAvatar name={msg.speaker} initials={msg.initials} color={msg.color} size="sm" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span className="msg-name" style={{ color: msg.color }}>{msg.speaker}</span>
          {msg.timestamp && <span style={{ fontSize: 10, color: 'var(--text3)' }}>{msg.timestamp}</span>}
        </div>
        <div className="msg-bubble">
          <div className="msg-text">{msg.message}</div>
        </div>
      </div>
    </div>
  );
}

// MetricCard
export function MetricCard({ value, label, icon, change, changeLabel }) {
  return (
    <div className="metric-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 22 }}>{icon}</span>
        {change !== undefined && (
          <span className={`metric-change ${change >= 0 ? 'metric-up' : 'metric-down'}`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </span>
        )}
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      {changeLabel && <div style={{ fontSize: 11, color: 'var(--text3)' }}>{changeLabel}</div>}
    </div>
  );
}

// ProcessingProgress
export function ProcessingProgress({ step }) {
  const steps = ['Parsing', 'AI Analysis', 'Structuring', 'Complete'];
  return (
    <div className="processing-wrap">
      <div style={{ fontSize: 40, marginBottom: 12 }}>🧠</div>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Analyzing your meeting...</h3>
      <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 32 }}>Gemini AI is extracting insights</p>
      <div className="processing-steps">
        {steps.map((label, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div className="p-step">
              <div className={`p-step-dot ${i < step ? 'done' : i === step ? 'active' : ''}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <div className={`p-step-label ${i === step ? 'active' : ''}`}>{label}</div>
            </div>
            {i < steps.length - 1 && (
              <div className={`p-connector ${i < step ? 'done' : ''}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// MeetingCard
export function MeetingCard({ meeting, onClick }) {
  const date = new Date(meeting.createdAt);
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const done = (meeting.actionItems || []).filter(a => a.done).length;
  const total = (meeting.actionItems || []).length;

  return (
    <div className="meeting-card" onClick={onClick}>
      <div className="mc-icon">🎙</div>
      <div className="mc-body">
        <div className="mc-title">{meeting.title || 'Untitled Meeting'}</div>
        <div className="mc-meta">
          <span>{dateStr} {timeStr}</span>
          {meeting.duration && <span>· {meeting.duration}</span>}
          {total > 0 && <span>· {done}/{total} tasks</span>}
        </div>
      </div>
      <div className="mc-right">
        <SentimentBadge sentiment={meeting.sentiment} />
        {meeting.topicTags?.slice(0, 1).map(t => <TopicTag key={t} tag={t} />)}
      </div>
    </div>
  );
}
