import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Download, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';

export const StudentGuidelines = () => {
  const [openSections, setOpenSections] = useState({
    rules: true,
    eval: false,
    conduct: false,
    safety: false
  });

  const toggle = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const downloadPdf = (filename, title, bullets) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(20, 40, 75);
    doc.text('National Child Science Congress 2026 · IIIT Naya Raipur', 14, 20);
    doc.setFontSize(13);
    doc.setTextColor(14, 140, 134);
    doc.text(title, 14, 30);
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    let y = 42;
    bullets.forEach((b, idx) => {
      const lines = doc.splitTextToSize(`${idx + 1}. ${b}`, 180);
      doc.text(lines, 14, y);
      y += lines.length * 6 + 3;
    });
    doc.save(filename);
  };

  const sections = [
    {
      key: 'rules',
      title: 'Project Display & Model Stall Rules',
      content: [
        'Display boards must not exceed standard dimensions (4ft wide x 3ft high).',
        'Working prototypes must operate safely without open flames, toxic chemical emissions or unshielded high-voltage circuits (>50V).',
        'Stalls must display the official Participant ID card and project title banner provided at the desk.',
        'At least one student author must remain present at the booth during the allocated technical evaluation window.'
      ]
    },
    {
      key: 'eval',
      title: 'Technical Evaluation Process & Criteria',
      content: [
        'Evaluation is conducted by a 3-member multidisciplinary judging panel.',
        'Total marks: 50 distributed evenly across 5 criteria (10 marks each).',
        'Criteria: 1. Scientific Approach, 2. Originality & Novelty, 3. Experimental Data, 4. Viva Presentation, 5. Societal Relevance.',
        'Each team receives 10 minutes for project presentation followed by 5 minutes of Q&A viva.',
        'Scores remain confidential and locked until final result publication by the Super Administrator.'
      ]
    },
    {
      key: 'conduct',
      title: 'Code of Conduct & Campus Etiquette',
      content: [
        'All delegates must wear their Digital ID lanyard at all times across academic buildings and residential zones.',
        'Strict curfew of 10:00 PM for all student participants within allotted hostel blocks.',
        'Maintain absolute cleanliness and adhere to IIIT Naya Raipur green campus zero-plastic regulations.',
        'Any grievances must be routed immediately via the official Helpdesk or State Mentor.'
      ]
    },
    {
      key: 'safety',
      title: 'Health, Safety & Medical Facilities',
      content: [
        '24x7 Medical Health Center with resident doctors is operational at Ground Floor, Hostel Amenities Block.',
        'In case of emergency, contact the medical desk directly via the Official Contacts tab or dial Ext: 108 from any campus phone.',
        'Purified drinking water stations are installed on every floor. Do not consume unsealed water from outside vendors.'
      ]
    }
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">
          Participant Guidelines
        </h2>
        <p className="text-xs text-slate-500">Official rules, evaluation criteria, and conduct standards</p>
      </div>

      {/* Downloadable Handbooks */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() =>
            downloadPdf('Participant_handbook.pdf', 'Participant Handbook & Rules', [
              ...sections[0].content,
              ...sections[2].content
            ])
          }
          className="glass p-3 rounded-card flex items-center gap-2.5 text-left hover:border-ncsc-teal/40 transition-colors"
        >
          <div className="p-2 rounded-full bg-ncsc-mint-soft text-ncsc-teal">
            <Download className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">Participant handbook.pdf</p>
            <p className="text-[11px] text-slate-500">Official PDF</p>
          </div>
        </button>

        <button
          onClick={() =>
            downloadPdf('Evaluation_guidelines.pdf', 'Evaluation Criteria & Guidelines', sections[1].content)
          }
          className="glass p-3 rounded-card flex items-center gap-2.5 text-left hover:border-ncsc-teal/40 transition-colors"
        >
          <div className="p-2 rounded-full bg-ncsc-orchid-soft text-fuchsia-800">
            <Download className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">Evaluation guidelines.pdf</p>
            <p className="text-[11px] text-slate-500">Official PDF</p>
          </div>
        </button>
      </div>

      {/* Accordion Sections */}
      <div className="space-y-2.5">
        {sections.map((sec) => {
          const isOpen = openSections[sec.key];
          return (
            <div key={sec.key} className="glass rounded-card overflow-hidden">
              <button
                onClick={() => toggle(sec.key)}
                className="w-full p-4 text-left flex items-center justify-between font-serif font-semibold text-xs text-slate-900 bg-ncsc-paper hover:bg-ncsc-paper transition-colors"
              >
                <span>{sec.title}</span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {isOpen && (
                <div className="p-4 pt-2 border-t border-black/[0.04] text-xs text-slate-600 space-y-2">
                  <ul className="space-y-1.5">
                    {sec.content.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-ncsc-teal shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
