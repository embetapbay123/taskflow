"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signInWithPassword, signOutSession } from "@/lib/auth";
import {
  acknowledgeReviewEntry,
  createDepartment,
  createKpiAssignment,
  createKeyResult,
  createObjective,
  createProject,
  createReviewCycle,
  createTask,
  updateOrganizationSettings,
  updateUserProfile
} from "@/lib/repository";
import type { Priority } from "@/lib/types";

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

  if (!projectId || !title || !assigneeId) {
    return;
  }

  await createTask({
    projectId,
    title,
    description,
    assigneeId,
    priority,
    estimateHours: Number.isFinite(estimateHours) ? estimateHours : 0
  });

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/my-tasks");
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
