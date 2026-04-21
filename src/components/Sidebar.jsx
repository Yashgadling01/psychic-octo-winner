import { useApp } from '../store/appStore';
import {
  LayoutDashboard, Plus, List, CheckSquare, Search, BarChart2,
  Settings, Brain, Moon, Sun
} from 'lucide-react';

const ACCENTS = [
  { key: 'teal',   color: '#1D9E75' },
  { key: 'purple', color: '#534AB7' },
  { key: 'coral',  color: '#D85A30' },
  { key: 'blue',   color: '#2563EB' },
  { key: 'rose',   color: '#E11D7A' },
];

const NAV_ITEMS = [
  { page: 'dashboard',   label: 'Dashboard',    Icon: LayoutDashboard },
  { page: 'new',         label: 'New Meeting',  Icon: Plus },
  { page: 'meetings',    label: 'All Meetings', Icon: List },
  { page: 'actions',     label: 'Action Items', Icon: CheckSquare },
  { page: 'search',      label: 'Search',       Icon: Search },
  { page: 'analytics',   label: 'Analytics',    Icon: BarChart2 },
  { page: 'settings',    label: 'Settings',     Icon: Settings },
];

export default function Sidebar() {
  const { currentPage, navigateTo, settings, updateSetting } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon"><Brain size={18} /></div>
        <div>
          <div className="logo-text">MeetingAI</div>
          <div className="logo-sub">Intelligence System</div>
        </div>
      </div>

      <nav className="nav-section">
        <div className="nav-label">Navigation</div>
        {NAV_ITEMS.map(({ page, label, Icon }) => (
          <button
            key={page}
            className={`nav-item${currentPage === page || (currentPage === 'meeting-detail' && page === 'meetings') ? ' active' : ''}`}
            onClick={() => navigateTo(page)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="theme-toggle">
          <span className="theme-label">{settings.darkMode ? <Moon size={13} style={{display:'inline'}}/> : <Sun size={13} style={{display:'inline'}}/>} {settings.darkMode ? 'Dark' : 'Light'}</span>
          <button
            className={`toggle-switch${settings.darkMode ? ' on' : ''}`}
            onClick={() => updateSetting('darkMode', !settings.darkMode)}
          />
        </div>
        <div className="accent-row">
          <span className="accent-label">Theme</span>
          {ACCENTS.map(({ key, color }) => (
            <div
              key={key}
              className={`accent-dot${settings.accent === key ? ' active' : ''}`}
              style={{ background: color }}
              onClick={() => updateSetting('accent', key)}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
