import { AppProvider, useApp } from './store/appStore';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import NewMeetingPage from './pages/NewMeetingPage';
import AllMeetingsPage from './pages/AllMeetingsPage';
import MeetingDetailPage from './pages/MeetingDetailPage';
import ActionItemsPage from './pages/ActionItemsPage';
import SearchPage from './pages/SearchPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import './index.css';

function Router() {
  const { currentPage } = useApp();
  switch (currentPage) {
    case 'dashboard':     return <DashboardPage />;
    case 'new':           return <NewMeetingPage />;
    case 'meetings':      return <AllMeetingsPage />;
    case 'meeting-detail':return <MeetingDetailPage />;
    case 'actions':       return <ActionItemsPage />;
    case 'search':        return <SearchPage />;
    case 'analytics':     return <AnalyticsPage />;
    case 'settings':      return <SettingsPage />;
    default:              return <DashboardPage />;
  }
}

function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Router />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}
