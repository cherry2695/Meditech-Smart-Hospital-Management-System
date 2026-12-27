import jsPDF from 'jspdf';
import { Appointment, PaymentItem, Prescription } from '@/types';

export function downloadPrescriptionPdf(rx: Prescription) {
  const doc = new jsPDF();
  doc.setFillColor(12, 147, 231);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('MEDITECH SMART HOSPITAL', 14, 15);
  doc.setFontSize(10);
  doc.text('Digital Medical Prescription  |  Code: ' + rx.prescriptionCode, 14, 24);

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text(`Patient: ${rx.patientName} (${rx.patientCode})`, 14, 44);
  doc.text(`Doctor: ${rx.doctorName} — ${rx.doctorQualification}`, 14, 51);
  doc.text(`Department: ${rx.departmentName}   |   Visit Date: ${rx.visitDate}`, 14, 58);
  doc.text(`Diagnosis: ${rx.diagnosis}`, 14, 66);

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 72, 196, 72);

  doc.setFontSize(12);
  doc.text('Prescribed Medications', 14, 81);

  let y = 90;
  rx.medicines.forEach((m, idx) => {
    doc.setFontSize(10);
    doc.text(`${idx + 1}. ${m.medicineName} (${m.dosage}) — ${m.route || 'Oral'}`, 14, y);
    doc.setTextColor(71, 85, 105);
    doc.text(`   Frequency: ${m.frequency}  |  Duration: ${m.duration}`, 14, y + 6);
    if (m.instructions) {
      doc.text(`   Instructions: ${m.instructions}`, 14, y + 12);
      y += 20;
    } else {
      y += 14;
    }
    doc.setTextColor(30, 41, 59);
  });

  if (rx.additionalAdvice) {
    y += 4;
    doc.setFontSize(10);
    doc.text(`Advice: ${rx.additionalAdvice}`, 14, y, { maxWidth: 180 });
    y += 14;
  }
  if (rx.followUpDate) {
    doc.text(`Recommended Follow-up Date: ${rx.followUpDate}`, 14, y);
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Generated electronically by Meditech Smart Hospital Management System.', 14, 282);
  doc.save(`${rx.prescriptionCode}.pdf`);
}

export function downloadInvoicePdf(payment: PaymentItem) {
  const doc = new jsPDF();
  doc.setFillColor(19, 142, 136);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('MEDITECH SMART HOSPITAL', 14, 15);
  doc.setFontSize(10);
  doc.text(`Payment Receipt & Invoice  |  ${payment.invoiceNumber || payment.transactionId}`, 14, 24);

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text(`Transaction ID: ${payment.transactionId}`, 14, 45);
  doc.text(`Appointment Code: ${payment.appointmentCode}`, 14, 53);
  doc.text(`Doctor: ${payment.doctorName} (${payment.departmentName})`, 14, 61);
  doc.text(`Appointment Date: ${payment.appointmentDate}`, 14, 69);
  doc.text(`Payment Method: ${payment.paymentMethod}`, 14, 77);
  doc.text(`Status: ${payment.status}`, 14, 85);
  doc.setFontSize(13);
  doc.text(`Total Paid: $${Number(payment.amount).toFixed(2)}`, 14, 98);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Note: Prototype simulated payment receipt — not a real financial transaction.', 14, 114);
  doc.save(`${payment.invoiceNumber || payment.transactionId}.pdf`);
}

export function downloadAppointmentPdf(apt: Appointment) {
  const doc = new jsPDF();
  doc.setFillColor(12, 147, 231);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text('MEDITECH SMART HOSPITAL — APPOINTMENT PASS', 14, 18);

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text(`Appointment Code: ${apt.appointmentCode}`, 14, 44);
  doc.text(`Patient: ${apt.patientName} (${apt.patientCode})`, 14, 52);
  doc.text(`Doctor: ${apt.doctorName} — ${apt.doctorSpecialization}`, 14, 60);
  doc.text(`Department: ${apt.departmentName}`, 14, 68);
  doc.text(`Date & Time: ${apt.appointmentDate}  |  ${apt.startTime} - ${apt.endTime}`, 14, 76);
  doc.text(`Status: ${apt.status}   |   Payment: ${apt.paymentStatus} ($${Number(apt.consultationFee).toFixed(2)})`, 14, 84);
  doc.text(`Reason: ${apt.reason}`, 14, 94, { maxWidth: 180 });
  doc.save(`${apt.appointmentCode}.pdf`);
}
