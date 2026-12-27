export type Role = 'ROLE_PATIENT' | 'ROLE_DOCTOR' | 'ROLE_SUPER_ADMIN';

export type AppointmentStatus = 'BOOKED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type LeaveType = 'ANNUAL' | 'SICK' | 'EMERGENCY' | 'CONFERENCE' | 'PERSONAL';
export type PrescriptionStatus = 'DRAFT' | 'ISSUED' | 'AMENDED';

export interface AuthUser {
  token: string;
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  profileImage?: string;
  profileId?: number;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description: string;
  iconName: string;
  treatmentsSummary: string;
  active: boolean;
  doctorCount: number;
}

export interface WorkingHours {
  id?: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  breakStart?: string | null;
  breakEnd?: string | null;
  slotDurationMinutes: number;
  active: boolean;
}

export interface DoctorSummary {
  id: number;
  userId: number;
  doctorCode: string;
  fullName: string;
  email: string;
  phone: string;
  profileImage?: string;
  departmentId: number;
  departmentName: string;
  qualification: string;
  specialization: string;
  experienceYears: number;
  consultationFee: number;
  bio: string;
  slotDurationMinutes: number;
  maxDailyPatients: number;
  rating: number;
  totalReviews: number;
  active: boolean;
  workingHours: WorkingHours[];
}

export interface PatientSummary {
  id: number;
  userId: number;
  patientCode: string;
  fullName: string;
  email: string;
  phone: string;
  profileImage?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  allergies?: string;
  medicalHistorySummary?: string;
  active: boolean;
  appointmentCount: number;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
  reason: string;
}

export interface Appointment {
  id: number;
  appointmentCode: string;
  patientId: number;
  patientName: string;
  patientCode: string;
  patientPhone?: string;
  patientBloodGroup?: string;
  doctorId: number;
  doctorName: string;
  doctorSpecialization: string;
  doctorImage?: string;
  departmentId: number;
  departmentName: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  reason: string;
  consultationFee: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  hasMedicalRecord: boolean;
  hasPrescription: boolean;
}

export interface MedicineItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
  instructions?: string;
}

export interface Prescription {
  id: number;
  prescriptionCode: string;
  appointmentId: number;
  appointmentCode: string;
  visitDate: string;
  patientId: number;
  patientName: string;
  patientCode: string;
  doctorId: number;
  doctorName: string;
  doctorQualification: string;
  departmentName: string;
  diagnosis: string;
  followUpDate?: string;
  additionalAdvice?: string;
  status: PrescriptionStatus;
  amendmentReason?: string;
  issuedAt?: string;
  medicines: MedicineItem[];
}

export interface MedicalRecord {
  id: number;
  appointmentId: number;
  appointmentCode: string;
  visitDate: string;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  departmentName: string;
  diagnosis: string;
  symptoms?: string;
  clinicalNotes?: string;
  treatmentRecommendations?: string;
  vitalsSummary?: string;
  createdAt: string;
}

export interface PaymentItem {
  id: number;
  transactionId: string;
  appointmentId: number;
  appointmentCode: string;
  doctorName: string;
  departmentName: string;
  appointmentDate: string;
  amount: number;
  paymentMethod: string;
  status: PaymentStatus;
  simulatedGatewayRef?: string;
  paidAt?: string;
  invoiceNumber?: string;
}

export interface LeaveRequest {
  id: number;
  doctorId: number;
  doctorName: string;
  departmentName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  durationDays: number;
  reason: string;
  supportingDocUrl?: string;
  status: LeaveStatus;
  adminNotes?: string;
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
  conflictingAppointmentsCount: number;
}

export interface LeavePolicy {
  id?: number;
  maxConsecutiveDays: number;
  maxDaysPerMonth: number;
  maxDaysPerYear: number;
  minNoticeDays: number;
  minDepartmentDoctors: number;
  restrictedDatesJson?: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  referenceType?: string;
  referenceId?: number;
  isRead: boolean;
  createdAt: string;
}
