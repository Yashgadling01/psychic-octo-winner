import { useState } from 'react';
import { useApp } from '../store/appStore';
import { Eye, EyeOff, Trash2, Download, Key } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSetting, meetings } = useApp();
  const [showKey, setShowKey] = useState(false);
  const [apiKey, setApiKey] = useState(settings.geminiApiKey || '');
  const [saved, setSaved] = useState(false);

  const handleSaveKey = () => {
    updateSetting('geminiApiKey', apiKey.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleClearData = () => {
    if (window.confirm('Delete ALL meetings from storage? This cannot be undone.')) {
      localStorage.removeItem('smis_meetings_v2');
      window.location.reload();
    }
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(meetings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meeting-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ACCENTS = [
    { key: 'teal', label: 'Teal', color: '#1D9E75' },
    { key: 'purple', label: 'Purple', color: '#534AB7' },
    { key: 'coral', label: 'Coral', color: '#D85A30' },
    { key: 'blue', label: 'Blue', color: '#2563EB' },
    { key: 'rose', label: 'Rose', color: '#E11D7A' },
  ];

  return (
    <div className="page fade-in" style={{ maxWidth: 640 }}>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Configure AI, appearance, and data preferences</p>
      </div>

      {/* API Key */}
      <div className="card mb-4">
        <div className="section-title"><Key size={14} style={{color:'var(--accent)'}}/> Gemini AI Configuration</div>
        <p style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.6 }}>
          Required to analyze meeting transcripts. Get your free API key from{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>
            Google AI Studio
          </a>
        </p>
        <div className="form-group">
          <label className="label">Gemini API Key</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                className="input"
                type={showKey ? 'text' : 'password'}
                placeholder="AIza..."
                value={apiKey}
                onChange={e => { setApiKey(e.target.value); setSaved(false); }}
              />
              <button
                onClick={() => setShowKey(!showKey)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)' }}>
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <button className={`btn ${saved ? 'btn-secondary' : 'btn-primary'}`} onClick={handleSaveKey}>
              {saved ? '✓ Saved' : 'Save'}
            </button>
          </div>
        </div>
        <div style={{ padding: '10px 14px', background: 'var(--accent-dim)', borderRadius: 8, fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>
          🔒 Your API key is stored locally on your device and never sent to any server other than Google's API.
        </div>
      </div>

      {/* Appearance */}
      <div className="card mb-4">
        <div className="section-title">🎨 Appearance</div>
        <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Dark Mode</div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>Toggle between dark and light theme</div>
          </div>
          <button
            className={`toggle-switch${settings.darkMode ? ' on' : ''}`}
            onClick={() => updateSetting('darkMode', !settings.darkMode)}
          />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Accent Color</div>
          <div className="flex gap-3 flex-wrap">
            {ACCENTS.map(a => (
              <div
                key={a.key}
                onClick={() => updateSetting('accent', a.key)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  cursor: 'pointer', padding: '8px 12px', borderRadius: 10,
                  border: `2px solid ${settings.accent === a.key ? a.color : 'var(--border)'}`,
                  background: settings.accent === a.key ? a.color + '15' : 'transparent',
                  transition: 'all .15s'
                }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: a.color }} />
                <span style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 500 }}>{a.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data */}
      <div className="card">
        <div className="section-title">🗄 Data Management</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="flex items-center justify-between">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Export All Data</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>{meetings.length} meetings as JSON backup</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleExportData}>
              <Download size={14} /> Export
            </button>
          </div>
          <div className="divider" style={{ margin: '4px 0' }} />
          <div className="flex items-center justify-between">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--negative)' }}>Clear All Data</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Permanently delete all meetings from storage</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={handleClearData}>
              <Trash2 size={14} /> Clear
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>
        MeetingAI v2.0 · Powered by Gemini AI · All data stored locally
      </div>
    </div>
  );
}
