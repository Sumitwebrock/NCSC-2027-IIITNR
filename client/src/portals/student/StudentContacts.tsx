import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Student } from '../../types';
import { Phone, MessageSquare, ShieldAlert, HeartPulse, Building2, HelpCircle } from 'lucide-react';

export const StudentContacts: React.FC = () => {
  const [student, setStudent] = useState<Student | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getStudentProfile();
        setStudent(data);
      } catch (err) {}
    }
    loadData();
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">Official Contacts Directory</h2>
        <p className="text-xs text-slate-500">Only verified institutional and emergency channels</p>
      </div>

      {/* Official WhatsApp Group */}
      <div className="bg-ncsc-mint-soft border border-transparent rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-ncsc-sun text-ncsc-ink flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-xs text-emerald-950">Official {student?.state?.name || 'State'} WhatsApp Group</h3>
            <p className="text-[11px] text-emerald-700">Official coordination and emergency broadcasts</p>
          </div>
        </div>
        <button
          onClick={() => window.open('https://chat.whatsapp.com', '_blank')}
          className="mt-3 w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2 rounded-xl text-xs transition-colors"
        >
          Join State WhatsApp Community
        </button>
      </div>

      {/* State Mentor Direct Line */}
      <div className="glass rounded-card p-4 flex items-center justify-between">
        <div>
          <span className="text-[11px] text-slate-400 font-semibold">Your State Mentor</span>
          <h4 className="font-serif font-semibold text-sm text-slate-900">
            {student?.state?.mentor?.fullName || 'State Mentor · Coordination Desk'}
          </h4>
          <p className="text-xs text-slate-500">{student?.state?.mentor?.phone || '+91 97550 44332'}</p>
        </div>
        <a
          href={`tel:${student?.state?.mentor?.phone || '+919755044332'}`}
          className="p-3 bg-ncsc-mint-soft text-ncsc-teal hover:bg-ncsc-sun hover:text-ncsc-ink rounded-full transition-colors"
        >
          <Phone className="w-4 h-4" />
        </a>
      </div>

      {/* 24x7 Medical Health Center */}
      <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-xs text-rose-950">24x7 Medical Center & Ambulance</h4>
            <p className="text-[11px] text-rose-700">Campus Health Unit · Ext: 108 / 102</p>
          </div>
        </div>
        <a
          href="tel:108"
          className="px-3 py-1.5 bg-rose-600 text-white font-semibold rounded-full text-xs hover:bg-rose-700 transition-colors"
        >
          Call
        </a>
      </div>

      {/* General Helpdesk */}
      <div className="glass rounded-card p-4 space-y-2 text-xs">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <HelpCircle className="w-4 h-4 text-ncsc-teal" />
          <span>Helpdesk & Support Operations</span>
        </div>
        <p className="text-slate-600 text-[11px]">
          Operating hours: <strong>08:00 AM – 10:00 PM</strong> daily throughout the event.
        </p>
        <div className="pt-2 border-t border-black/[0.04] flex justify-between text-slate-500">
          <span>Desk Location:</span>
          <span className="font-semibold text-slate-800">Academic Block Foyer</span>
        </div>
        <div className="flex justify-between text-slate-500">
          <span>Official Helpline:</span>
          <span className="font-semibold text-ncsc-teal">+91 771 247 4000</span>
        </div>
      </div>
    </div>
  );
};
