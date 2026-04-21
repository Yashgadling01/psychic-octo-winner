import { useState } from 'react';
import { useApp } from '../store/appStore';
import {
  SpeakerAvatar, SentimentBadge, TopicTag, ActionItemRow,
  TranscriptMessage, SpeakerBar
} from '../components/UIComponents';
import { ArrowLeft, Download, Calendar, Trash2, MessageSquare, CheckSquare, Users, Lightbulb } from 'lucide-react';
import jsPDF from 'jspdf';

const TABS = ['Summary', 'Transcript', 'Actions', 'Speakers', 'Decisions'];

export default function MeetingDetailPage() {
  const { selectedMeeting, toggleActionItem, deleteMeeting, navigateTo, settings } = useApp();
  const [tab, setTab] = useState('Summary');
  const [toast, setToast] = useState(null);

  if (!selectedMeeting) {
    return (
      <div className="page fade-in">
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-state-icon">🔍</div>
          <h3>Meeting not found</h3>
          <p>Go back to your meetings list</p>
          <button className="btn btn-primary" onClick={() => navigateTo('meetings')}>View All Meetings</button>
        </div>
      </div>
    );
  }

  const m = selectedMeeting;
  const doneCount = (m.actionItems || []).filter(a => a.done).length;

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    let y = 20;
    const addLine = (text, size = 11, bold = false, color = [30, 30, 30]) => {
      doc.setFontSize(size);
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, 170);
      lines.forEach(line => {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.text(line, 20, y);
        y += size * 0.5 + 3;
      });
      y += 2;
    };

    addLine('MEETING INTELLIGENCE REPORT', 18, true, [29, 158, 117]);
    addLine(m.title || 'Untitled Meeting', 14, true);
    addLine(`Date: ${new Date(m.createdAt).toLocaleString()} · Sentiment: ${m.sentiment || 'N/A'} · Duration: ${m.duration || 'N/A'}`, 9, false, [100, 100, 100]);
    y += 4;
    addLine('SUMMARY', 12, true, [29, 158, 117]);
    addLine(m.summary || 'No summary available.', 10);
    y += 2;
    addLine('KEY DECISIONS', 12, true, [29, 158, 117]);
    (m.keyDecisions || []).forEach(d => addLine(`• ${d}`, 10));
    y += 2;
    addLine('ACTION ITEMS', 12, true, [29, 158, 117]);
    (m.actionItems || []).forEach(a => {
      addLine(`[${a.done ? '✓' : ' '}] ${a.task}`, 10);
      addLine(`    Assignee: ${a.assignee || 'TBD'} · Due: ${a.dueDate || 'TBD'} · Priority: ${a.priority}`, 9, false, [120, 120, 120]);
    });
    y += 2;
    addLine('SPEAKERS', 12, true, [29, 158, 117]);
    (m.speakers || []).forEach(s => addLine(`${s.name}: ${s.talkTimePercent}% talk time (${s.messageCount} messages)`, 10));
    y += 2;
    addLine('TOPICS', 12, true, [29, 158, 117]);
    addLine((m.topicTags || []).join(', '), 10);

    doc.save(`meeting-report-${m.id}.pdf`);
    showToast('PDF downloaded successfully!');
  };

  const handleGCalSync = () => {
    if (!m.actionItems?.length) { showToast('No action items to sync.', 'error'); return; }
    m.actionItems.forEach(item => {
      const title = encodeURIComponent(`[Meeting Task] ${item.task}`);
      const details = encodeURIComponent(`Assignee: ${item.assignee || 'TBD'}\nPriority: ${item.priority}\nMeeting: ${m.title}`);
      const date = item.dueDate?.replace(/-/g, '') || '20241231';
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${date}/${date}`;
      window.open(url, '_blank');
    });
    showToast(`Opening ${m.actionItems.length} calendar events...`);
  };

  const handleDelete = () => {
    if (window.confirm('Delete this meeting? This cannot be undone.')) {
      deleteMeeting(m.id);
      navigateTo('meetings');
    }
  };

  return (
    <div className="page fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigateTo('meetings')}>
          <ArrowLeft size={14} /> Back
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 className="page-title">{m.title || 'Untitled Meeting'}</h1>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <SentimentBadge sentiment={m.sentiment} />
            {m.duration && <span style={{ fontSize: 12, color: 'var(--text2)' }}>⏱ {m.duration}</span>}
            <span style={{ fontSize: 12, color: 'var(--text2)' }}>📅 {new Date(m.createdAt).toLocaleString()}</span>
            {m.wordCount && <span style={{ fontSize: 12, color: 'var(--text2)' }}>{m.wordCount} words</span>}
            {m.topicTags?.map(t => <TopicTag key={t} tag={t} />)}
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost btn-sm" onClick={handleGCalSync} title="Sync to Google Calendar"><Calendar size={14} /> Calendar</button>
          <button className="btn btn-ghost btn-sm" onClick={handleExportPDF}><Download size={14} /> PDF</button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={14} /></button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {/* Content */}
      {tab === 'Summary' && (
        <div className="fade-in">
          <div className="card mb-4">
            <div className="section-title"><Lightbulb size={14} style={{color:'var(--accent)'}}/> AI Summary</div>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--text)', marginTop: 8 }}>{m.summary}</p>
          </div>
          {m.speakers?.length > 0 && (
            <div className="card">
              <div className="section-title"><Users size={14} style={{color:'var(--accent)'}}/> Speaker Talk Time</div>
              <div style={{ marginTop: 12 }}>
                {m.speakers.map((s, i) => <SpeakerBar key={i} speaker={s} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'Transcript' && (
        <div className="card fade-in" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
          <div className="section-title"><MessageSquare size={14} style={{color:'var(--accent)'}}/> Chat Transcript</div>
          <div style={{ marginTop: 16 }}>
            {(m.transcript || []).length === 0
              ? <div style={{ color: 'var(--text3)', fontSize: 13 }}>No transcript data available.</div>
              : m.transcript.map((msg, i) => <TranscriptMessage key={i} msg={msg} />)
            }
          </div>
        </div>
      )}

      {tab === 'Actions' && (
        <div className="card fade-in">
          <div className="section-title">
            <CheckSquare size={14} style={{color:'var(--accent)'}}/>
            Action Items
            <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text2)', fontWeight: 400 }}>
              {doneCount}/{(m.actionItems || []).length} complete
            </span>
          </div>
          {(m.actionItems || []).length === 0
            ? <div style={{ color: 'var(--text3)', fontSize: 13, marginTop: 8 }}>No action items extracted.</div>
            : m.actionItems.map((item, i) => (
              <ActionItemRow
                key={i} item={item}
                onToggle={() => toggleActionItem(m.id, i)}
              />
            ))
          }
        </div>
      )}

      {tab === 'Speakers' && (
        <div className="fade-in">
          <div className="grid-2 gap-4">
            {(m.speakers || []).map((s, i) => (
              <div key={i} className="card">
                <div className="flex items-center gap-3 mb-3">
                  <SpeakerAvatar name={s.name} initials={s.initials} color={s.color} size="lg" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.messageCount || 0} messages</div>
                  </div>
                </div>
                <SpeakerBar speaker={s} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'Decisions' && (
        <div className="card fade-in">
          <div className="section-title"><Lightbulb size={14} style={{color:'var(--accent)'}}/> Key Decisions</div>
          {(m.keyDecisions || []).length === 0
            ? <div style={{ color: 'var(--text3)', fontSize: 13, marginTop: 8 }}>No key decisions extracted.</div>
            : (
              <ul style={{ listStyle: 'none', marginTop: 12 }}>
                {m.keyDecisions.map((d, i) => (
                  <li key={i} style={{ display: 'flex', gap: 10, marginBottom: 12, fontSize: 13, lineHeight: 1.6 }}>
                    <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>→</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            )
          }
        </div>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✓' : '⚠'} {toast.msg}
        </div>
      )}
    </div>
  );
}
