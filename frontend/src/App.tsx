import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Practice } from './pages/Practice';
import { ExamPortal } from './pages/ExamPortal';
import { Analytics } from './pages/Analytics';
import { Materials } from './pages/Materials';
import { AIPlanner } from './pages/AIPlanner';
import { api } from './services/api';
import type { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const initApp = async () => {
      // Check if backend API server is online
      await api.checkConnection();

      // Check current login token
      let profile = api.auth.getProfile();
      if (!profile) {
        // Auto initialize student profile so Home Screen opens directly!
        const defaultUser: User = {
          id: 'demo_user',
          name: 'Tamil Aspirant',
          email: 'tamil@examprep.com',
          targetExam: 'TNPSC Group 4 & VAO',
          streak: 4,
          studyHours: 8.5
        };
        localStorage.setItem('exam_prep_user', JSON.stringify(defaultUser));
        localStorage.setItem('exam_prep_token', 'mock_token_demo_user');
        profile = defaultUser;
      }
      setUser(profile);
      setCheckingAuth(false);
    };
    initApp();
  }, []);

  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    setCurrentTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0b0717] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#0b0717]">
        <Auth onAuthSuccess={handleAuthSuccess} />
      </main>
    );
  }

  const renderActiveTab = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard user={user} setCurrentTab={setCurrentTab} />;
      case 'practice':
        return <Practice />;
      case 'exam':
        return <ExamPortal />;
      case 'analytics':
        return <Analytics />;
      case 'resources':
        return <Materials />;
      case 'ai-planner':
        return <AIPlanner user={user} />;
      default:
        return <Dashboard user={user} setCurrentTab={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0b0717]">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        onLogout={handleLogout} 
      />

      {/* Main Content Area */}
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Header user={user} currentTab={currentTab} />
        
        <main className="flex-grow">
          {renderActiveTab()}
        </main>
      </div>
    </div>
  );
}

export default App;
