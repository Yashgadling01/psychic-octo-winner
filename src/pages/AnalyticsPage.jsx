import { useApp } from '../store/appStore';
import { MetricCard } from '../components/UIComponents';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler);

const chartDefaults = {
  plugins: { legend: { display: false } },
  scales: { x: { grid: { display: false }, ticks: { color: '#9a9a96', font: { size: 11 } }, border: { display: false } },
    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9a9a96', font: { size: 11 } }, border: { display: false } } },
  responsive: true, maintainAspectRatio: false,
};

export default function AnalyticsPage() {
  const { meetings } = useApp();

  if (meetings.length === 0) {
    return (
      <div className="page fade-in">
        <div className="page-header"><h1 className="page-title">Analytics</h1></div>
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-state-icon">📊</div>
          <h3>No data yet</h3>
          <p>Analyze meetings to see your insights and trends here.</p>
        </div>
      </div>
    );
  }

  // Metrics
  const totalActions = meetings.reduce((s, m) => s + (m.actionItems?.length || 0), 0);
  const doneActions = meetings.reduce((s, m) => s + (m.actionItems?.filter(a => a.done).length || 0), 0);
  const completionRate = totalActions > 0 ? Math.round((doneActions / totalActions) * 100) : 0;
  const allSpeakers = meetings.flatMap(m => m.speakers || []);
  const speakerMap = {};
  allSpeakers.forEach(s => {
    if (!speakerMap[s.name]) speakerMap[s.name] = { ...s, totalTalk: 0, count: 0 };
    speakerMap[s.name].totalTalk += s.talkTimePercent;
    speakerMap[s.name].count += 1;
  });
  const topSpeakers = Object.values(speakerMap)
    .map(s => ({ ...s, avgTalk: Math.round(s.totalTalk / s.count) }))
    .sort((a, b) => b.avgTalk - a.avgTalk).slice(0, 6);

  // Sentiment distribution
  const sentimentCounts = { positive: 0, neutral: 0, negative: 0, mixed: 0 };
  meetings.forEach(m => { const s = m.sentiment || 'neutral'; if (sentimentCounts[s] !== undefined) sentimentCounts[s]++; });

  // Meetings per week (last 8 weeks)
  const now = new Date();
  const weekBuckets = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (7 * (7 - i)));
    return { label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), count: 0 };
  });
  meetings.forEach(m => {
    const mDate = new Date(m.createdAt);
    const diffDays = Math.floor((now - mDate) / 86400000);
    const bucketIdx = 7 - Math.min(7, Math.floor(diffDays / 7));
    if (bucketIdx >= 0 && bucketIdx < 8) weekBuckets[bucketIdx].count++;
  });

  const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#1D9E75';

  const barData = {
    labels: weekBuckets.map(b => b.label),
    datasets: [{ data: weekBuckets.map(b => b.count), backgroundColor: accentColor + 'cc', borderRadius: 6, borderSkipped: false }]
  };

  const doughnutData = {
    labels: Object.keys(sentimentCounts),
    datasets: [{ data: Object.values(sentimentCounts), backgroundColor: ['#16a34a', '#64748b', '#dc2626', '#d97706'], borderWidth: 0, hoverOffset: 4 }]
  };

  const speakerBarData = {
    labels: topSpeakers.map(s => s.name),
    datasets: [{ data: topSpeakers.map(s => s.avgTalk), backgroundColor: topSpeakers.map(s => s.color || accentColor), borderRadius: 6, borderSkipped: false }]
  };

  const actionLineData = {
    labels: meetings.slice(-10).map(m => new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
    datasets: [
      { label: 'Total', data: meetings.slice(-10).map(m => m.actionItems?.length || 0), borderColor: accentColor, tension: 0.4, fill: true, backgroundColor: accentColor + '22', pointRadius: 4 },
      { label: 'Done', data: meetings.slice(-10).map(m => m.actionItems?.filter(a => a.done).length || 0), borderColor: '#16a34a', tension: 0.4, fill: false, pointRadius: 4 }
    ]
  };

  const doughnutOpts = { plugins: { legend: { display: true, position: 'right', labels: { color: '#9a9a96', font: { size: 11 }, boxWidth: 12, padding: 8 } } }, responsive: true, maintainAspectRatio: false };
  const lineOpts = { ...chartDefaults, plugins: { legend: { display: true, labels: { color: '#9a9a96', font: { size: 11 }, boxWidth: 12, padding: 8 } } } };

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-sub">Insights across {meetings.length} analyzed meetings</p>
      </div>

      <div className="grid-4 mb-4">
        <MetricCard value={meetings.length} label="Total Meetings" icon="🎙" />
        <MetricCard value={totalActions} label="Action Items" icon="✅" />
        <MetricCard value={`${completionRate}%`} label="Completion Rate" icon="📈" />
        <MetricCard value={topSpeakers[0]?.name?.split(' ')[0] || '—'} label="Top Speaker" icon="🏆" />
      </div>

      <div className="grid-2 gap-4 mb-4">
        <div className="card">
          <div className="section-title">📅 Meetings per Week</div>
          <div className="chart-wrap" style={{ height: 180, marginTop: 12 }}>
            <Bar data={barData} options={chartDefaults} />
          </div>
        </div>
        <div className="card">
          <div className="section-title">😊 Sentiment Distribution</div>
          <div className="chart-wrap" style={{ height: 180, marginTop: 12 }}>
            <Doughnut data={doughnutData} options={doughnutOpts} />
          </div>
        </div>
      </div>

      <div className="grid-2 gap-4">
        <div className="card">
          <div className="section-title">👥 Top Speakers by Talk Time</div>
          <div className="chart-wrap" style={{ height: 180, marginTop: 12 }}>
            <Bar data={speakerBarData} options={{ ...chartDefaults, indexAxis: 'y' }} />
          </div>
        </div>
        <div className="card">
          <div className="section-title">✅ Action Item Trend</div>
          <div className="chart-wrap" style={{ height: 180, marginTop: 12 }}>
            <Line data={actionLineData} options={lineOpts} />
          </div>
        </div>
      </div>
    </div>
  );
}
