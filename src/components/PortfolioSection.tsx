import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Plus, Trash2, Edit2, ExternalLink, X, Save, Image as ImageIcon, Tag } from 'lucide-react';
import { cn, fileToBase64, handleFirestoreError, OperationType } from '../lib/utils';
import ConfirmModal from './ConfirmModal';

interface Project {
  id: string;
  uid: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  category: string;
  tags: string[];
}

export default function PortfolioSection({ isOwner, user }: { isOwner: boolean, user: User | null }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState<Partial<Project>>({
    title: '',
    description: '',
    imageUrl: '',
    link: '',
    category: 'Web',
    tags: []
  });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'projects'), orderBy('title'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(data);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'projects');
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    if (!user) return;
    try {
      const data = { ...form, uid: user.uid };
      if (editingId) {
        await updateDoc(doc(db, 'projects', editingId), data);
      } else {
        await addDoc(collection(db, 'projects'), data);
      }
      resetForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, editingId ? `projects/${editingId}` : 'projects');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, 'projects', deleteId));
      setDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `projects/${deleteId}`);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setForm({ ...form, imageUrl: base64 });
    }
  };

  const addTag = () => {
    if (tagInput && !form.tags?.includes(tagInput)) {
      setForm({ ...form, tags: [...(form.tags || []), tagInput] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setForm({ ...form, tags: form.tags?.filter(t => t !== tag) });
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      imageUrl: '',
      link: '',
      category: 'Web',
      tags: []
    });
  };

  const startEdit = (project: Project) => {
    setForm(project);
    setEditingId(project.id);
    setIsAdding(true);
  };

  const categories = ['All', ...Array.from(new Set(projects.map(p => p.category)))];
  const filteredProjects = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">作品集 / Portfolio</h2>
        
        <div className="flex items-center gap-4 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filter === cat ? "bg-black text-white" : "bg-white text-gray-500 hover:bg-gray-100"
              )}
            >
              {cat}
            </button>
          ))}
          {isOwner && !isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 px-4 py-1.5 bg-green-600 text-white rounded-full text-sm font-medium hover:bg-green-700 transition-colors"
            >
              <Plus size={14} />
              <span>新增作品</span>
            </button>
          )}
        </div>
      </div>

      {isAdding && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold">{editingId ? '編輯作品' : '新增作品'}</h3>
            <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-full"><X size={20}/></button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">作品預覽圖</label>
                <div className="relative aspect-video rounded-xl overflow-hidden border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50 group">
                  {form.imageUrl ? (
                    <img src={form.imageUrl} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="text-gray-300" size={48} />
                  )}
                  <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-sm font-medium">更換圖片</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">作品標題</label>
                <input 
                  type="text" 
                  value={form.title} 
                  onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">分類</label>
                <input 
                  type="text" 
                  placeholder="例如: Web, Mobile, UI/UX"
                  value={form.category} 
                  onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">連結 (GitHub/Live)</label>
                <input 
                  type="text" 
                  value={form.link} 
                  onChange={e => setForm({...form, link: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">標籤 (Tags)</label>
                <div className="flex gap-2 mb-2">
                  <input 
                    type="text" 
                    value={tagInput} 
                    onChange={e => setTagInput(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && addTag()}
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
                  />
                  <button onClick={addTag} className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"><Plus size={18}/></button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.tags?.map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs">
                      {tag}
                      <button onClick={() => removeTag(tag)} className="hover:text-red-500"><X size={12}/></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1">作品描述</label>
              <textarea 
                rows={4}
                value={form.description} 
                onChange={e => setForm({...form, description: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
          </div>

          <button 
            onClick={handleSave}
            className="w-full py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
          >
            <Save size={18} /> 儲存作品
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProjects.map(project => (
          <div key={project.id} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="relative aspect-video overflow-hidden">
              <img 
                src={project.imageUrl || 'https://via.placeholder.com/600x400'} 
                alt={project.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                {project.link && (
                  <a 
                    href={project.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-3 bg-white rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <ExternalLink size={20} />
                  </a>
                )}
                {isOwner && (
                  <>
                    <button onClick={() => startEdit(project)} className="p-3 bg-white rounded-full hover:bg-gray-100 transition-colors"><Edit2 size={20}/></button>
                    <button onClick={() => setDeleteId(project.id)} className="p-3 bg-white rounded-full hover:bg-red-50 text-red-600 transition-colors"><Trash2 size={20}/></button>
                  </>
                )}
              </div>
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">
                  {project.category}
                </span>
              </div>
            </div>
            <div className="p-6 space-y-3">
              <h3 className="font-bold text-xl">{project.title}</h3>
              <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">{project.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {project.tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 text-[10px] font-medium text-gray-400">
                    <Tag size={10} /> {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="刪除作品"
        message="您確定要刪除這個作品嗎？此動作無法復原。"
      />
    </div>
  );
}
