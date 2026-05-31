"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signInWithPassword, signOutSession } from "@/lib/auth";
import {
  acknowledgeReviewEntry,
  createAutomationRule,
  createDepartment,
  createKpiAssignment,
  createKeyResult,
  createProjectDocument,
  createObjective,
  createProject,
  createReviewCycle,
  createTask,
  createTaskTemplate,
  runAutomationRuleManually,
  toggleAutomationRule,
  updateProjectDocument,
  updateOrganizationSettings,
  updateNotificationPreference,
  updateUserProfile
} from "@/lib/repository";
import type { CustomFieldValue, Priority } from "@/lib/types";

function parseListField(raw: string) {
  return raw
    .split(/\r?\n|,/u)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseCustomFieldsField(raw: string) {
  return parseListField(raw).map((entry) => {
    const [key, ...rest] = entry.split(":");
    return {
      key: key?.trim() ?? "",
      value: rest.join(":").trim()
    } satisfies CustomFieldValue;
  }).filter((item) => item.key);
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();

  if (!email || !password) {
    redirect("/login?error=missing");
  }

  const user = await signInWithPassword(email, password);

  if (!user) {
    redirect("/login?error=invalid");
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function logoutAction() {
  await signOutSession();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function createProjectAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const departmentName = String(formData.get("departmentName") ?? "").trim();
  const objective = String(formData.get("objective") ?? "").trim();
  const ownerId = String(formData.get("ownerId") ?? "").trim();

  if (!name || !departmentName || !objective || !ownerId) {
    return;
  }

  const projectId = await createProject({ name, departmentName, objective, ownerId });
  revalidatePath("/");
  revalidatePath("/projects");
  redirect(`/projects/${projectId}`);
}

export async function createTaskAction(formData: FormData) {
  const projectId = String(formData.get("projectId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const assigneeId = String(formData.get("assigneeId") ?? "").trim();
  const priority = String(formData.get("priority") ?? "Normal").trim() as Priority;
  const estimateHours = Number(formData.get("estimateHours") ?? 0);
  const parentTaskId = String(formData.get("parentTaskId") ?? "").trim();
  const templateId = String(formData.get("templateId") ?? "").trim();
  const tags = parseListField(String(formData.get("tags") ?? ""));
  const checklistItems = parseListField(String(formData.get("checklistItems") ?? ""));
  const customFields = parseCustomFieldsField(String(formData.get("customFields") ?? ""));
  const recurringPattern = String(formData.get("recurringPattern") ?? "").trim();

  if (!projectId || (!title && !templateId) || (!assigneeId && !templateId)) {
    return;
  }

  await createTask({
    projectId,
    title,
    description,
    assigneeId,
    priority,
    estimateHours: Number.isFinite(estimateHours) ? estimateHours : 0,
    parentTaskId,
    templateId,
    tags,
    checklistItems,
    customFields,
    recurringPattern
  });

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/my-tasks");
}

export async function createTaskTemplateAction(formData: FormData) {
  const projectId = String(formData.get("projectId") ?? "").trim();
  const createdById = String(formData.get("createdById") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const defaultAssigneeId = String(formData.get("defaultAssigneeId") ?? "").trim();
  const priority = String(formData.get("priority") ?? "Normal").trim() as Priority;
  const estimateHours = Number(formData.get("estimateHours") ?? 0);
  const tags = parseListField(String(formData.get("tags") ?? ""));
  const checklistItems = parseListField(String(formData.get("checklistItems") ?? ""));
  const customFields = parseCustomFieldsField(String(formData.get("customFields") ?? ""));
  const recurringPattern = String(formData.get("recurringPattern") ?? "").trim();

  if (!projectId || !createdById || !title) {
    return;
  }

  await createTaskTemplate({
    projectId,
    createdById,
    title,
    description,
    defaultAssigneeId,
    priority,
    estimateHours: Number.isFinite(estimateHours) ? estimateHours : 0,
    tags,
    checklistItems,
    customFields,
    recurringPattern
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function createProjectDocumentAction(formData: FormData) {
  const projectId = String(formData.get("projectId") ?? "").trim();
  const ownerId = String(formData.get("ownerId") ?? "").trim();
  const linkedTaskId = String(formData.get("linkedTaskId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const status = String(formData.get("status") ?? "DRAFT").trim() as "DRAFT" | "PUBLISHED" | "ARCHIVED";

  if (!projectId || !ownerId || !title || !content) {
    return;
  }

  await createProjectDocument({
    projectId,
    ownerId,
    linkedTaskId,
    title,
    summary,
    content,
    status
  });

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
}

export async function updateProjectDocumentAction(formData: FormData) {
  const documentId = String(formData.get("documentId") ?? "").trim();
  const projectId = String(formData.get("projectId") ?? "").trim();
  const editedById = String(formData.get("editedById") ?? "").trim();
  const linkedTaskId = String(formData.get("linkedTaskId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const status = String(formData.get("status") ?? "DRAFT").trim() as "DRAFT" | "PUBLISHED" | "ARCHIVED";

  if (!documentId || !projectId || !editedById || !title || !content) {
    return;
  }

  await updateProjectDocument({
    documentId,
    editedById,
    linkedTaskId,
    title,
    summary,
    content,
    status
  });

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
}

export async function createKpiAssignmentAction(formData: FormData) {
  const kpiId = String(formData.get("kpiId") ?? "").trim();
  const ownerId = String(formData.get("ownerId") ?? "").trim();
  const approverId = String(formData.get("approverId") ?? "").trim();
  const periodLabel = String(formData.get("periodLabel") ?? "").trim();
  const targetValue = Number(formData.get("targetValue") ?? 0);
  const weight = Number(formData.get("weight") ?? 0);

  if (!kpiId || !ownerId || !approverId || !periodLabel) {
    return;
  }

  await createKpiAssignment({
    kpiId,
    ownerId,
    approverId,
    periodLabel,
    targetValue: Number.isFinite(targetValue) ? targetValue : 0,
    weight: Number.isFinite(weight) ? weight : 0
  });

  revalidatePath("/kpi");
}

export async function createObjectiveAction(formData: FormData) {
  const periodId = String(formData.get("periodId") ?? "").trim();
  const ownerId = String(formData.get("ownerId") ?? "").trim();
  const approverId = String(formData.get("approverId") ?? "").trim();
  const departmentId = String(formData.get("departmentId") ?? "").trim();
  const parentId = String(formData.get("parentId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!periodId || !ownerId || !approverId || !title) {
    return;
  }

  await createObjective({
    periodId,
    ownerId,
    approverId,
    departmentId,
    parentId,
    title,
    description
  });

  revalidatePath("/okr");
}

export async function createKeyResultAction(formData: FormData) {
  const objectiveId = String(formData.get("objectiveId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const targetValue = Number(formData.get("targetValue") ?? 0);
  const unit = String(formData.get("unit") ?? "").trim();
  const linkedKpiId = String(formData.get("linkedKpiId") ?? "").trim();

  if (!objectiveId || !title) {
    return;
  }

  await createKeyResult({
    objectiveId,
    title,
    description,
    targetValue: Number.isFinite(targetValue) ? targetValue : 0,
    unit,
    linkedKpiId
  });

  revalidatePath("/okr");
}

export async function createReviewCycleAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "QUARTERLY").trim() as "QUARTERLY" | "SEMI_ANNUAL" | "ANNUAL";
  const startDate = String(formData.get("startDate") ?? "").trim();
  const endDate = String(formData.get("endDate") ?? "").trim();
  const reviewTypes = formData.getAll("reviewTypes").map((value) => String(value));

  if (!name || !startDate || !endDate || reviewTypes.length === 0) {
    return;
  }

  await createReviewCycle({
    name,
    type,
    startDate,
    endDate,
    reviewTypes
  });

  revalidatePath("/reviews");
}

export async function acknowledgeReviewAction(formData: FormData) {
  const entryId = String(formData.get("entryId") ?? "").trim();
  if (!entryId) {
    return;
  }

  await acknowledgeReviewEntry(entryId);
  revalidatePath("/reviews");
}

export async function updateOrganizationSettingsAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "").trim();
  const locale = String(formData.get("locale") ?? "").trim();

  if (!name || !timezone || !locale) {
    return;
  }

  await updateOrganizationSettings({ name, timezone, locale });
  revalidatePath("/organization");
}

export async function createDepartmentAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const headUserId = String(formData.get("headUserId") ?? "").trim();

  if (!name) {
    return;
  }

  await createDepartment({
    name,
    code,
    description,
    headUserId
  });
  revalidatePath("/organization");
}

export async function updateUserProfileAction(formData: FormData) {
  const userId = String(formData.get("userId") ?? "").trim();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const position = String(formData.get("position") ?? "").trim();
  const level = String(formData.get("level") ?? "").trim();
  const departmentId = String(formData.get("departmentId") ?? "").trim();
  const managerId = String(formData.get("managerId") ?? "").trim();

  if (!userId || !fullName) {
    return;
  }

  await updateUserProfile({
    userId,
    fullName,
    position,
    level,
    departmentId,
    managerId
  });
  revalidatePath("/organization");
}

export async function updateNotificationPreferenceAction(formData: FormData) {
  await updateNotificationPreference({
    inAppEnabled: formData.get("inAppEnabled") === "on",
    emailEnabled: formData.get("emailEnabled") === "on",
    pushEnabled: formData.get("pushEnabled") === "on",
    digestEnabled: formData.get("digestEnabled") === "on",
    taskAssigned: formData.get("taskAssigned") === "on",
    taskStatusChanged: formData.get("taskStatusChanged") === "on",
    kpiAlerts: formData.get("kpiAlerts") === "on",
    reviewReminders: formData.get("reviewReminders") === "on",
    weeklySummary: formData.get("weeklySummary") === "on",
    quietHoursStart: String(formData.get("quietHoursStart") ?? "").trim(),
    quietHoursEnd: String(formData.get("quietHoursEnd") ?? "").trim(),
    webhookUrl: String(formData.get("webhookUrl") ?? "").trim()
  });
  revalidatePath("/notifications");
}

export async function createAutomationRuleAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const triggerType = String(formData.get("triggerType") ?? "").trim() as
    | "TASK_CREATED"
    | "TASK_STATUS_CHANGED"
    | "TASK_COMPLETED"
    | "KPI_BELOW_THRESHOLD"
    | "REVIEW_CYCLE_STARTED"
    | "SCHEDULED";
  const actionType = String(formData.get("actionType") ?? "").trim() as
    | "SEND_NOTIFICATION"
    | "SEND_EMAIL"
    | "CHANGE_TASK_STATUS"
    | "ASSIGN_TASK"
    | "CREATE_TASK"
    | "CALL_WEBHOOK";
  const audience = String(formData.get("audience") ?? "").trim();
  const titleTemplate = String(formData.get("titleTemplate") ?? "").trim();
  const messageTemplate = String(formData.get("messageTemplate") ?? "").trim();
  const conditionField = String(formData.get("conditionField") ?? "").trim();
  const conditionValue = String(formData.get("conditionValue") ?? "").trim();
  const runAsUserId = String(formData.get("runAsUserId") ?? "").trim();
  const cronExpression = String(formData.get("cronExpression") ?? "").trim();

  if (!name || !triggerType || !actionType || !audience || !titleTemplate || !messageTemplate) {
    return;
  }

  await createAutomationRule({
    name,
    description,
    triggerType,
    actionType,
    audience,
    titleTemplate,
    messageTemplate,
    conditionField,
    conditionValue,
    runAsUserId,
    cronExpression
  });

  revalidatePath("/automations");
}

export async function toggleAutomationRuleAction(formData: FormData) {
  const ruleId = String(formData.get("ruleId") ?? "").trim();
  if (!ruleId) {
    return;
  }

  await toggleAutomationRule(ruleId);
  revalidatePath("/automations");
}

export async function runAutomationRuleAction(formData: FormData) {
  const ruleId = String(formData.get("ruleId") ?? "").trim();
  if (!ruleId) {
    return;
  }

  await runAutomationRuleManually(ruleId);
  revalidatePath("/automations");
  revalidatePath("/notifications");
}
