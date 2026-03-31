import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Plus, Trash2, Edit2, Briefcase, GraduationCap, Calendar, X, Save } from 'lucide-react';
import { cn, formatDate, handleFirestoreError, OperationType } from '../lib/utils';
import ConfirmModal from './ConfirmModal';

interface Experience {
  id: string;
  uid: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
  category: 'Work' | 'Education' | 'Other';
}

export default function ExperienceSection({ isOwner, user }: { isOwner: boolean, user: User | null }) {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Experience>>({
    category: 'Work',
    company: '',
    position: '',
    startDate: '',
    endDate: 'Present',
    description: ''
  });

  useEffect(() => {
    const q = query(
      collection(db, 'experiences'),
      orderBy('startDate', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
      setExperiences(data);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'experiences');
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    if (!user) return;
    try {
      const data = { ...form, uid: user.uid };
      if (editingId) {
        await updateDoc(doc(db, 'experiences', editingId), data);
      } else {
        await addDoc(collection(db, 'experiences'), data);
      }
      resetForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, editingId ? `experiences/${editingId}` : 'experiences');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, 'experiences', deleteId));
      setDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `experiences/${deleteId}`);
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setForm({
      category: 'Work',
      company: '',
      position: '',
      startDate: '',
      endDate: 'Present',
      description: ''
    });
  };

  const startEdit = (exp: Experience) => {
    setForm(exp);
    setEditingId(exp.id);
    setIsAdding(true);
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">學經歷 / Experience</h2>
        {isOwner && !isAdding && (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            <Plus size={16} />
            <span>新增經歷</span>
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold">{editingId ? '編輯經歷' : '新增經歷'}</h3>
            <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-full"><X size={20}/></button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">類別</label>
              <select 
                value={form.category} 
                onChange={e => setForm({...form, category: e.target.value as any})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              >
                <option value="Work">工作</option>
                <option value="Education">教育</option>
                <option value="Other">其他</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">公司 / 學校</label>
              <input 
                type="text" 
                value={form.company} 
                onChange={e => setForm({...form, company: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">職位 / 學位</label>
              <input 
                type="text" 
                value={form.position} 
                onChange={e => setForm({...form, position: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">開始日期</label>
                <input 
                  type="month" 
                  value={form.startDate} 
                  onChange={e => setForm({...form, startDate: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">結束日期</label>
                <input 
                  type="text" 
                  placeholder="YYYY-MM 或 Present"
                  value={form.endDate} 
                  onChange={e => setForm({...form, endDate: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1">描述</label>
              <textarea 
                rows={3}
                value={form.description} 
                onChange={e => setForm({...form, description: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
          </div>
          <button 
            onClick={handleSave}
            className="w-full py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
          >
            <Save size={18} /> 儲存經歷
          </button>
        </div>
      )}

      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
        {experiences.map((exp, idx) => (
          <div key={exp.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            {/* Dot */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-gray-50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
              {exp.category === 'Education' ? <GraduationCap size={18} /> : <Briefcase size={18} />}
            </div>
            {/* Content */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                  <Calendar size={12} />
                  <span>{formatDate(exp.startDate)} - {formatDate(exp.endDate)}</span>
                </div>
                {isOwner && (
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => startEdit(exp)} className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-black"><Edit2 size={14}/></button>
                    <button onClick={() => setDeleteId(exp.id)} className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-red-600"><Trash2 size={14}/></button>
                  </div>
                )}
              </div>
              <h3 className="font-bold text-lg">{exp.position}</h3>
              <p className="text-gray-600 font-medium mb-4">{exp.company}</p>
              <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-wrap">{exp.description}</p>
              <span className={cn(
                "inline-block mt-4 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                exp.category === 'Work' ? "bg-blue-50 text-blue-600" : 
                exp.category === 'Education' ? "bg-purple-50 text-purple-600" : "bg-gray-50 text-gray-600"
              )}>
                {exp.category}
              </span>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="刪除經歷"
        message="您確定要刪除這筆經歷嗎？此動作無法復原。"
      />
    </div>
  );
}
