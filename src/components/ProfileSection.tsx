import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Edit2, Github, Linkedin, Mail, Camera, FileText, Save, X } from 'lucide-react';
import { cn, fileToBase64, handleFirestoreError, OperationType } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

interface ProfileData {
  uid: string;
  displayName: string;
  title: string;
  bio: string;
  avatarUrl: string;
  resumeUrl: string;
  email: string;
  github: string;
  linkedin: string;
}

export default function ProfileSection({ isOwner, user }: { isOwner: boolean, user: User | null }) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const OWNER_UID = 'fixed-owner-uid'; // We can use a fixed ID for the single owner profile

  useEffect(() => {
    const docRef = doc(db, 'users', OWNER_UID);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as ProfileData);
      } else {
        // Initial empty profile
        const initial: ProfileData = {
          uid: OWNER_UID,
          displayName: '您的姓名',
          title: '您的專業職稱',
          bio: '在這裡寫下您的自我介紹...',
          avatarUrl: '',
          resumeUrl: '',
          email: '',
          github: '',
          linkedin: ''
        };
        setProfile(initial);
      }
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${OWNER_UID}`);
    });
    return () => unsubscribe();
  }, []);

  const handleEdit = () => {
    setEditForm(profile);
    setIsEditing(true);
    setError(null);
  };

  const handleSave = async () => {
    if (!editForm) return;
    try {
      await setDoc(doc(db, 'users', OWNER_UID), editForm);
      setIsEditing(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${OWNER_UID}`);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: 'avatarUrl' | 'resumeUrl') => {
    const file = e.target.files?.[0];
    if (file && editForm) {
      const base64 = await fileToBase64(file);
      setEditForm({ ...editForm, [field]: base64 });
    }
  };

  if (loading) return <div className="h-64 flex items-center justify-center">載入中...</div>;

  if (isEditing && editForm) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold">編輯個人檔案</h2>
          <div className="flex gap-2">
            <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20}/></button>
            <button onClick={handleSave} className="p-2 bg-black text-white rounded-full hover:bg-gray-800"><Save size={20}/></button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">頭像</label>
              <div className="flex items-center gap-4">
                <img src={editForm.avatarUrl || 'https://via.placeholder.com/150'} className="w-20 h-20 rounded-full object-cover border" />
                <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors">
                  上傳照片
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'avatarUrl')} />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">姓名</label>
              <input 
                type="text" 
                value={editForm.displayName} 
                onChange={e => setEditForm({...editForm, displayName: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">職稱</label>
              <input 
                type="text" 
                value={editForm.title} 
                onChange={e => setEditForm({...editForm, title: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">履歷檔案</label>
              <label className="cursor-pointer flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors w-fit">
                <FileText size={16} />
                {editForm.resumeUrl ? '已上傳' : '上傳履歷 (PDF/圖片)'}
                <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'resumeUrl')} />
              </label>
            </div>
          </div>

          <div className="space-y-4">
             <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Email</label>
              <input 
                type="email" 
                value={editForm.email} 
                onChange={e => setEditForm({...editForm, email: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">GitHub</label>
              <input 
                type="text" 
                value={editForm.github} 
                onChange={e => setEditForm({...editForm, github: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">LinkedIn</label>
              <input 
                type="text" 
                value={editForm.linkedin} 
                onChange={e => setEditForm({...editForm, linkedin: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">自我介紹 (支援 Markdown)</label>
            <textarea 
              rows={6}
              value={editForm.bio} 
              onChange={e => setEditForm({...editForm, bio: e.target.value})}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5 font-mono text-sm"
            />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
      <div className="md:col-span-1 space-y-8">
        <div className="relative group">
          <img 
            src={profile.avatarUrl || 'https://via.placeholder.com/300'} 
            alt={profile.displayName} 
            className="w-full aspect-square rounded-2xl object-cover shadow-lg"
            referrerPolicy="no-referrer"
          />
          {isOwner && (
            <button 
              onClick={handleEdit}
              className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur shadow-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Edit2 size={16} />
            </button>
          )}
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight">{profile.displayName}</h1>
          <p className="text-lg text-gray-600 leading-relaxed">{profile.title}</p>
          
          <div className="flex flex-wrap gap-3 pt-4">
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Mail size={20} />
              </a>
            )}
            {profile.github && (
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Github size={20} />
              </a>
            )}
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Linkedin size={20} />
              </a>
            )}
            {profile.resumeUrl && (
              <a 
                href={profile.resumeUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                <FileText size={16} />
                <span>查看履歷</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="md:col-span-2 space-y-12">
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">關於我 / About Me</h2>
            {isOwner && (
              <button onClick={handleEdit} className="text-xs font-medium text-gray-400 hover:text-black flex items-center gap-1">
                <Edit2 size={12} /> 編輯
              </button>
            )}
          </div>
          <div className="prose prose-gray max-w-none">
            <ReactMarkdown>{profile.bio}</ReactMarkdown>
          </div>
        </section>
      </div>
    </div>
  );
}
