import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import {
  Search, UserPlus, Phone, Mail, Calendar,
  HeartPulse, FileText, Video, AlertTriangle,
  ShieldCheck, Activity, Users
} from 'lucide-react';
import { User } from "lucide-react";

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  avatar: string;
  condition: string;
  lastVisit: string;
  status: 'active' | 'critical' | 'stable' | 'warning';
  heartRate: number;
  bloodPressure: string;
  spo2: number;
  healthScore: number;
  aiAnalysis: string;
}


export default function Patients() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [allPatients, setAllPatients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  useEffect(() => {
  fetch("http://localhost:5000/patients")
    .then((res) => res.json())
    .then((data) => {
  console.log(data);

  const patients = data.patients || [];

  setAllPatients(patients);

  if (patients.length > 0) {
    setSelectedPatient(patients[0]);
  }
})
    .catch((err) => console.log(err));
}, []);

  const filtered = allPatients.filter((p: any) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.condition.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || p.status === filter;
    return matchSearch && matchFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return { bg: '#F0FDF4', text: '#10B981', label: 'Stable' };
      case 'active': return { bg: '#F0F9FF', text: '#06B6D4', label: 'Active' };
      case 'warning': return { bg: '#FFFBEB', text: '#F97316', label: 'Warning' };
      case 'critical': return { bg: '#FEF2F2', text: '#EF4444', label: 'Critical' };
      default: return { bg: '#F8FAFC', text: '#64748B', label: status };
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#10B981';
    if (score >= 75) return '#06B6D4';
    if (score >= 60) return '#F97316';
    return '#EF4444';
  };

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B] font-ui">Patients</h1>
          <p className="text-sm text-[#64748B] mt-1 font-ui">Manage your patients and their health records</p>
        </div>
        {user?.role === 'doctor' && (
          <button className="flex items-center gap-2 px-4 py-2.5 bg-[#06B6D4] text-white rounded-xl text-sm font-semibold hover:bg-[#0891B2] transition-colors shadow-sm font-ui">
            <UserPlus className="w-4 h-4" />
            Add Patient
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search patients by name or condition..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-white border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] transition-shadow font-ui"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'stable', 'active', 'warning', 'critical'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-colors font-ui ${
                filter === f
                  ? 'bg-[#06B6D4] text-white'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-[#F8FAFC]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Patient Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Patient List */}
        <div className="space-y-3">
          {filtered.map((patient: any) => {
            const status = getStatusColor(patient.status);
            return (
              <button
               key={`${patient._id}-${patient.name}`}
                onClick={() => setSelectedPatient(patient)}
                className={`w-full bg-white rounded-xl p-4 border transition-all text-left hover:shadow-md ${
                  selectedPatient?.name === patient.name ? 'border-[#06B6D4] ring-1 ring-[#06B6D4]' : 'border-[#E2E8F0]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
  <User className="w-6 h-6 text-gray-500" />
</div>
                    <span
                      className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white"
                      style={{ backgroundColor: status.text }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#1E293B] truncate font-ui">{patient.name}</p>
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                        style={{ backgroundColor: status.bg, color: status.text }}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] font-ui">{patient.age} yrs • {patient.gender} • {patient.condition}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className="text-lg font-bold font-ui"
                      style={{ color: getScoreColor(patient.healthScore) }}
                    >
                      {patient.healthScore}
                    </div>
                    <p className="text-[10px] text-[#94A3B8] font-ui">Health Score</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Patient Detail */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden sticky top-0">
          {selectedPatient ? (
            <>
              {/* Header */}
              <div className="p-5 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
  <User className="w-6 h-6 text-gray-500" />
</div>
                  <div>
                    <h2 className="text-lg font-bold text-[#1E293B] font-ui">{selectedPatient.name}</h2>
                    <p className="text-sm text-[#64748B] font-ui">{selectedPatient.age} years • {selectedPatient.gender}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor: getStatusColor(selectedPatient.status).bg,
                          color: getStatusColor(selectedPatient.status).text,
                        }}
                      >
                        {getStatusColor(selectedPatient.status).label}
                      </span>
                      {selectedPatient.status === 'critical' && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-[#EF4444]">
                          <AlertTriangle className="w-3 h-3" /> EMERGENCY
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="p-5 border-b border-[#E2E8F0] grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#94A3B8]" />
                  <span className="text-xs text-[#1E293B] font-ui">{selectedPatient.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#94A3B8]" />
                  <span className="text-xs text-[#1E293B] font-ui">{selectedPatient.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#94A3B8]" />
                  <span className="text-xs text-[#1E293B] font-ui">Last visit: {selectedPatient.lastVisit}</span>
                </div>
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-[#94A3B8]" />
                  <span className="text-xs text-[#1E293B] font-ui">{selectedPatient.condition}</span>
                </div>
              </div>

              {/* Vitals */}
              <div className="p-5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-bold text-[#1E293B] mb-3 font-ui">Current Vitals</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#F8FAFC] rounded-xl p-3 text-center">
                    <Activity className="w-5 h-5 text-[#EF4444] mx-auto mb-1" />
                    <p className="text-lg font-bold text-[#1E293B] font-mono-data">{selectedPatient.heartRate}</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">BPM</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3 text-center">
                    <HeartPulse className="w-5 h-5 text-[#06B6D4] mx-auto mb-1" />
                    <p className="text-sm font-bold text-[#1E293B] font-mono-data">{selectedPatient.bloodPressure}</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">mmHg</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3 text-center">
                    <ShieldCheck className="w-5 h-5 text-[#10B981] mx-auto mb-1" />
                    <p className="text-lg font-bold text-[#1E293B] font-mono-data">{selectedPatient.spo2}%</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">SpO2</p>
                  </div>
                </div>
              </div>

              {/* AI Analysis */}
              <div className="p-5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-bold text-[#1E293B] mb-2 font-ui flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#06B6D4]" />
                  AI Analysis
                </h3>
                <div className={`p-3 rounded-xl text-xs font-ui ${
                  selectedPatient.status === 'critical' ? 'bg-[#FEF2F2] text-[#DC2626]' :
                  selectedPatient.status === 'warning' ? 'bg-[#FFFBEB] text-[#92400E]' :
                  'bg-[#F0FDF4] text-[#166534]'
                }`}>
                  {selectedPatient.aiAnalysis}
                </div>
              </div>

              {/* Actions */}
              <div className="p-5 flex gap-3">
                <button
                  onClick={() => navigate('/video-call')}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-[#06B6D4] text-white rounded-xl text-sm font-semibold hover:bg-[#0891B2] transition-colors font-ui"
                >
                  <Video className="w-4 h-4" />
                  Video Call
                </button>
                <button
                  onClick={() => navigate('/health-metrics')}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F8FAFC] text-[#1E293B] border border-[#E2E8F0] rounded-xl text-sm font-semibold hover:bg-[#F1F5F9] transition-colors font-ui"
                >
                  <FileText className="w-4 h-4" />
                  View Records
                </button>
              </div>
            </>
          ) : (
            <div className="p-10 text-center">
              <Users className="w-12 h-12 text-[#E2E8F0] mx-auto mb-3" />
              <p className="text-sm text-[#94A3B8] font-ui">Select a patient to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
