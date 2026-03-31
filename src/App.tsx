/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, collection, query, where, orderBy } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
  Briefcase, 
  FolderOpen, 
  LogOut, 
  LogIn, 
  Plus, 
  Github, 
  Linkedin, 
  Mail, 
  ExternalLink,
  Edit2,
  Trash2,
  ChevronRight,
  FileText,
  Camera
} from 'lucide-react';
import { cn, formatDate } from './lib/utils';
import ProfileSection from './components/ProfileSection';
import ExperienceSection from './components/ExperienceSection';
import PortfolioSection from './components/PortfolioSection';

const OWNER_EMAIL = 'linbohen2013@gmail.com';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'experience' | 'portfolio'>('profile');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const isOwner = user?.email === OWNER_EMAIL;

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-gray-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-lg">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white">
              <UserIcon size={18} />
            </div>
            <span>個人作品集</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <TabButton 
              active={activeTab === 'profile'} 
              onClick={() => setActiveTab('profile')}
              label="自我介紹"
            />
            <TabButton 
              active={activeTab === 'experience'} 
              onClick={() => setActiveTab('experience')}
              label="學經歷"
            />
            <TabButton 
              active={activeTab === 'portfolio'} 
              onClick={() => setActiveTab('portfolio')}
              label="作品集"
            />
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                {isOwner && (
                  <span className="text-xs font-medium px-2 py-1 bg-green-100 text-green-700 rounded-full">
                    管理員模式
                  </span>
                )}
                <button 
                  onClick={handleLogout}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-red-600"
                  title="登出"
                >
                  <LogOut size={20} />
                </button>
                <img 
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                  alt="Avatar" 
                  className="w-8 h-8 rounded-full border border-gray-200"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                <LogIn size={16} />
                <span>登入</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <div className="md:hidden sticky top-16 z-40 bg-white border-bottom border-gray-100 px-4 py-2 flex justify-around">
        <TabButton 
          active={activeTab === 'profile'} 
          onClick={() => setActiveTab('profile')}
          label="介紹"
        />
        <TabButton 
          active={activeTab === 'experience'} 
          onClick={() => setActiveTab('experience')}
          label="經歷"
        />
        <TabButton 
          active={activeTab === 'portfolio'} 
          onClick={() => setActiveTab('portfolio')}
          label="作品"
        />
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <ProfileSection isOwner={isOwner} user={user} />
            </motion.div>
          )}
          {activeTab === 'experience' && (
            <motion.div
              key="experience"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <ExperienceSection isOwner={isOwner} user={user} />
            </motion.div>
          )}
          {activeTab === 'portfolio' && (
            <motion.div
              key="portfolio"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <PortfolioSection isOwner={isOwner} user={user} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-12 border-top border-gray-200 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} 個人作品集網站. Built with AI Studio.</p>
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative py-2 text-sm font-medium transition-colors",
        active ? "text-black" : "text-gray-500 hover:text-gray-800"
      )}
    >
      {label}
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="absolute -bottom-2 left-0 right-0 h-0.5 bg-black"
        />
      )}
    </button>
  );
}
