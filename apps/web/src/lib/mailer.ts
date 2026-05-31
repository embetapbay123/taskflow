import nodemailer from "nodemailer";

type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

function getTransporter() {
  const host = process.env.EMAIL_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.EMAIL_PORT ?? 587),
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER ?? "",
      pass: process.env.EMAIL_PASS ?? ""
    }
  });
}

export async function sendEmail({ to, subject, html }: EmailPayload) {
  const transporter = getTransporter();
  if (!transporter) return null;
  return transporter.sendMail({
    from: process.env.EMAIL_FROM ?? "TaskFlow KPI <noreply@taskflow.vn>",
    to,
    subject,
    html
  });
}

export function buildTaskAssignedEmail(data: { taskTitle: string; projectName: string; assigneeName: string; url: string }) {
  return {
    subject: `[TaskFlow] New task assigned: ${data.taskTitle}`,
    html: `<p>Hi <strong>${data.assigneeName}</strong>,</p><p>You have been assigned a new task: <strong>${data.taskTitle}</strong> in project <strong>${data.projectName}</strong>.</p><p><a href="${data.url}">View task →</a></p>`
  };
}

export function buildTaskOverdueEmail(data: { taskTitle: string; projectName: string; assigneeName: string; url: string }) {
  return {
    subject: `[TaskFlow] Task overdue: ${data.taskTitle}`,
    html: `<p>Hi <strong>${data.assigneeName}</strong>,</p><p>Task <strong>${data.taskTitle}</strong> in <strong>${data.projectName}</strong> is now overdue.</p><p><a href="${data.url}">View task →</a></p>`
  };
}

export function buildKpiCheckinReminderEmail(data: { kpiName: string; ownerName: string; url: string }) {
  return {
    subject: `[TaskFlow] KPI check-in reminder: ${data.kpiName}`,
    html: `<p>Hi <strong>${data.ownerName}</strong>,</p><p>This is a reminder to submit your weekly check-in for KPI <strong>${data.kpiName}</strong>.</p><p><a href="${data.url}">Check in →</a></p>`
  };
}

export function buildReviewStartedEmail(data: { cycleName: string; revieweeName: string; reviewerName: string; url: string }) {
  return {
    subject: `[TaskFlow] Review started: ${data.cycleName}`,
    html: `<p>Hi <strong>${data.reviewerName}</strong>,</p><p>You have been assigned to review <strong>${data.revieweeName}</strong> for cycle <strong>${data.cycleName}</strong>.</p><p><a href="${data.url}">Start review →</a></p>`
  };
}
