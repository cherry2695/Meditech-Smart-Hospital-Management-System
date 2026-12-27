import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  BarChart3, Building2, CalendarCheck, CalendarOff, DollarSign, Download,
  LayoutDashboard, Plus, Printer, Stethoscope, Users
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import api from '@/lib/api';
import { NavItem, PortalLayout } from '@/components/layout/PortalLayout';
import { FadeInCard, SkeletonBlock, StatCard, StatusBadge } from '@/components/ui/MotionPrimitives';
import {
  Appointment, Department, DoctorSummary, LeavePolicy, LeaveRequest, PatientSummary, TimeSlot
} from '@/types';

const adminNav: NavItem[] = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Doctors', path: '/admin/doctors', icon: <Stethoscope className="w-4 h-4" /> },
  { label: 'Patients', path: '/admin/patients', icon: <Users className="w-4 h-4" /> },
  { label: 'Departments', path: '/admin/departments', icon: <Building2 className="w-4 h-4" /> },
  { label: 'Leave Approvals', path: '/admin/leaves', icon: <CalendarOff className="w-4 h-4" /> },
  { label: 'Appointments', path: '/admin/appointments', icon: <CalendarCheck className="w-4 h-4" /> },
  { label: 'Reports & Analytics', path: '/admin/reports', icon: <BarChart3 className="w-4 h-4" /> },
];

const CHART_COLORS = ['#0c93e7', '#1cb0a6', '#6366f1', '#f59e0b', '#ec4899', '#10b981'];

export const AdminPortal: React.FC = () => {
  const path = useLocation().pathname;
  const titles: Record<string, { title: string; subtitle: string }> = {
    '/admin/dashboard': { title: 'Hospital Command Dashboard', subtitle: 'Real-time operational analytics, revenue, and clinical throughput' },
    '/admin/doctors': { title: 'Doctor Management', subtitle: 'Onboard physicians, assign departments, and manage credentials' },
    '/admin/patients': { title: 'Patient Directory', subtitle: 'Manage patient accounts and view visit activity' },
    '/admin/departments': { title: 'Department Management', subtitle: 'Configure hospital departments and clinical services' },
    '/admin/leaves': { title: 'Leave Approval & Policy', subtitle: 'Review leave requests, detect conflicts, and configure hospital policies' },
    '/admin/appointments': { title: 'Appointment & Rescheduling', subtitle: 'Monitor all hospital appointments and resolve scheduling conflicts' },
    '/admin/reports': { title: 'Reports & Analytics', subtitle: 'Export CSV reports and inspect department performance' },
  };
  const meta = titles[path] || titles['/admin/dashboard'];

  return (
    <PortalLayout title={meta.title} subtitle={meta.subtitle} navItems={adminNav}>
      {path === '/admin/dashboard' && <AdminDashboardView />}
      {path === '/admin/doctors' && <AdminDoctorsView />}
      {path === '/admin/patients' && <AdminPatientsView />}
      {path === '/admin/departments' && <AdminDepartmentsView />}
      {path === '/admin/leaves' && <AdminLeavesView />}
      {path === '/admin/appointments' && <AdminAppointmentsView />}
      {path === '/admin/reports' && <AdminReportsView />}
    </PortalLayout>
  );
};

const AdminDashboardView: React.FC = () => {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setData(r.data));
  }, []);

  if (!data) return <div className="grid sm:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <SkeletonBlock key={i} />)}</div>;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Doctors" value={data.totalDoctors} subtitle={`${data.totalDepartments} Departments`} icon={<Stethoscope className="w-5 h-5" />} accent="primary-solid" />
        <StatCard title="Total Patients" value={data.totalPatients} subtitle="Registered profiles" icon={<Users className="w-5 h-5" />} accent="blue" />
        <StatCard title="Total Revenue" value={`$${Number(data.totalRevenue || 0).toFixed(2)}`} subtitle="Completed payments" icon={<DollarSign className="w-5 h-5" />} accent="teal" />
        <StatCard title="Total Appointments" value={data.totalAppointments} subtitle={`${data.todayAppointments} Today • ${data.pendingLeaves} Pending Leaves`} icon={<CalendarCheck className="w-5 h-5" />} accent="indigo" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <FadeInCard className="lg:col-span-2 p-5">
          <h3 className="font-bold text-slate-900 mb-4">Daily Patient Visits (14 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.dailyVisits || []}>
                <defs>
                  <linearGradient id="adminVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1cb0a6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1cb0a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="total" stroke="#1cb0a6" strokeWidth={2.5} fill="url(#adminVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </FadeInCard>

        <FadeInCard className="p-5">
          <h3 className="font-bold text-slate-900 mb-4">Appointment Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.statusDistribution || []} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {(data.statusDistribution || []).map((_: any, idx: number) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </FadeInCard>
      </div>

      <FadeInCard className="p-5">
        <h3 className="font-bold text-slate-900 mb-4">Department-Wise Patient Visits</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.departmentStats || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="department" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="appointments" fill="#0c93e7" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </FadeInCard>
    </div>
  );
};

const AdminDoctorsView: React.FC = () => {
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', password: '', departmentId: '',
    qualification: '', specialization: '', experienceYears: 5, consultationFee: 120, bio: ''
  });
  const [error, setError] = useState('');

  const load = () => {
    api.get('/admin/doctors').then((r) => setDoctors(r.data || []));
    api.get('/admin/departments').then((r) => setDepartments(r.data || []));
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/doctors', {
        ...form,
        departmentId: Number(form.departmentId),
        experienceYears: Number(form.experienceYears),
        consultationFee: Number(form.consultationFee),
      });
      setShowAdd(false);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create doctor');
    }
  };

  const toggleStatus = async (doc: DoctorSummary) => {
    await api.patch(`/admin/doctors/${doc.id}/status`, { active: !doc.active });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowAdd(true)} className="px-4 py-2 rounded-xl bg-medical-600 text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      <FadeInCard className="p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-2.5">Code</th>
              <th>Doctor</th>
              <th>Department</th>
              <th>Specialization</th>
              <th>Fee</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {doctors.map((d) => (
              <tr key={d.id}>
                <td className="py-3 font-semibold text-medical-700">{d.doctorCode}</td>
                <td>
                  <p className="font-semibold text-slate-900">{d.fullName}</p>
                  <p className="text-[11px] text-slate-400">{d.email}</p>
                </td>
                <td>{d.departmentName}</td>
                <td>{d.specialization}</td>
                <td className="font-semibold">${d.consultationFee}</td>
                <td><StatusBadge status={d.active ? 'APPROVED' : 'CANCELLED'} /></td>
                <td>
                  <button onClick={() => toggleStatus(d)} className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">
                    {d.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeInCard>

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Register New Doctor</h3>
              <button onClick={() => setShowAdd(false)}>✕</button>
            </div>
            {error && <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded-lg">{error}</p>}
            <form onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-3 text-xs">
              <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
              <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
              <input required type="password" minLength={6} placeholder="Initial Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
              <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
                <option value="">Select Department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input required placeholder="Qualification (MD)" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
              <input required placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
              <input required type="number" placeholder="Fee ($)" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200" />
              <textarea rows={2} placeholder="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200" />
              <button type="submit" className="sm:col-span-2 py-2.5 rounded-xl bg-medical-600 text-white font-semibold">Create Doctor Account</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminPatientsView: React.FC = () => {
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [search, setSearch] = useState('');

  const load = () => {
    api.get('/admin/patients', { params: { search: search || undefined, size: 50 } }).then((r) => setPatients(r.data.content || []));
  };
  useEffect(() => { load(); }, []);

  const toggle = async (p: PatientSummary) => {
    await api.patch(`/admin/patients/${p.id}/status`, { active: !p.active });
    load();
  };

  return (
    <div className="space-y-4">
      <FadeInCard className="p-4 flex gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Search patient name, email, or code..." className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        <button onClick={load} className="px-4 py-2 rounded-xl bg-medical-600 text-white text-sm font-semibold">Search</button>
      </FadeInCard>
      <FadeInCard className="p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-2.5">Code</th>
              <th>Name</th>
              <th>Blood Group</th>
              <th>Appointments</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {patients.map((p) => (
              <tr key={p.id}>
                <td className="py-3 font-semibold text-medical-700">{p.patientCode}</td>
                <td>
                  <p className="font-semibold text-slate-900">{p.fullName}</p>
                  <p className="text-[11px] text-slate-400">{p.email}</p>
                </td>
                <td>{p.bloodGroup || '—'}</td>
                <td>{p.appointmentCount}</td>
                <td><StatusBadge status={p.active ? 'APPROVED' : 'CANCELLED'} /></td>
                <td>
                  <button onClick={() => toggle(p)} className="px-3 py-1 rounded-lg bg-slate-100 font-semibold">
                    {p.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeInCard>
    </div>
  );
};

const AdminDepartmentsView: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [form, setForm] = useState({ name: '', code: '', description: '', treatmentsSummary: '' });
  const load = () => api.get('/admin/departments').then((r) => setDepartments(r.data || []));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/departments', form);
    setForm({ name: '', code: '', description: '', treatmentsSummary: '' });
    load();
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <FadeInCard className="p-6 h-fit space-y-3">
        <h3 className="font-bold text-slate-900">Create Department</h3>
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <input required placeholder="Department Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input required placeholder="Code (e.g. NEUR)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <textarea rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <textarea rows={2} placeholder="Treatments Summary" value={form.treatmentsSummary} onChange={(e) => setForm({ ...form, treatmentsSummary: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-medical-600 text-white font-semibold">Add Department</button>
        </form>
      </FadeInCard>
      <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
        {departments.map((d) => (
          <FadeInCard key={d.id} className="p-5">
            <div className="flex justify-between items-center">
              <span className="px-2 py-0.5 rounded bg-medical-50 text-medical-700 text-xs font-bold">{d.code}</span>
              <span className="text-xs font-semibold text-tealcare-600">{d.doctorCount} Doctors</span>
            </div>
            <h4 className="font-bold text-slate-900 mt-2">{d.name}</h4>
            <p className="text-xs text-slate-500 mt-1">{d.description}</p>
          </FadeInCard>
        ))}
      </div>
    </div>
  );
};

const AdminLeavesView: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [policy, setPolicy] = useState<LeavePolicy | null>(null);
  const [conflictWarning, setConflictWarning] = useState<Appointment[]>([]);
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/admin/leaves', { params: { size: 50 } }).then((r) => setLeaves(r.data.content || []));
    api.get('/admin/leave-policy').then((r) => setPolicy(r.data));
  };
  useEffect(() => { load(); }, []);

  const handleApprove = async (id: number) => {
    const res = await api.patch(`/admin/leaves/${id}/approve`, { adminNotes: 'Approved by Super Admin' });
    setConflictWarning(res.data.conflictingAppointments || []);
    setMsg('Leave approved.');
    load();
  };

  const handleReject = async (id: number) => {
    const reason = prompt('Enter rejection reason:') || 'Operational staffing requirements';
    await api.patch(`/admin/leaves/${id}/reject`, { rejectionReason: reason });
    setMsg('Leave rejected.');
    load();
  };

  const savePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!policy) return;
    await api.put('/admin/leave-policy', policy);
    setMsg('Leave policy updated.');
  };

  return (
    <div className="space-y-6">
      {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">{msg}</div>}
      {conflictWarning.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
          <p className="font-bold">Warning: {conflictWarning.length} existing appointment(s) need rescheduling!</p>
          <p>Existing patient appointments were preserved. Please reschedule them in the Appointments tab.</p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <FadeInCard className="lg:col-span-2 p-5 space-y-3">
          <h3 className="font-bold text-slate-900">Doctor Leave Requests</h3>
          {leaves.map((l) => (
            <div key={l.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">{l.doctorName}</span>
                  <span className="text-xs text-slate-500">({l.departmentName})</span>
                  <StatusBadge status={l.status} />
                </div>
                <p className="text-xs text-slate-700 mt-1">{l.leaveType}: {l.startDate} to {l.endDate} ({l.durationDays} days)</p>
                <p className="text-xs text-slate-500 mt-0.5">{l.reason}</p>
                {l.conflictingAppointmentsCount > 0 && (
                  <p className="text-[11px] font-semibold text-amber-700 mt-1">
                    ⚠ {l.conflictingAppointmentsCount} conflicting appointment(s) detected
                  </p>
                )}
              </div>
              {l.status === 'PENDING' && (
                <div className="flex gap-2">
                  <button onClick={() => handleApprove(l.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Approve</button>
                  <button onClick={() => handleReject(l.id)} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold">Reject</button>
                </div>
              )}
            </div>
          ))}
        </FadeInCard>

        {policy && (
          <FadeInCard className="p-5 h-fit space-y-3">
            <h3 className="font-bold text-slate-900">Leave Policy Limits</h3>
            <form onSubmit={savePolicy} className="space-y-2.5 text-xs">
              <div>
                <label className="text-slate-600 font-semibold">Max Consecutive Days</label>
                <input type="number" value={policy.maxConsecutiveDays} onChange={(e) => setPolicy({ ...policy, maxConsecutiveDays: Number(e.target.value) })} className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-200" />
              </div>
              <div>
                <label className="text-slate-600 font-semibold">Max Days / Month</label>
                <input type="number" value={policy.maxDaysPerMonth} onChange={(e) => setPolicy({ ...policy, maxDaysPerMonth: Number(e.target.value) })} className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-200" />
              </div>
              <div>
                <label className="text-slate-600 font-semibold">Max Days / Year</label>
                <input type="number" value={policy.maxDaysPerYear} onChange={(e) => setPolicy({ ...policy, maxDaysPerYear: Number(e.target.value) })} className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-200" />
              </div>
              <div>
                <label className="text-slate-600 font-semibold">Min Notice Days</label>
                <input type="number" value={policy.minNoticeDays} onChange={(e) => setPolicy({ ...policy, minNoticeDays: Number(e.target.value) })} className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-200" />
              </div>
              <button type="submit" className="w-full py-2 rounded-xl bg-medical-600 text-white font-semibold">Save Policy</button>
            </form>
          </FadeInCard>
        )}
      </div>
    </div>
  );
};

const AdminAppointmentsView: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [search, setSearch] = useState('');
  const [reschedApt, setReschedApt] = useState<Appointment | null>(null);
  const [newDoctorId, setNewDoctorId] = useState('');
  const [newDate, setNewDate] = useState('');
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [newTime, setNewTime] = useState('');
  const [reason, setReason] = useState('');

  const load = () => {
    api.get('/admin/appointments', { params: { search: search || undefined, size: 50 } }).then((r) => setAppointments(r.data.content || []));
    api.get('/admin/doctors').then((r) => setDoctors(r.data || []));
  };
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (newDoctorId && newDate) {
      api.get(`/public/doctors/${newDoctorId}/slots`, { params: { date: newDate } }).then((r) => setSlots(r.data || []));
    }
  }, [newDoctorId, newDate]);

  const openResched = (a: Appointment) => {
    setReschedApt(a);
    setNewDoctorId(String(a.doctorId));
    setNewDate(a.appointmentDate);
    setNewTime('');
    setReason('Schedule optimization / doctor availability update');
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedApt || !newTime) return;
    await api.patch(`/admin/appointments/${reschedApt.id}/reschedule`, {
      newDoctorId: Number(newDoctorId),
      newDate,
      newStartTime: newTime,
      reason,
    });
    setReschedApt(null);
    load();
  };

  return (
    <div className="space-y-4">
      <FadeInCard className="p-4 flex gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Search patient, doctor, or code..." className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        <button onClick={load} className="px-4 py-2 rounded-xl bg-medical-600 text-white text-sm font-semibold">Search</button>
      </FadeInCard>

      <FadeInCard className="p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-2.5">Code</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {appointments.map((a) => (
              <tr key={a.id}>
                <td className="py-3 font-semibold text-medical-700">{a.appointmentCode}</td>
                <td>{a.patientName}</td>
                <td>{a.doctorName} ({a.departmentName})</td>
                <td>{a.appointmentDate} {a.startTime}</td>
                <td><StatusBadge status={a.status} /></td>
                <td>
                  {a.status !== 'COMPLETED' && a.status !== 'CANCELLED' && (
                    <button onClick={() => openResched(a)} className="px-3 py-1 rounded-lg bg-medical-50 text-medical-700 font-semibold">
                      Reschedule
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeInCard>

      {reschedApt && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Reschedule {reschedApt.appointmentCode}</h3>
              <button onClick={() => setReschedApt(null)}>✕</button>
            </div>
            <form onSubmit={handleReschedule} className="space-y-3 text-xs">
              <select value={newDoctorId} onChange={(e) => setNewDoctorId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} ({d.departmentName})</option>)}
              </select>
              <input type="date" min={new Date().toISOString().split('T')[0]} value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto">
                {slots.filter((s) => s.available).map((s) => (
                  <button type="button" key={s.startTime} onClick={() => setNewTime(s.startTime)} className={`py-1.5 rounded-lg border font-semibold ${newTime === s.startTime ? 'bg-medical-600 text-white' : 'bg-white border-slate-200'}`}>
                    {s.startTime}
                  </button>
                ))}
              </div>
              <input required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Rescheduling reason" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              <button type="submit" disabled={!newTime} className="w-full py-2.5 rounded-xl bg-medical-600 text-white font-semibold disabled:opacity-50">
                Confirm Reschedule
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminReportsView: React.FC = () => {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get('/admin/reports').then((r) => setData(r.data)); }, []);

  const exportCsv = () => {
    if (!data?.departmentStats) return;
    const rows = [['Department', 'Appointments', 'Revenue']];
    data.departmentStats.forEach((d: any) => rows.push([d.department, d.appointments, d.revenue]));
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hospital-department-report.csv';
    a.click();
  };

  if (!data) return <SkeletonBlock className="h-64" />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <button onClick={() => window.print()} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold flex items-center gap-1.5">
          <Printer className="w-4 h-4" /> Print Report
        </button>
        <button onClick={exportCsv} className="px-4 py-2 rounded-xl bg-tealcare-600 text-white text-xs font-semibold flex items-center gap-1.5">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>
      <FadeInCard className="p-5 overflow-x-auto">
        <h3 className="font-bold text-slate-900 mb-4">Department Performance & Revenue</h3>
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-2.5">Department</th>
              <th>Total Appointments</th>
              <th>Revenue Collected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data.departmentStats || []).map((d: any) => (
              <tr key={d.department}>
                <td className="py-3 font-semibold text-slate-900">{d.department}</td>
                <td>{d.appointments}</td>
                <td className="font-bold text-tealcare-700">${Number(d.revenue || 0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeInCard>
    </div>
  );
};
