import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { MapPin, Utensils, Bed } from 'lucide-react';

export const StudentVenue = () => {
  const [student, setStudent] = useState(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api.getStudentProfile();
        setStudent(data);
      } catch (err) {
        console.error(err);
      }
    }
    loadProfile();
  }, []);

  const venues = [
    { name: 'Main Auditorium', role: 'Inauguration, Keynotes & Valedictory', location: 'Academic Block Ground Floor' },
    { name: 'Seminar Hall 1 & 2', role: 'Technical Evaluation (Panels A & B)', location: 'Academic Block 1st Floor' },
    {
      name: 'Biome Lab A & Computer Lab 3',
      role: 'Technical Evaluation (Panels C & D)',
      location: 'Research Wing 2nd Floor'
    },
    {
      name: 'Mahanadi Boys Hostel & Shivnath Girls Hostel',
      role: 'Accommodation & Warden Desk',
      location: 'Hostel Enclave (North Campus)'
    },
    {
      name: 'Central Dining Complex (Hall A & B)',
      role: 'Breakfast, Lunch & Dinner',
      location: 'Opposite Student Activity Center'
    }
  ];

  const meals = [
    { meal: 'Breakfast', time: '07:30 AM – 09:00 AM', venue: 'Dining Hall A & B' },
    { meal: 'Lunch', time: '12:30 PM – 02:00 PM', venue: 'Dining Hall A & B' },
    { meal: 'High Tea & Snacks', time: '05:00 PM – 05:45 PM', venue: 'Auditorium Foyer' },
    { meal: 'Dinner', time: '07:30 PM – 09:30 PM', venue: 'Dining Hall A & B' }
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">
          Venue & Accommodation
        </h2>
        <p className="text-xs text-slate-500">IIIT Naya Raipur Campus Guide · NCSC 2026</p>
      </div>

      {/* Your Accommodation Card */}
      <div className="bg-ncsc-sun text-ncsc-ink rounded-2xl p-5 border border-ncsc-teal-dark/20">
        <div className="flex items-center gap-2 text-ncsc-ink/70 text-xs font-semibold mb-1">
          <Bed className="w-4 h-4" />
          <span>Your Allotted Accommodation</span>
        </div>
        <h3 className="font-serif font-semibold text-lg text-ncsc-ink">
          {student?.hostelBlock || 'Mahanadi Boys Hostel'}
        </h3>
        <p className="text-sm font-mono font-semibold text-ncsc-ink/70 mt-0.5">
          {student?.hostelRoom || 'Room Allotted at Desk'}
        </p>

        <div className="mt-4 pt-3 border-t border-black/10 grid grid-cols-2 gap-2 text-xs text-ncsc-ink">
          <div>
            <span className="text-[11px] text-ncsc-ink/60 block">Warden Control Desk:</span>
            <span className="font-semibold">Block Reception (Ext: 402)</span>
          </div>
        </div>
      </div>

      {/* Meal Times */}
      <div className="glass rounded-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Utensils className="w-4 h-4 text-ncsc-teal" />
          <h3 className="font-serif font-semibold text-sm text-slate-800">Mess & Dining Schedule</h3>
        </div>
        <div className="space-y-2 text-xs">
          {meals.map((m) => (
            <div
              key={m.meal}
              className="p-2.5 rounded-full bg-ncsc-paper border border-black/[0.04] flex justify-between items-center"
            >
              <div>
                <p className="font-semibold text-slate-800">{m.meal}</p>
                <p className="text-[11px] text-slate-500">{m.venue}</p>
              </div>
              <span className="font-mono text-xs font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
                {m.time}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Campus Map Pins */}
      <div className="glass rounded-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="w-4 h-4 text-ncsc-teal" />
          <h3 className="font-serif font-semibold text-sm text-slate-800">Campus Venues & Key Pins</h3>
        </div>
        <div className="space-y-2.5 text-xs">
          {venues.map((v) => (
            <div key={v.name} className="p-3 rounded-full border border-black/[0.04] bg-ncsc-paper">
              <h4 className="font-semibold text-slate-900">{v.name}</h4>
              <p className="text-slate-600 text-[11px] mt-0.5">{v.role}</p>
              <p className="text-ncsc-teal font-medium text-[11px] mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {v.location}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
