import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Announcement } from '../../types';
import { Bell, Pin, Clock, ShieldCheck, User } from 'lucide-react';

export const StudentAnnouncements: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getAnnouncements();
        setAnnouncements(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading notices...</div>;

  const pinned = announcements.filter((a) => a.pinned);
  const others = announcements.filter((a) => !a.pinned);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">Announcements & Notices</h2>
        <p className="text-xs text-slate-500">Official updates from the Organizing Committee</p>
      </div>

      {pinned.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-ncsc-amber flex items-center gap-1.5">
            <Pin className="w-3.5 h-3.5" /> Pinned Notices
          </h3>
          {pinned.map((ann) => (
            <div key={ann.id} className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4">
              <div className="flex items-center justify-between text-[11px] text-amber-800 font-semibold mb-1">
                <span>{ann.author?.fullName || 'Organizing Committee'}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {new Date(ann.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h4 className="font-serif font-semibold text-sm text-slate-900 leading-tight">{ann.title}</h4>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{ann.message}</p>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-400">Recent Notices</h3>
        {others.map((ann) => (
          <div key={ann.id} className="glass rounded-card p-4">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
              <span className="font-semibold text-ncsc-teal">{ann.author?.fullName || 'Event Administration'}</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" /> {new Date(ann.createdAt).toLocaleDateString()}
              </span>
            </div>
            <h4 className="font-serif font-semibold text-sm text-slate-900 leading-tight">{ann.title}</h4>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{ann.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
