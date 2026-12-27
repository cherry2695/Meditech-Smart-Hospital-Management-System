import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2, Calendar, CalendarCheck, CreditCard, Download, FileText,
  HeartPulse, LayoutDashboard, Plus, Search, Stethoscope, User, XCircle
} from 'lucide-react';
import api from '@/lib/api';
import { PortalLayout, NavItem } from '@/components/layout/PortalLayout';
import { FadeInCard, SkeletonBlock, StatCard, StatusBadge } from '@/components/ui/MotionPrimitives';
import {
  Appointment, Department, DoctorSummary, MedicalRecord, PatientSummary, PaymentItem, Prescription, TimeSlot
} from '@/types';
import { downloadAppointmentPdf, downloadInvoicePdf, downloadPrescriptionPdf } from '@/lib/pdfGenerator';

const patientNav: NavItem[] = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Book Appointment', path: '/patient/book', icon: <Plus className="w-4 h-4" /> },
  { label: 'Browse Doctors', path: '/patient/doctors', icon: <Stethoscope className="w-4 h-4" /> },
  { label: 'Departments', path: '/patient/departments', icon: <Building2 className="w-4 h-4" /> },
  { label: 'My Appointments', path: '/patient/appointments', icon: <CalendarCheck className="w-4 h-4" /> },
  { label: 'Medical History', path: '/patient/history', icon: <HeartPulse className="w-4 h-4" /> },
  { label: 'Prescriptions', path: '/patient/prescriptions', icon: <FileText className="w-4 h-4" /> },
  { label: 'Payments & Invoices', path: '/patient/payments', icon: <CreditCard className="w-4 h-4" /> },
  { label: 'My Profile', path: '/patient/profile', icon: <User className="w-4 h-4" /> },
];

export const PatientPortal: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  const titles: Record<string, { title: string; subtitle: string }> = {
    '/patient/dashboard': { title: 'Patient Dashboard', subtitle: 'Overview of your care, upcoming visits, and prescriptions' },
    '/patient/book': { title: 'Book an Appointment', subtitle: 'Select a department, specialist, and real-time available slot' },
    '/patient/doctors': { title: 'Browse Doctors', subtitle: 'Find board-certified specialists across hospital departments' },
    '/patient/departments': { title: 'Medical Departments', subtitle: 'Explore clinical centers and available treatments' },
    '/patient/appointments': { title: 'My Appointments', subtitle: 'Manage upcoming visits, cancellations, and confirmations' },
    '/patient/history': { title: 'Medical History', subtitle: 'Your clinical diagnoses, vitals, and consultation notes' },
    '/patient/prescriptions': { title: 'Prescription History', subtitle: 'View issued medications and download digital Rx PDFs' },
    '/patient/payments': { title: 'Payments & Invoices', subtitle: 'Track consultation fees and download receipts (Simulated Sandbox)' },
    '/patient/profile': { title: 'Patient Profile', subtitle: 'Manage personal details, allergies, and emergency contacts' },
  };
  const meta = titles[path] || titles['/patient/dashboard'];

  return (
    <PortalLayout
      title={meta.title}
      subtitle={meta.subtitle}
      navItems={patientNav}
      headerAction={
        <Link
          to="/patient/book"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-medical-600 to-tealcare-600 text-white text-xs font-semibold shadow-sm hover:opacity-95"
        >
          <Plus className="w-4 h-4" /> New Appointment
        </Link>
      }
    >
      {path === '/patient/dashboard' && <PatientDashboardView />}
      {path === '/patient/book' && <BookAppointmentView />}
      {path === '/patient/doctors' && <BrowseDoctorsView />}
      {path === '/patient/departments' && <BrowseDepartmentsView />}
      {path === '/patient/appointments' && <MyAppointmentsView />}
      {path === '/patient/history' && <MedicalHistoryView />}
      {path === '/patient/prescriptions' && <PrescriptionsView />}
      {path === '/patient/payments' && <PaymentsView />}
      {path === '/patient/profile' && <PatientProfileView />}
    </PortalLayout>
  );
};

const PatientDashboardView: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/patients/dashboard').then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid sm:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <SkeletonBlock key={i} />)}</div>;

  const upcoming: Appointment[] = data?.upcomingAppointments || [];
  const prescriptions: Prescription[] = data?.recentPrescriptions || [];
  const payments: PaymentItem[] = data?.recentPayments || [];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-medical-600 via-medical-500 to-tealcare-500 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-medical-100">Welcome back</p>
          <h2 className="text-2xl font-bold mt-1">{data?.profile?.fullName}</h2>
          <p className="text-xs text-medical-100 mt-1">
            Patient ID: {data?.profile?.patientCode} • Blood Group: {data?.profile?.bloodGroup || 'Not set'}
          </p>
        </div>
        <Link
          to="/patient/book"
          className="px-5 py-2.5 rounded-xl bg-white text-medical-700 font-semibold text-xs shadow hover:bg-medical-50 transition-colors self-start sm:self-center"
        >
          + Book Consultation
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Upcoming Visits" value={upcoming.length} icon={<Calendar className="w-5 h-5" />} accent="blue" />
        <StatCard title="Total Appointments" value={data?.totalAppointments || 0} icon={<CalendarCheck className="w-5 h-5" />} accent="teal" delay={0.05} />
        <StatCard title="Completed Visits" value={data?.completedVisits || 0} icon={<HeartPulse className="w-5 h-5" />} accent="indigo" delay={0.1} />
        <StatCard title="Pending Confirmations" value={data?.pendingAppointments || 0} icon={<FileText className="w-5 h-5" />} accent="amber" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <FadeInCard className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">Upcoming Appointments</h3>
            <Link to="/patient/appointments" className="text-xs font-semibold text-medical-600 hover:underline">View all</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No upcoming appointments scheduled.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((apt) => (
                <div key={apt.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{apt.doctorName}</p>
                    <p className="text-xs text-slate-500">{apt.departmentName} • {apt.appointmentDate} at {apt.startTime}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={apt.status} />
                    <StatusBadge status={apt.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </FadeInCard>

        <FadeInCard className="p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Recent Prescriptions</h3>
              <Link to="/patient/prescriptions" className="text-xs text-medical-600 font-semibold">All</Link>
            </div>
            {prescriptions.length === 0 ? (
              <p className="text-xs text-slate-500">No prescriptions yet.</p>
            ) : (
              <div className="space-y-2.5">
                {prescriptions.slice(0, 3).map((rx) => (
                  <div key={rx.id} className="p-3 rounded-xl bg-medical-50/50 border border-medical-100 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{rx.diagnosis}</p>
                      <p className="text-[11px] text-slate-500">{rx.doctorName} • {rx.visitDate}</p>
                    </div>
                    <button onClick={() => downloadPrescriptionPdf(rx)} className="p-1.5 rounded-lg bg-white text-medical-600 shadow-sm hover:bg-medical-50" title="Download PDF">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Recent Payments</h3>
              <Link to="/patient/payments" className="text-xs text-medical-600 font-semibold">All</Link>
            </div>
            {payments.length === 0 ? (
              <p className="text-xs text-slate-500">No payment activity.</p>
            ) : (
              <div className="space-y-2">
                {payments.slice(0, 3).map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium text-slate-800">{p.doctorName}</p>
                      <p className="text-[11px] text-slate-400">{p.appointmentDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">${p.amount}</p>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </FadeInCard>
      </div>
    </div>
  );
};

const BrowseDoctorsView: React.FC = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [deptId, setDeptId] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<DoctorSummary | null>(null);

  const fetchDoctors = () => {
    const params: any = { size: 50 };
    if (search) params.search = search;
    if (deptId) params.departmentId = deptId;
    if (maxFee) params.maxFee = maxFee;
    api.get('/public/doctors', { params }).then((r) => setDoctors(r.data.content || []));
  };

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data || []));
    fetchDoctors();
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [deptId, maxFee]);

  return (
    <div className="space-y-5">
      <FadeInCard className="p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchDoctors()}
            placeholder="Search doctor name or specialization..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <select value={deptId} onChange={(e) => setDeptId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select value={maxFee} onChange={(e) => setMaxFee(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
          <option value="">Any Fee</option>
          <option value="100">Up to $100</option>
          <option value="130">Up to $130</option>
          <option value="160">Up to $160</option>
        </select>
        <button onClick={fetchDoctors} className="px-4 py-2 rounded-xl bg-medical-600 text-white text-sm font-semibold">
          Filter
        </button>
      </FadeInCard>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {doctors.map((doc) => (
          <FadeInCard key={doc.id} className="p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-medical-500 to-tealcare-500 text-white font-bold text-lg flex items-center justify-center">
                  {doc.fullName.replace('Dr. ', '').charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{doc.fullName}</h3>
                  <p className="text-xs text-medical-600 font-medium">{doc.specialization}</p>
                  <p className="text-[11px] text-slate-500">{doc.departmentName} • {doc.experienceYears} yrs exp</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-3 line-clamp-2">{doc.bio}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="font-bold text-slate-900 text-sm">${doc.consultationFee}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedDoc(doc)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Profile
                </button>
                <button
                  onClick={() => navigate(`/patient/book?doctorId=${doc.id}&departmentId=${doc.departmentId}`)}
                  className="px-3 py-1.5 rounded-lg bg-medical-600 text-white text-xs font-semibold hover:bg-medical-700"
                >
                  Book
                </button>
              </div>
            </div>
          </FadeInCard>
        ))}
      </div>

      {selectedDoc && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedDoc.fullName}</h3>
                <p className="text-xs text-medical-600 font-semibold">{selectedDoc.qualification} • {selectedDoc.specialization}</p>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{selectedDoc.bio}</p>
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl">
              <div><span className="text-slate-400">Department:</span> <span className="font-semibold">{selectedDoc.departmentName}</span></div>
              <div><span className="text-slate-400">Experience:</span> <span className="font-semibold">{selectedDoc.experienceYears} years</span></div>
              <div><span className="text-slate-400">Fee:</span> <span className="font-semibold">${selectedDoc.consultationFee}</span></div>
              <div><span className="text-slate-400">Slot Duration:</span> <span className="font-semibold">{selectedDoc.slotDurationMinutes} mins</span></div>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">Working Hours</p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {selectedDoc.workingHours?.filter((w) => w.active).map((w) => (
                  <div key={w.dayOfWeek} className="px-2.5 py-1.5 rounded-lg bg-medical-50/70 text-slate-700">
                    <span className="font-semibold">{w.dayOfWeek.slice(0, 3)}:</span> {w.startTime} - {w.endTime}
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => navigate(`/patient/book?doctorId=${selectedDoc.id}&departmentId=${selectedDoc.departmentId}`)}
              className="w-full py-2.5 rounded-xl bg-medical-600 text-white text-sm font-semibold"
            >
              Book Appointment with {selectedDoc.fullName}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const BrowseDepartmentsView: React.FC = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data || []));
  }, []);

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {departments.map((d) => (
        <FadeInCard key={d.id} className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-medical-50 text-medical-700 text-xs font-bold">{d.code}</span>
              <span className="text-xs font-semibold text-tealcare-600">{d.doctorCount} Doctors</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-3">{d.name}</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{d.description}</p>
            <p className="text-xs text-slate-500 mt-3"><span className="font-semibold text-slate-700">Treatments:</span> {d.treatmentsSummary}</p>
          </div>
          <button
            onClick={() => navigate(`/patient/book?departmentId=${d.id}`)}
            className="mt-5 w-full py-2 rounded-xl bg-medical-50 text-medical-700 hover:bg-medical-600 hover:text-white text-xs font-semibold transition-colors"
          >
            Book in {d.name}
          </button>
        </FadeInCard>
      ))}
    </div>
  );
};

const BookAppointmentView: React.FC = () => {
  const navigate = useNavigate();
  const query = new URLSearchParams(useLocation().search);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [departmentId, setDepartmentId] = useState(query.get('departmentId') || '');
  const [doctorId, setDoctorId] = useState(query.get('doctorId') || '');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [reason, setReason] = useState('');
  const [payNow, setPayNow] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data || []));
  }, []);

  useEffect(() => {
    const params: any = { size: 50 };
    if (departmentId) params.departmentId = departmentId;
    api.get('/public/doctors', { params }).then((r) => setDoctors(r.data.content || []));
  }, [departmentId]);

  useEffect(() => {
    if (doctorId && date) {
      setLoadingSlots(true);
      setSelectedTime('');
      api
        .get(`/public/doctors/${doctorId}/slots`, { params: { date } })
        .then((r) => setSlots(r.data || []))
        .finally(() => setLoadingSlots(false));
    } else {
      setSlots([]);
    }
  }, [doctorId, date]);

  const selectedDoctor = doctors.find((d) => String(d.id) === String(doctorId));

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!doctorId || !selectedTime || !reason.trim()) {
      setError('Please select a doctor, an available time slot, and enter a visit reason.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/patients/appointments', {
        doctorId: Number(doctorId),
        departmentId: Number(selectedDoctor?.departmentId || departmentId),
        appointmentDate: date,
        startTime: selectedTime,
        reason,
        paymentMethod: 'SIMULATED_CARD',
        payNow,
      });
      setConfirmedApt(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedApt) {
    return (
      <FadeInCard className="max-w-xl mx-auto p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CalendarCheck className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Appointment {confirmedApt.status}!</h2>
        <p className="text-sm text-slate-600">
          Code: <span className="font-bold text-slate-900">{confirmedApt.appointmentCode}</span> with {confirmedApt.doctorName}
        </p>
        <div className="bg-slate-50 rounded-2xl p-4 text-xs text-left space-y-1.5">
          <p><span className="text-slate-400">Department:</span> {confirmedApt.departmentName}</p>
          <p><span className="text-slate-400">Date & Time:</span> {confirmedApt.appointmentDate} at {confirmedApt.startTime}</p>
          <p><span className="text-slate-400">Payment:</span> {confirmedApt.paymentStatus} (${confirmedApt.consultationFee})</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button onClick={() => downloadAppointmentPdf(confirmedApt)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Download Pass
          </button>
          <button onClick={() => navigate('/patient/appointments')} className="px-5 py-2 rounded-xl bg-medical-600 text-white text-xs font-semibold">
            View My Appointments
          </button>
        </div>
      </FadeInCard>
    );
  }

  return (
    <form onSubmit={handleBook} className="grid lg:grid-cols-3 gap-6">
      <FadeInCard className="lg:col-span-2 p-6 space-y-5">
        <h3 className="font-bold text-slate-900">1. Select Department, Doctor & Date</h3>
        {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
            <select value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setDoctorId(''); }} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Doctor *</label>
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">Select Specialist</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} ({d.departmentName} - ${d.consultationFee})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Appointment Date *</label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">2. Available Time Slots</label>
          {!doctorId ? (
            <p className="text-xs text-slate-400">Select a doctor to view available time slots.</p>
          ) : loadingSlots ? (
            <p className="text-xs text-medical-600">Loading real-time slots...</p>
          ) : slots.length === 0 ? (
            <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-xl">No available slots on this date (doctor off-duty, blocked, or on approved leave).</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {slots.map((s) => (
                <button
                  type="button"
                  key={s.startTime}
                  disabled={!s.available}
                  onClick={() => setSelectedTime(s.startTime)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                    !s.available
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                      : selectedTime === s.startTime
                      ? 'bg-medical-600 text-white border-medical-600 shadow'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-medical-400'
                  }`}
                >
                  {s.startTime}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">3. Reason for Visit *</label>
          <textarea
            rows={3}
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe your symptoms or consultation purpose..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
      </FadeInCard>

      <FadeInCard className="p-6 space-y-4 h-fit">
        <h3 className="font-bold text-slate-900">Booking Summary</h3>
        <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl">
          <div className="flex justify-between"><span>Doctor:</span><span className="font-semibold text-slate-900">{selectedDoctor?.fullName || '—'}</span></div>
          <div className="flex justify-between"><span>Department:</span><span className="font-semibold">{selectedDoctor?.departmentName || '—'}</span></div>
          <div className="flex justify-between"><span>Date:</span><span className="font-semibold">{date}</span></div>
          <div className="flex justify-between"><span>Time:</span><span className="font-semibold">{selectedTime || '—'}</span></div>
          <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
            <span className="font-bold text-slate-900">Consultation Fee:</span>
            <span className="font-bold text-medical-700">${selectedDoctor?.consultationFee ?? '0.00'}</span>
          </div>
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-xl border border-tealcare-200 bg-tealcare-50/50 cursor-pointer text-xs">
          <input type="checkbox" checked={payNow} onChange={(e) => setPayNow(e.target.checked)} className="mt-0.5" />
          <div>
            <span className="font-semibold text-tealcare-800 block">Pay Now (Simulated Sandbox)</span>
            <span className="text-[11px] text-slate-500">Prototype payment workflow — not a real financial transaction.</span>
          </div>
        </label>

        <button
          type="submit"
          disabled={submitting || !selectedTime}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-medical-600 to-tealcare-600 text-white font-semibold text-sm shadow-lg disabled:opacity-50"
        >
          {submitting ? 'Confirming...' : payNow ? 'Confirm & Pay' : 'Confirm Booking'}
        </button>
      </FadeInCard>
    </form>
  );
};

const MyAppointmentsView: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [tab, setTab] = useState<'UPCOMING' | 'COMPLETED' | 'CANCELLED'>('UPCOMING');

  const load = () => api.get('/patients/appointments').then((r) => setAppointments(r.data || []));
  useEffect(() => { load(); }, []);

  const handleCancel = async (id: number) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    await api.patch(`/patients/appointments/${id}/cancel`);
    load();
  };

  const handlePay = async (id: number) => {
    await api.post(`/patients/appointments/${id}/pay`, { paymentMethod: 'SIMULATED_CARD' });
    load();
  };

  const filtered = appointments.filter((a) => {
    if (tab === 'UPCOMING') return a.status === 'BOOKED' || a.status === 'CONFIRMED' || a.status === 'RESCHEDULED';
    if (tab === 'COMPLETED') return a.status === 'COMPLETED';
    return a.status === 'CANCELLED';
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['UPCOMING', 'COMPLETED', 'CANCELLED'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t ? 'bg-medical-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <FadeInCard className="md:col-span-2 p-8 text-center text-sm text-slate-500">No {tab.toLowerCase()} appointments found.</FadeInCard>
        ) : (
          filtered.map((apt) => (
            <FadeInCard key={apt.id} className="p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[11px] font-bold text-medical-600">{apt.appointmentCode}</span>
                  <h3 className="font-bold text-slate-900">{apt.doctorName}</h3>
                  <p className="text-xs text-slate-500">{apt.departmentName} • {apt.doctorSpecialization}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={apt.status} />
                  <StatusBadge status={apt.paymentStatus} />
                </div>
              </div>
              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl space-y-1">
                <p><span className="font-semibold">Date & Time:</span> {apt.appointmentDate} | {apt.startTime} - {apt.endTime}</p>
                <p><span className="font-semibold">Reason:</span> {apt.reason}</p>
                <p><span className="font-semibold">Fee:</span> ${apt.consultationFee}</p>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={() => downloadAppointmentPdf(apt)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Confirmation
                </button>
                {apt.paymentStatus === 'PENDING' && apt.status !== 'CANCELLED' && (
                  <button onClick={() => handlePay(apt.id)} className="px-3 py-1.5 rounded-lg bg-tealcare-600 text-white text-xs font-semibold">
                    Pay Now (${apt.consultationFee})
                  </button>
                )}
                {(apt.status === 'BOOKED' || apt.status === 'CONFIRMED' || apt.status === 'RESCHEDULED') && (
                  <button onClick={() => handleCancel(apt.id)} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
            </FadeInCard>
          ))
        )}
      </div>
    </div>
  );
};

const MedicalHistoryView: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  useEffect(() => { api.get('/patients/medical-history').then((r) => setRecords(r.data || [])); }, []);
  return (
    <div className="space-y-4">
      {records.length === 0 ? (
        <FadeInCard className="p-8 text-center text-sm text-slate-500">No medical consultation records yet.</FadeInCard>
      ) : (
        records.map((r) => (
          <FadeInCard key={r.id} className="p-5 space-y-2">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900">{r.diagnosis}</h3>
                <p className="text-xs text-slate-500">{r.doctorName} ({r.departmentName}) • {r.visitDate}</p>
              </div>
              <span className="text-xs font-semibold text-medical-600">{r.appointmentCode}</span>
            </div>
            {r.vitalsSummary && <p className="text-xs bg-medical-50/70 text-medical-800 px-3 py-1.5 rounded-lg font-medium">{r.vitalsSummary}</p>}
            {r.clinicalNotes && <p className="text-xs text-slate-600"><span className="font-semibold">Notes:</span> {r.clinicalNotes}</p>}
            {r.treatmentRecommendations && <p className="text-xs text-slate-600"><span className="font-semibold">Recommendations:</span> {r.treatmentRecommendations}</p>}
          </FadeInCard>
        ))
      )}
    </div>
  );
};

const PrescriptionsView: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  useEffect(() => { api.get('/patients/prescriptions').then((r) => setPrescriptions(r.data || [])); }, []);
  return (
    <div className="space-y-4">
      {prescriptions.length === 0 ? (
        <FadeInCard className="p-8 text-center text-sm text-slate-500">No prescriptions issued yet.</FadeInCard>
      ) : (
        prescriptions.map((rx) => (
          <FadeInCard key={rx.id} className="p-5 space-y-3">
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-medical-600">{rx.prescriptionCode}</span>
                  <StatusBadge status={rx.status} />
                </div>
                <h3 className="font-bold text-slate-900 mt-1">{rx.diagnosis}</h3>
                <p className="text-xs text-slate-500">{rx.doctorName} ({rx.departmentName}) • Visit: {rx.visitDate}</p>
              </div>
              <button
                onClick={() => downloadPrescriptionPdf(rx)}
                className="px-3.5 py-2 rounded-xl bg-medical-600 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download PDF
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-t border-slate-100">
                <thead className="text-slate-400">
                  <tr>
                    <th className="py-2">Medicine</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th>Instructions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rx.medicines.map((m, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-semibold text-slate-800">{m.medicineName}</td>
                      <td>{m.dosage}</td>
                      <td>{m.frequency}</td>
                      <td>{m.duration}</td>
                      <td className="text-slate-500">{m.instructions || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rx.additionalAdvice && <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg">Advice: {rx.additionalAdvice}</p>}
          </FadeInCard>
        ))
      )}
    </div>
  );
};

const PaymentsView: React.FC = () => {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  useEffect(() => { api.get('/patients/payments').then((r) => setPayments(r.data || [])); }, []);
  return (
    <FadeInCard className="p-5 overflow-x-auto">
      <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
        Prototype Notice: Payments shown here use a simulated sandbox workflow and are not real financial transactions.
      </div>
      <table className="w-full text-xs text-left">
        <thead className="text-slate-400 border-b border-slate-100">
          <tr>
            <th className="py-2.5">Transaction ID</th>
            <th>Appointment</th>
            <th>Doctor</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Invoice</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="py-3 font-semibold text-slate-800">{p.transactionId}</td>
              <td>{p.appointmentCode} ({p.appointmentDate})</td>
              <td>{p.doctorName}</td>
              <td className="font-bold">${p.amount}</td>
              <td><StatusBadge status={p.status} /></td>
              <td>
                {p.status === 'SUCCESS' && (
                  <button onClick={() => downloadInvoicePdf(p)} className="text-medical-600 font-semibold hover:underline inline-flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" /> Receipt
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </FadeInCard>
  );
};

const PatientProfileView: React.FC = () => {
  const [profile, setProfile] = useState<PatientSummary | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/patients/profile').then((r) => setProfile(r.data));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    await api.put('/patients/profile', profile);
    setMsg('Profile updated successfully.');
  };

  if (!profile) return <SkeletonBlock className="h-64" />;

  return (
    <FadeInCard className="max-w-2xl p-6">
      <h3 className="font-bold text-slate-900 mb-4">Personal & Medical Profile</h3>
      {msg && <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">{msg}</div>}
      <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="text-xs font-semibold text-slate-600">Full Name</label>
          <input value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Phone</label>
          <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Blood Group</label>
          <input value={profile.bloodGroup || ''} onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Emergency Contact</label>
          <input value={profile.emergencyContact || ''} onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-600">Allergies</label>
          <input value={profile.allergies || ''} onChange={(e) => setProfile({ ...profile, allergies: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-600">Medical History Summary</label>
          <textarea rows={3} value={profile.medicalHistorySummary || ''} onChange={(e) => setProfile({ ...profile, medicalHistorySummary: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-medical-600 text-white font-semibold text-xs">Save Changes</button>
        </div>
      </form>
    </FadeInCard>
  );
};
