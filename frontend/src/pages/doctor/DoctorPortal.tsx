import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Calendar, CalendarOff, CheckCircle, Clock, Download, FileText,
  LayoutDashboard, Plus, Search, Stethoscope, Trash2, User
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import api from '@/lib/api';
import { NavItem, PortalLayout } from '@/components/layout/PortalLayout';
import { FadeInCard, SkeletonBlock, StatCard, StatusBadge } from '@/components/ui/MotionPrimitives';
import {
  Appointment, DoctorSummary, LeaveRequest, MedicineItem, Prescription, WorkingHours
} from '@/types';
import { downloadPrescriptionPdf } from '@/lib/pdfGenerator';

const doctorNav: NavItem[] = [
  { label: 'Dashboard', path: '/doctor/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Appointments', path: '/doctor/appointments', icon: <Calendar className="w-4 h-4" /> },
  { label: 'Prescriptions', path: '/doctor/prescriptions', icon: <FileText className="w-4 h-4" /> },
  { label: 'Working Hours', path: '/doctor/schedule', icon: <Clock className="w-4 h-4" /> },
  { label: 'Leave Requests', path: '/doctor/leaves', icon: <CalendarOff className="w-4 h-4" /> },
  { label: 'My Profile', path: '/doctor/profile', icon: <User className="w-4 h-4" /> },
];

export const DoctorPortal: React.FC = () => {
  const path = useLocation().pathname;
  const titles: Record<string, { title: string; subtitle: string }> = {
    '/doctor/dashboard': { title: 'Doctor Workspace', subtitle: 'Daily schedule, patient queue, and weekly consultation trends' },
    '/doctor/appointments': { title: 'Appointment & Consultation', subtitle: 'Conduct consultations, review patient history, and issue prescriptions' },
    '/doctor/prescriptions': { title: 'Issued Prescriptions', subtitle: 'Review digital prescriptions and download PDF copies' },
    '/doctor/schedule': { title: 'Working Hours & Blocked Dates', subtitle: 'Configure weekly availability, breaks, and slot durations' },
    '/doctor/leaves': { title: 'Leave Management', subtitle: 'Apply for leave and track approval status' },
    '/doctor/profile': { title: 'Doctor Profile & Security', subtitle: 'Update professional biography and account password' },
  };
  const meta = titles[path] || titles['/doctor/dashboard'];

  return (
    <PortalLayout title={meta.title} subtitle={meta.subtitle} navItems={doctorNav}>
      {path === '/doctor/dashboard' && <DoctorDashboardView />}
      {path === '/doctor/appointments' && <DoctorAppointmentsView />}
      {path === '/doctor/prescriptions' && <DoctorPrescriptionsView />}
      {path === '/doctor/schedule' && <DoctorScheduleView />}
      {path === '/doctor/leaves' && <DoctorLeavesView />}
      {path === '/doctor/profile' && <DoctorProfileView />}
    </PortalLayout>
  );
};

const DoctorDashboardView: React.FC = () => {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    api.get('/doctors/dashboard').then((r) => setData(r.data));
  }, []);

  if (!data) return <div className="grid sm:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <SkeletonBlock key={i} />)}</div>;

  const todayAppts: Appointment[] = data.todayAppointments || [];
  const nextApt: Appointment | null = data.nextAppointment;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-medical-600 to-tealcare-600 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-medical-100 font-semibold">Good Day</p>
          <h2 className="text-2xl font-bold mt-1">{data.profile?.fullName}</h2>
          <p className="text-xs text-medical-100 mt-1">{data.profile?.departmentName} • {data.profile?.specialization}</p>
        </div>
        {nextApt && (
          <div className="bg-white/15 backdrop-blur-md rounded-xl p-3.5 border border-white/20 text-xs">
            <p className="text-medical-100 font-semibold">Next Appointment</p>
            <p className="font-bold text-sm mt-0.5">{nextApt.patientName}</p>
            <p className="text-medical-100">{nextApt.appointmentDate} at {nextApt.startTime}</p>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Today's Visits" value={data.todayAppointmentsCount} icon={<Calendar className="w-5 h-5" />} accent="blue" />
        <StatCard title="Upcoming" value={data.upcomingAppointmentsCount} icon={<Clock className="w-5 h-5" />} accent="teal" />
        <StatCard title="Completed" value={data.completedVisits} icon={<CheckCircle className="w-5 h-5" />} accent="indigo" />
        <StatCard title="Patients Seen" value={data.totalPatientsSeen} icon={<Stethoscope className="w-5 h-5" />} accent="blue" />
        <StatCard title="Pending Leaves" value={data.pendingLeaveRequests} icon={<CalendarOff className="w-5 h-5" />} accent="amber" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <FadeInCard className="lg:col-span-2 p-5">
          <h3 className="font-bold text-slate-900 mb-4">Weekly Consultation Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyStats || []}>
                <defs>
                  <linearGradient id="docChart" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c93e7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0c93e7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="appointments" stroke="#0c93e7" strokeWidth={2.5} fill="url(#docChart)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </FadeInCard>

        <FadeInCard className="p-5">
          <h3 className="font-bold text-slate-900 mb-4">Today's Queue</h3>
          {todayAppts.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No appointments scheduled for today.</p>
          ) : (
            <div className="space-y-3">
              {todayAppts.map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{a.patientName}</p>
                    <p className="text-[11px] text-slate-500">{a.startTime} • {a.reason}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          )}
        </FadeInCard>
      </div>
    </div>
  );
};

const DoctorAppointmentsView: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activeApt, setActiveApt] = useState<Appointment | null>(null);
  const [patientHistory, setPatientHistory] = useState<any>(null);

  // Consultation Form
  const [diagnosis, setDiagnosis] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [vitals, setVitals] = useState('BP: 120/80 | HR: 72 bpm');
  const [consultMsg, setConsultMsg] = useState('');

  // Prescription Builder
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    { medicineName: '', dosage: '', frequency: 'Twice daily', duration: '7 days', route: 'Oral', instructions: '' },
  ]);
  const [followUpDate, setFollowUpDate] = useState('');
  const [advice, setAdvice] = useState('');
  const [rxMsg, setRxMsg] = useState('');

  const load = () => {
    const params: any = { size: 50 };
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    api.get('/doctors/appointments', { params }).then((r) => setAppointments(r.data.content || []));
  };

  useEffect(() => { load(); }, [statusFilter]);

  const openConsultation = async (apt: Appointment) => {
    setActiveApt(apt);
    setConsultMsg('');
    setRxMsg('');
    setDiagnosis('');
    setSymptoms(apt.reason || '');
    setClinicalNotes('');
    setRecommendations('');
    try {
      const res = await api.get(`/doctors/patients/${apt.patientId}/history`);
      setPatientHistory(res.data);
    } catch {
      setPatientHistory(null);
    }
  };

  const handleSaveConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApt) return;
    await api.post('/doctors/consultations', {
      appointmentId: activeApt.id,
      diagnosis,
      symptoms,
      clinicalNotes,
      treatmentRecommendations: recommendations,
      vitalsSummary: vitals,
      markCompleted: true,
    });
    setConsultMsg('Consultation saved & appointment marked COMPLETED.');
    load();
  };

  const handleIssuePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApt) return;
    const validMeds = medicines.filter((m) => m.medicineName.trim());
    if (validMeds.length === 0) return;
    await api.post('/doctors/prescriptions', {
      appointmentId: activeApt.id,
      diagnosis: diagnosis || 'Clinical Evaluation',
      followUpDate: followUpDate || null,
      additionalAdvice: advice,
      status: 'ISSUED',
      medicines: validMeds,
    });
    setRxMsg('Digital prescription issued & patient notified!');
    load();
  };

  return (
    <div className="space-y-4">
      <FadeInCard className="p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search patient name or code..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
          <option value="">All Statuses</option>
          <option value="BOOKED">BOOKED</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="RESCHEDULED">RESCHEDULED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <button onClick={load} className="px-4 py-2 rounded-xl bg-medical-600 text-white text-sm font-semibold">Search</button>
      </FadeInCard>

      <FadeInCard className="p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-2.5">Code</th>
              <th>Patient</th>
              <th>Date & Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {appointments.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50/70">
                <td className="py-3 font-semibold text-medical-700">{a.appointmentCode}</td>
                <td>
                  <p className="font-semibold text-slate-900">{a.patientName}</p>
                  <p className="text-[11px] text-slate-400">{a.patientCode}</p>
                </td>
                <td>{a.appointmentDate} <span className="text-slate-500">{a.startTime}</span></td>
                <td className="max-w-[200px] truncate">{a.reason}</td>
                <td><StatusBadge status={a.status} /></td>
                <td><StatusBadge status={a.paymentStatus} /></td>
                <td>
                  {a.status !== 'CANCELLED' && (
                    <button
                      onClick={() => openConsultation(a)}
                      className="px-3 py-1.5 rounded-lg bg-medical-50 text-medical-700 font-semibold hover:bg-medical-600 hover:text-white transition-colors"
                    >
                      Consult & Rx
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeInCard>

      {/* Consultation & Prescription Workspace Modal */}
      {activeApt && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 my-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Consultation Workspace — {activeApt.patientName}</h3>
                <p className="text-xs text-slate-500">{activeApt.appointmentCode} • {activeApt.appointmentDate} at {activeApt.startTime}</p>
              </div>
              <button onClick={() => setActiveApt(null)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            {patientHistory && (
              <div className="bg-medical-50/60 border border-medical-100 rounded-2xl p-4 text-xs space-y-1">
                <p className="font-bold text-medical-800">Patient Clinical Summary</p>
                <p>Blood Group: <span className="font-semibold">{patientHistory.patient?.bloodGroup || 'N/A'}</span> • Allergies: <span className="font-semibold text-rose-600">{patientHistory.patient?.allergies || 'None'}</span></p>
                <p className="text-slate-600">Previous Visits: {patientHistory.medicalRecords?.length || 0} • Past Prescriptions: {patientHistory.prescriptions?.length || 0}</p>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Consultation Form */}
              <form onSubmit={handleSaveConsultation} className="space-y-3 border border-slate-100 rounded-2xl p-4">
                <h4 className="font-bold text-sm text-slate-900">1. Clinical Record & Diagnosis</h4>
                {consultMsg && <p className="text-xs bg-emerald-50 text-emerald-700 p-2 rounded-lg font-semibold">{consultMsg}</p>}
                <input required value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Primary Diagnosis *" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <input value={vitals} onChange={(e) => setVitals(e.target.value)} placeholder="Vitals (BP, HR, Temp)" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <textarea rows={2} value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="Symptoms" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <textarea rows={2} value={clinicalNotes} onChange={(e) => setClinicalNotes(e.target.value)} placeholder="Clinical Notes" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <textarea rows={2} value={recommendations} onChange={(e) => setRecommendations(e.target.value)} placeholder="Treatment Recommendations" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-medical-600 text-white text-xs font-semibold">
                  Save Consultation & Complete Visit
                </button>
              </form>

              {/* Prescription Form */}
              <form onSubmit={handleIssuePrescription} className="space-y-3 border border-slate-100 rounded-2xl p-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm text-slate-900">2. Digital Prescription</h4>
                  <button
                    type="button"
                    onClick={() => setMedicines([...medicines, { medicineName: '', dosage: '', frequency: 'Once daily', duration: '7 days', route: 'Oral', instructions: '' }])}
                    className="text-xs font-semibold text-tealcare-600 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Medicine
                  </button>
                </div>
                {rxMsg && <p className="text-xs bg-emerald-50 text-emerald-700 p-2 rounded-lg font-semibold">{rxMsg}</p>}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {medicines.map((m, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex gap-2">
                        <input
                          required
                          placeholder="Medicine name *"
                          value={m.medicineName}
                          onChange={(e) => { const copy = [...medicines]; copy[idx].medicineName = e.target.value; setMedicines(copy); }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                        />
                        {medicines.length > 1 && (
                          <button type="button" onClick={() => setMedicines(medicines.filter((_, i) => i !== idx))} className="text-rose-500 p-1">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <input required placeholder="Dosage (5mg)" value={m.dosage} onChange={(e) => { const copy = [...medicines]; copy[idx].dosage = e.target.value; setMedicines(copy); }} className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white" />
                        <input required placeholder="Frequency" value={m.frequency} onChange={(e) => { const copy = [...medicines]; copy[idx].frequency = e.target.value; setMedicines(copy); }} className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white" />
                        <input required placeholder="Duration" value={m.duration} onChange={(e) => { const copy = [...medicines]; copy[idx].duration = e.target.value; setMedicines(copy); }} className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-500">Follow-up Date</label>
                    <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Advice</label>
                    <input value={advice} onChange={(e) => setAdvice(e.target.value)} placeholder="After meals..." className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-tealcare-600 text-white text-xs font-semibold">
                  Issue Digital Prescription
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DoctorPrescriptionsView: React.FC = () => {
  const [list, setList] = useState<Prescription[]>([]);
  useEffect(() => { api.get('/doctors/prescriptions').then((r) => setList(r.data || [])); }, []);
  return (
    <div className="space-y-4">
      {list.map((rx) => (
        <FadeInCard key={rx.id} className="p-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-medical-600">{rx.prescriptionCode}</span>
              <StatusBadge status={rx.status} />
            </div>
            <h3 className="font-bold text-slate-900 mt-1">{rx.patientName} — {rx.diagnosis}</h3>
            <p className="text-xs text-slate-500">Visit: {rx.visitDate} • {rx.medicines.length} medicine(s)</p>
          </div>
          <button onClick={() => downloadPrescriptionPdf(rx)} className="px-4 py-2 rounded-xl bg-medical-50 text-medical-700 text-xs font-semibold flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </FadeInCard>
      ))}
    </div>
  );
};

const DoctorScheduleView: React.FC = () => {
  const [hours, setHours] = useState<WorkingHours[]>([]);
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [newBlockDate, setNewBlockDate] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/doctors/working-hours').then((r) => setHours(r.data || []));
    api.get('/doctors/blocked-dates').then((r) => setBlockedDates(r.data || []));
  };
  useEffect(() => { load(); }, []);

  const saveHours = async () => {
    await api.put('/doctors/working-hours', hours);
    setMsg('Working hours updated successfully.');
  };

  const addBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/doctors/blocked-dates', { blockedDate: newBlockDate, reason: blockReason });
    setNewBlockDate('');
    setBlockReason('');
    load();
  };

  const removeBlock = async (id: number) => {
    await api.delete(`/doctors/blocked-dates/${id}`);
    load();
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <FadeInCard className="lg:col-span-2 p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-slate-900">Weekly Working Hours</h3>
          <button onClick={saveHours} className="px-4 py-2 rounded-xl bg-medical-600 text-white text-xs font-semibold">Save Schedule</button>
        </div>
        {msg && <p className="text-xs bg-emerald-50 text-emerald-700 p-2.5 rounded-xl font-semibold">{msg}</p>}
        <div className="space-y-2.5">
          {hours.map((h, idx) => (
            <div key={h.dayOfWeek} className="p-3 rounded-xl bg-slate-50 border border-slate-100 grid sm:grid-cols-6 gap-2 items-center text-xs">
              <label className="flex items-center gap-2 font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={h.active}
                  onChange={(e) => { const c = [...hours]; c[idx].active = e.target.checked; setHours(c); }}
                />
                {h.dayOfWeek.slice(0, 3)}
              </label>
              <input type="time" value={h.startTime} onChange={(e) => { const c = [...hours]; c[idx].startTime = e.target.value; setHours(c); }} className="px-2 py-1 rounded-lg border border-slate-200 bg-white" />
              <input type="time" value={h.endTime} onChange={(e) => { const c = [...hours]; c[idx].endTime = e.target.value; setHours(c); }} className="px-2 py-1 rounded-lg border border-slate-200 bg-white" />
              <input type="time" value={h.breakStart || ''} onChange={(e) => { const c = [...hours]; c[idx].breakStart = e.target.value; setHours(c); }} placeholder="Break Start" className="px-2 py-1 rounded-lg border border-slate-200 bg-white" />
              <input type="time" value={h.breakEnd || ''} onChange={(e) => { const c = [...hours]; c[idx].breakEnd = e.target.value; setHours(c); }} placeholder="Break End" className="px-2 py-1 rounded-lg border border-slate-200 bg-white" />
              <select value={h.slotDurationMinutes} onChange={(e) => { const c = [...hours]; c[idx].slotDurationMinutes = Number(e.target.value); setHours(c); }} className="px-2 py-1 rounded-lg border border-slate-200 bg-white">
                <option value={15}>15m</option>
                <option value={30}>30m</option>
                <option value={45}>45m</option>
                <option value={60}>60m</option>
              </select>
            </div>
          ))}
        </div>
      </FadeInCard>

      <FadeInCard className="p-6 space-y-4 h-fit">
        <h3 className="font-bold text-slate-900">Block Specific Dates</h3>
        <form onSubmit={addBlock} className="space-y-2.5 text-xs">
          <input type="date" required value={newBlockDate} onChange={(e) => setNewBlockDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input value={blockReason} onChange={(e) => setBlockReason(e.target.value)} placeholder="Reason (optional)" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <button type="submit" className="w-full py-2 rounded-xl bg-tealcare-600 text-white font-semibold">Block Date</button>
        </form>
        <div className="space-y-2 pt-2 border-t border-slate-100">
          {blockedDates.map((b) => (
            <div key={b.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-rose-50/70">
              <div>
                <p className="font-semibold text-slate-800">{b.blockedDate}</p>
                <p className="text-[11px] text-slate-500">{b.reason || 'Blocked'}</p>
              </div>
              <button onClick={() => removeBlock(b.id)} className="text-rose-600 font-bold">✕</button>
            </div>
          ))}
        </div>
      </FadeInCard>
    </div>
  );
};

const DoctorLeavesView: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [leaveType, setLeaveType] = useState('ANNUAL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/doctors/leaves').then((r) => setLeaves(r.data || []));
  useEffect(() => { load(); }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/doctors/leaves', { leaveType, startDate, endDate, reason });
      setMsg('Leave request submitted for Super Admin approval.');
      setReason('');
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Leave request failed validation');
    }
  };

  const handleCancel = async (id: number) => {
    await api.patch(`/doctors/leaves/${id}/cancel`);
    load();
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <FadeInCard className="p-6 space-y-4 h-fit">
        <h3 className="font-bold text-slate-900">Apply for Leave</h3>
        {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}
        {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-medium">{msg}</div>}
        <form onSubmit={handleApply} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Leave Type</label>
            <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
              <option value="ANNUAL">Annual</option>
              <option value="SICK">Sick</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="CONFERENCE">Conference</option>
              <option value="PERSONAL">Personal</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Start Date</label>
            <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">End Date</label>
            <input type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Reason</label>
            <textarea required rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-medical-600 text-white font-semibold">Submit Leave Request</button>
        </form>
      </FadeInCard>

      <FadeInCard className="lg:col-span-2 p-6 space-y-3">
        <h3 className="font-bold text-slate-900">Leave History</h3>
        {leaves.map((l) => (
          <div key={l.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-wrap justify-between items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-slate-900">{l.leaveType}</span>
                <StatusBadge status={l.status} />
                <span className="text-[11px] text-slate-500">{l.durationDays} day(s)</span>
              </div>
              <p className="text-xs text-slate-700 mt-1">{l.startDate} to {l.endDate} — {l.reason}</p>
              {l.rejectionReason && <p className="text-[11px] text-rose-600 mt-1">Rejection reason: {l.rejectionReason}</p>}
            </div>
            {l.status === 'PENDING' && (
              <button onClick={() => handleCancel(l.id)} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold">Cancel</button>
            )}
          </div>
        ))}
      </FadeInCard>
    </div>
  );
};

const DoctorProfileView: React.FC = () => {
  const [profile, setProfile] = useState<DoctorSummary | null>(null);
  const [msg, setMsg] = useState('');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    api.get('/doctors/dashboard').then((r) => setProfile(r.data.profile));
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    await api.put('/doctors/profile', profile);
    setMsg('Profile updated.');
  };

  const changePass = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/auth/change-password', passwords);
    setPasswords({ currentPassword: '', newPassword: '' });
    setMsg('Password changed successfully.');
  };

  if (!profile) return <SkeletonBlock className="h-64" />;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <FadeInCard className="p-6 space-y-4">
        <h3 className="font-bold text-slate-900">Professional Profile</h3>
        {msg && <p className="text-xs bg-emerald-50 text-emerald-700 p-2.5 rounded-xl font-semibold">{msg}</p>}
        <form onSubmit={saveProfile} className="space-y-3 text-xs">
          <input value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} placeholder="Full Name" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="Phone" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input value={profile.qualification} onChange={(e) => setProfile({ ...profile, qualification: e.target.value })} placeholder="Qualification" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input value={profile.specialization} onChange={(e) => setProfile({ ...profile, specialization: e.target.value })} placeholder="Specialization" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <textarea rows={3} value={profile.bio || ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Biography" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <button type="submit" className="px-5 py-2 rounded-xl bg-medical-600 text-white font-semibold">Update Profile</button>
        </form>
      </FadeInCard>

      <FadeInCard className="p-6 space-y-4 h-fit">
        <h3 className="font-bold text-slate-900">Change Password</h3>
        <form onSubmit={changePass} className="space-y-3 text-xs">
          <input type="password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} placeholder="Current Password" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input type="password" required minLength={6} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} placeholder="New Password" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <button type="submit" className="px-5 py-2 rounded-xl bg-tealcare-600 text-white font-semibold">Update Password</button>
        </form>
      </FadeInCard>
    </div>
  );
};
