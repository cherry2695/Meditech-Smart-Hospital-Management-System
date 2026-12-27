import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, ArrowRight, CalendarCheck, CheckCircle2, Clock, FileText,
  HeartPulse, Mail, MapPin, Phone, ShieldCheck, Sparkles, Star, Stethoscope, Users
} from 'lucide-react';
import api from '@/lib/api';
import { Department, DoctorSummary } from '@/types';
import { MedicalHero3D } from '@/components/three/MedicalHero3D';
import { useAuth } from '@/context/AuthContext';

export const LandingPage: React.FC = () => {
  const { user, getPortalHome } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data || [])).catch(() => {});
    api.get('/public/doctors?size=6').then((r) => setDoctors(r.data?.content || [])).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eaf5fb] via-[#f6fbfe] to-white text-slate-800 overflow-x-hidden">
      {/* 1. Navigation Bar */}
      <header className="sticky top-4 z-50 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="glass-nav rounded-full px-5 py-3 shadow-glass flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-medical-500 to-tealcare-500 flex items-center justify-center text-white shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900">Meditech</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#overview" className="hover:text-medical-600 transition-colors">Overview</a>
            <a href="#departments" className="hover:text-medical-600 transition-colors">Departments</a>
            <a href="#doctors" className="hover:text-medical-600 transition-colors">Doctors</a>
            <a href="#services" className="hover:text-medical-600 transition-colors">Services</a>
            <a href="#contact" className="hover:text-medical-600 transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link
                to={getPortalHome()}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-medical-600 to-tealcare-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all"
              >
                Open Portal
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full text-sm font-semibold text-slate-700 hover:text-medical-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 rounded-full bg-gradient-to-r from-tealcare-600 to-medical-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="pt-12 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-medical-200 text-medical-700 text-xs font-semibold shadow-sm mb-6">
              <Sparkles className="w-3.5 h-3.5 text-tealcare-500" />
              Enterprise Smart Hospital Platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.12]">
              Your Health, <span className="text-transparent bg-clip-text bg-gradient-to-r from-medical-600 to-tealcare-600">Connected.</span>
              <br />
              Your Care, <span className="text-tealcare-600">Simplified.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Experience smarter healthcare with seamless appointments, trusted doctors, digital prescriptions, and personalized patient care — all unified in one intelligent hospital ecosystem.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                to={user ? getPortalHome() : '/register'}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-tealcare-600 to-medical-600 text-white font-semibold shadow-lg shadow-medical-500/25 hover:scale-[1.02] transition-all"
              >
                Book an Appointment
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#doctors"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-slate-700 font-semibold border border-slate-200 shadow-sm hover:border-medical-300 hover:text-medical-700 transition-all"
              >
                Explore Our Doctors
              </a>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 pt-6 border-t border-slate-200/70">
              <div>
                <p className="text-2xl font-bold text-slate-900">10+</p>
                <p className="text-xs text-slate-500">Medical Departments</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">24/7</p>
                <p className="text-xs text-slate-500">Digital Care Access</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">99.9%</p>
                <p className="text-xs text-slate-500">Conflict-Free Booking</p>
              </div>
            </div>
          </motion.div>

          {/* 3D Medical Hero Visual + Floating Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 relative"
          >
            <div className="bg-white/75 backdrop-blur-xl rounded-3xl p-4 border border-white shadow-glass">
              <MedicalHero3D />
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-medical-700">
                    <CalendarCheck className="w-4 h-4" /> Real-Time Slots
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Zero double-booking with instant confirmation</p>
                </div>
                <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-tealcare-700">
                    <FileText className="w-4 h-4" /> Digital Rx PDF
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Download prescriptions & invoices anytime</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Hospital Overview */}
      <section id="overview" className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-8 sm:p-12 grid md:grid-cols-3 gap-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-tealcare-600">Hospital Overview</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
              One Unified Clinical & Administrative Platform
            </h2>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed">
            Meditech SHMS eliminates scheduling conflicts, manual doctor availability tracking, delayed leave approvals, and fragmented patient records. Patients, physicians, and hospital administrators collaborate seamlessly on a single secure source of truth.
          </p>
          <div className="space-y-3">
            {[
              'Role-based Patient, Doctor & Admin Portals',
              'Atomic concurrency-safe appointment booking',
              'Automated leave conflict detection & rescheduling',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <CheckCircle2 className="w-5 h-5 text-tealcare-500 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Our Departments */}
      <section id="departments" className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-medical-600">Centers of Excellence</span>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">Our Medical Departments</h2>
          <p className="text-slate-600 mt-2 text-sm">Specialized clinical departments staffed by board-certified physicians.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {departments.map((dept, i) => (
            <motion.div
              key={dept.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-medical-50 to-tealcare-50 text-medical-600 flex items-center justify-center mb-4">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{dept.name}</h3>
              <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{dept.description}</p>
              <p className="text-xs font-semibold text-tealcare-600 mt-3">{dept.doctorCount} Specialist(s)</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Meet Our Doctors */}
      <section id="doctors" className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-medical-600">Trusted Specialists</span>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">Meet Our Doctors</h2>
          </div>
          <Link to="/login" className="text-sm font-semibold text-medical-600 hover:text-medical-700 inline-flex items-center gap-1">
            View Full Directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl p-6 border border-slate-100 shadow-card hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-medical-500 to-tealcare-500 text-white font-bold text-xl flex items-center justify-center shadow-sm">
                      {doc.fullName.replace('Dr. ', '').charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{doc.fullName}</h3>
                      <p className="text-xs font-medium text-medical-600">{doc.specialization}</p>
                      <p className="text-[11px] text-slate-500">{doc.departmentName}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {doc.rating}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-4 line-clamp-2">{doc.bio}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Consultation</span>
                  <span className="font-bold text-slate-900">${doc.consultationFee}</span>
                </div>
                <Link
                  to={user ? '/patient/book' : '/login'}
                  className="px-4 py-2 rounded-xl bg-medical-50 text-medical-700 hover:bg-medical-600 hover:text-white text-xs font-semibold transition-colors"
                >
                  Book Slot
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Our Treatments & Services + 7. How Booking Works */}
      <section id="services" className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-medical-600 to-tealcare-700 rounded-3xl p-8 text-white shadow-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-medical-100">Services & Treatments</span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-2">Comprehensive Digital Healthcare</h2>
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              {[
                { title: 'Specialist Consultations', desc: 'In-person & structured clinical evaluations across 10 departments.' },
                { title: 'Digital Prescriptions', desc: 'Structured multi-medicine Rx with instant PDF download.' },
                { title: 'Electronic Health Records', desc: 'Secure longitudinal history, allergies, vitals & notes.' },
                { title: 'Transparent Billing', desc: 'Instant consultation fee receipts and downloadable invoices.' },
              ].map((s) => (
                <div key={s.title} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/15">
                  <h3 className="font-semibold text-sm">{s.title}</h3>
                  <p className="text-xs text-medical-100 mt-1">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-card">
            <span className="text-xs font-bold uppercase tracking-wider text-tealcare-600">Simple Workflow</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">How Appointment Booking Works</h2>
            <div className="mt-6 space-y-4">
              {[
                { step: '01', title: 'Select Department & Doctor', desc: 'Browse specialists by department, fee, or availability.' },
                { step: '02', title: 'Pick Real-Time Available Slot', desc: 'Live calendar automatically excludes breaks, leaves, and booked slots.' },
                { step: '03', title: 'Confirm & Complete Payment', desc: 'Receive instant confirmation and an appointment pass.' },
                { step: '04', title: 'Consult & Download Digital Rx', desc: 'Access your medical notes and prescription PDF immediately after.' },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-medical-50 text-medical-700 font-bold text-xs flex items-center justify-center shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Why Choose Us + 9. Patient Experience */}
      <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { icon: <ShieldCheck className="w-6 h-6" />, title: 'Strict Role & Data Security', desc: 'BCrypt hashing, JWT authentication, and doctor-patient clinical access controls.' },
            { icon: <Clock className="w-6 h-6" />, title: 'Zero Scheduling Conflicts', desc: 'Database-level slot locking and leave-aware availability prevent double bookings.' },
            { icon: <Users className="w-6 h-6" />, title: 'Patient-First Experience', desc: 'Track visits, download invoices & prescriptions, and get real-time notifications.' },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-card">
              <div className="w-12 h-12 rounded-2xl bg-tealcare-50 text-tealcare-600 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-bold text-slate-900">{f.title}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Contact Section & 11. Footer */}
      <footer id="contact" className="mt-16 bg-slate-900 text-slate-300 py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-white font-display font-bold text-xl">
              <Activity className="w-6 h-6 text-tealcare-400" />
              Meditech Smart Hospital
            </div>
            <p className="text-xs text-slate-400 mt-3 max-w-md leading-relaxed">
              Enterprise-grade Smart Hospital Management System digitally connecting patients, physicians, and hospital administrators.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/login" className="hover:text-white">Portal Sign In</Link></li>
              <li><Link to="/register" className="hover:text-white">Patient Registration</Link></li>
              <li><a href="#departments" className="hover:text-white">Departments</a></li>
              <li><a href="#doctors" className="hover:text-white">Doctors Directory</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Contact Us</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-tealcare-400" /> 450 Medical Center Blvd, Metro City</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-tealcare-400" /> +1 (800) 555-CARE</li>
              <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-tealcare-400" /> care@meditech.hospital</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 Meditech Smart Hospital Management System. Demonstration Prototype.</p>
          <p className="mt-2 sm:mt-0">Built with Spring Boot, React & MySQL</p>
        </div>
      </footer>
    </div>
  );
};
