'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx'; 
import { 
  LogOut, UploadCloud, Package, CheckCircle, XCircle, UserPlus,
  FileSpreadsheet, Bell, Trash2, AlertCircle, ChevronRight, Layers 
} from 'lucide-react';

// --- 1. CONFIGURATION: DEPARTMENTS & OPERATIONS (From your Excel) ---
const DEPARTMENTS: Record<string, string[]> = {
  'Stock Building': ['Base Making', 'Stock Cutting', 'Stock Bonding', 'Curing'],
  'Machining': ['CNC Roughing', 'Manual Finishing', 'Drilling'],
  'Lamination': ['Gelcoat Application', 'Fiber Layup', 'Infusion Process', 'Demolding'],
  'Assembly': ['Bonding', 'Hardware Install', 'Final Fitment'],
  'Quality': ['Dimensional Check', 'Visual Inspection', 'CMM']
};

// Supervisors for each dept
const SUPERVISORS = [
  { name: 'Rajesh Kumar', role: 'Stock Lead', dept: 'Stock Building' },
  { name: 'Amit Singh', role: 'Machining Lead', dept: 'Machining' },
  { name: 'Sarah Jenkins', role: 'Lamination Lead', dept: 'Lamination' },
  { name: 'Mike Ross', role: 'Assembly Lead', dept: 'Assembly' },
];

export default function ProjectManagerDashboard() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [boms, setBoms] = useState<any[]>([]);
  const [selectedBOM, setSelectedBOM] = useState<any>(null); 
  
  // Assignment Form State
  const [assignForm, setAssignForm] = useState({
     dept: 'Stock Building',
     supervisor: '',
     task: 'Base Making',
     targetDate: '',
     allocationSQM: 0 // How much of the project area is for this task?
  });

  useEffect(() => {
    const savedBoms = localStorage.getItem('boms');
    if (savedBoms) {
        try { setBoms(JSON.parse(savedBoms)); } catch(e) {}
    }
  }, []);

  // Auto-select supervisor when dept changes
  useEffect(() => {
    const lead = SUPERVISORS.find(s => s.dept === assignForm.dept);
    setAssignForm(prev => ({ 
        ...prev, 
        supervisor: lead ? lead.name : '',
        task: DEPARTMENTS[assignForm.dept][0] // Default to first task
    }));
  }, [assignForm.dept]);

  // --- ASSIGNMENT LOGIC (Divide Work) ---
  const handleAssign = () => {
    if(!selectedBOM || !assignForm.supervisor) return;

    // Create the Specific Task Ticket
    const newTask = {
        id: Date.now(),
        projectId: selectedBOM.projectCode,
        projectName: selectedBOM.projectDescription, // "Hull #42"
        
        // The Specific Slice of Work
        department: assignForm.dept,       // "Stock Building"
        operation: assignForm.task,        // "Stock Cutting"
        assignedTo: assignForm.supervisor, // "Rajesh"
        
        // Targets
        targetSQM: assignForm.allocationSQM > 0 ? assignForm.allocationSQM : selectedBOM.sqmPerPart,
        completedSQM: 0,
        
        status: 'Pending',
        createdDate: new Date().toISOString(),
    };

    // Save to Tooling Database
    const toolingJobs = JSON.parse(localStorage.getItem('tooling_jobs') || "[]");
    localStorage.setItem('tooling_jobs', JSON.stringify([...toolingJobs, newTask]));

    alert(`Task Created:\n${assignForm.task} assigned to ${assignForm.supervisor}`);
    setSelectedBOM(null);
  };

  // --- EXCEL UPLOAD (Standard) ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(ws);
      const newProjects = data.map((row: any) => ({
        id: Date.now() + Math.random(),
        projectCode: row['Code'] || 'PRJ-X',
        projectDescription: row['Description'] || 'Imported Project',
        moldSeries: row['Series'] || '32',
        totalMolds: parseInt(row['Molds']) || 1,
        targetPartsCompletion: parseInt(row['Target']) || 50,
        sqmPerPart: parseFloat(row['SQM']) || 10,
        status: 'Pending',
      }));
      const updated = [...newProjects, ...boms];
      setBoms(updated);
      localStorage.setItem('boms', JSON.stringify(updated));
    };
    reader.readAsBinaryString(file);
  };

  const deleteProject = (id: number) => {
     const updated = boms.filter(b => b.id !== id);
     setBoms(updated);
     localStorage.setItem('boms', JSON.stringify(updated));
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
           <h1 className="text-4xl font-light text-white tracking-tight">Project Manager</h1>
           <p className="text-zinc-400 mt-1">Work Breakdown & Assignment</p>
        </div>
        <div className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-300 text-sm font-bold">
           PM Access
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-xl">
        <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-6 h-6 text-green-400" /> Master Schedule
            </h2>
        </div>
        <div>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-3 px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-bold shadow-lg shadow-green-900/20 transition-all">
                <UploadCloud className="w-5 h-5" /> Import Projects
            </button>
        </div>
      </div>

      {/* Project List */}
      <div className="space-y-4">
        {boms.map((bom) => (
            <motion.div 
                key={bom.id} 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-all group relative"
            >
                <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                    <div className="flex-1">
                        <div className="flex flex-wrap gap-3 mb-4">
                            <span className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-lg text-sm font-bold">{bom.projectCode}</span>
                            <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-lg text-sm font-bold">Series {bom.moldSeries}</span>
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">{bom.projectDescription}</h3>
                        <div className="grid grid-cols-3 gap-6 mt-4 text-sm text-zinc-400">
                            <div>Area: <strong className="text-white">{bom.sqmPerPart} SQM</strong></div>
                            <div>Molds: <strong className="text-white">{bom.totalMolds}</strong></div>
                            <div>Status: <strong className="text-yellow-400">{bom.status}</strong></div>
                        </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-3">
                        <button 
                            onClick={() => setSelectedBOM(bom)}
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg flex items-center gap-2"
                        >
                            <Layers className="w-4 h-4" /> Assign Work
                        </button>
                        <button onClick={() => deleteProject(bom.id)} className="p-3 text-zinc-500 hover:text-red-400">
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </motion.div>
        ))}
      </div>

      {/* ASSIGNMENT MODAL */}
      <AnimatePresence>
        {selectedBOM && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            >
                <div className="bg-zinc-900 border border-white/10 w-full max-w-lg rounded-3xl p-8 shadow-2xl">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-white">Divide Project Work</h2>
                            <p className="text-zinc-400 text-sm">For: {selectedBOM.projectDescription}</p>
                        </div>
                        <button onClick={() => setSelectedBOM(null)}><XCircle className="w-8 h-8 text-zinc-500 hover:text-white"/></button>
                    </div>

                    <div className="space-y-4">
                        {/* 1. Department */}
                        <div>
                            <label className="text-xs text-zinc-500 uppercase font-bold">1. Select Department</label>
                            <select 
                                className="w-full bg-zinc-800 border border-white/10 rounded-xl p-3 text-white outline-none mt-1"
                                value={assignForm.dept}
                                onChange={e => setAssignForm({...assignForm, dept: e.target.value})}
                            >
                                {Object.keys(DEPARTMENTS).map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>

                        {/* 2. Operation (Specific Task) */}
                        <div>
                            <label className="text-xs text-zinc-500 uppercase font-bold">2. Select Operation</label>
                            <select 
                                className="w-full bg-zinc-800 border border-white/10 rounded-xl p-3 text-white outline-none mt-1"
                                value={assignForm.task}
                                onChange={e => setAssignForm({...assignForm, task: e.target.value})}
                            >
                                {DEPARTMENTS[assignForm.dept].map(op => <option key={op} value={op}>{op}</option>)}
                            </select>
                        </div>

                        {/* 3. Supervisor (Filtered) */}
                        <div>
                            <label className="text-xs text-zinc-500 uppercase font-bold">3. Assign Supervisor</label>
                            <select 
                                className="w-full bg-zinc-800 border border-white/10 rounded-xl p-3 text-white outline-none mt-1"
                                value={assignForm.supervisor}
                                onChange={e => setAssignForm({...assignForm, supervisor: e.target.value})}
                            >
                                {SUPERVISORS.filter(s => s.dept === assignForm.dept).map(s => (
                                    <option key={s.name} value={s.name}>{s.name} (Lead)</option>
                                ))}
                            </select>
                        </div>
                        
                        {/* 4. Target Allocation */}
                        <div>
                            <label className="text-xs text-zinc-500 uppercase font-bold">4. Target Area (SQM)</label>
                            <input 
                                type="number"
                                className="w-full bg-zinc-800 border border-white/10 rounded-xl p-3 text-white outline-none mt-1"
                                placeholder={`Max: ${selectedBOM.sqmPerPart}`}
                                onChange={e => setAssignForm({...assignForm, allocationSQM: parseFloat(e.target.value)})}
                            />
                        </div>
                    </div>

                    <button onClick={handleAssign} className="w-full mt-8 bg-white text-black font-bold py-4 rounded-xl hover:bg-zinc-200 flex items-center justify-center gap-2">
                        <UserPlus className="w-5 h-5" /> Assign & Notify
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}