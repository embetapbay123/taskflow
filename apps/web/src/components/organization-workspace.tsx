"use client";

import { useState } from "react";
import {
  createDepartmentAction,
  updateOrganizationSettingsAction,
  updateUserProfileAction
} from "@/app/actions";
import { Card, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type OrganizationWorkspaceProps = {
  currentUser: User;
  organization: {
    id: string;
    name: string;
    timezone: string;
    locale: string;
  } | null;
  departments: {
    id: string;
    name: string;
    code: string | null;
    description: string | null;
    headUserId: string | null;
  }[];
  users: User[];
  projectCount: number;
  taskCount: number;
};

export function OrganizationWorkspace(props: OrganizationWorkspaceProps) {
  const [selectedUserId, setSelectedUserId] = useState(props.users[0]?.id ?? "");
  const selectedUser = props.users.find((user) => user.id === selectedUserId) ?? props.users[0];
  const canManageOrg = props.currentUser.permissions?.includes("org.manage");
  const canManageDepartments = props.currentUser.permissions?.includes("department.manage");
  const canManageUsers = props.currentUser.permissions?.includes("user.manage");

  return (
    <div className="page-grid">
      <Card>
        <div className="stat-grid">
          <div className="mini-card">
            <div className="section-kicker">Organization</div>
            <div className="metric-value">{props.organization?.name}</div>
            <div className="muted">{props.organization?.timezone}</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">Departments</div>
            <div className="metric-value">{props.departments.length}</div>
            <div className="muted">{props.projectCount} projects active</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">Users</div>
            <div className="metric-value">{props.users.length}</div>
            <div className="muted">{props.taskCount} tasks tracked</div>
          </div>
        </div>
      </Card>

      {canManageOrg && (
        <Card>
          <SectionTitle>Organization settings</SectionTitle>
          <form action={updateOrganizationSettingsAction} className="project-grid">
            <input className="input" name="name" defaultValue={props.organization?.name} placeholder="Organization name" />
            <input className="input" name="timezone" defaultValue={props.organization?.timezone} placeholder="Timezone" />
            <input className="input" name="locale" defaultValue={props.organization?.locale} placeholder="Locale" />
            <button className="button" type="submit">
              Lưu cấu hình
            </button>
          </form>
        </Card>
      )}

      <div className="split-grid">
        <Card>
          <SectionTitle>Departments</SectionTitle>
          <div className="project-grid">
            {props.departments.map((department) => (
              <div key={department.id} className="task-card">
                <strong>{department.name}</strong>
                <div className="muted">{department.code}</div>
                <div className="muted">{department.description}</div>
              </div>
            ))}
          </div>

          {canManageDepartments && (
            <>
              <div className="divider" />
              <SectionTitle>Tạo phòng ban</SectionTitle>
              <form action={createDepartmentAction} className="project-grid">
                <input className="input" name="name" placeholder="Tên phòng ban" />
                <input className="input" name="code" placeholder="Mã phòng ban" />
                <input className="input" name="description" placeholder="Mô tả" />
                <select className="select" name="headUserId" defaultValue="">
                  <option value="">Chọn trưởng bộ phận</option>
                  {props.users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
                <button className="button" type="submit">
                  Tạo phòng ban
                </button>
              </form>
            </>
          )}
        </Card>

        <Card>
          <SectionTitle>People Directory</SectionTitle>
          <div className="project-grid">
            {props.users.map((user) => (
              <div
                key={user.id}
                className="task-card"
                onClick={() => setSelectedUserId(user.id)}
                style={{
                  cursor: "pointer",
                  outline: selectedUser?.id === user.id ? "2px solid rgba(13,107,99,0.25)" : undefined
                }}
              >
                <strong>{user.name}</strong>
                <div className="muted">{user.role}</div>
                <div className="muted">{user.department}</div>
                <div className="task-meta">
                  <span>{user.permissions?.join(", ") || "No elevated permissions"}</span>
                </div>
              </div>
            ))}
          </div>

          {canManageUsers && selectedUser && (
            <>
              <div className="divider" />
              <SectionTitle>Cập nhật nhân sự</SectionTitle>
              <form action={updateUserProfileAction} className="project-grid">
                <input type="hidden" name="userId" value={selectedUser.id} />
                <input className="input" name="fullName" defaultValue={selectedUser.name} placeholder="Họ tên" />
                <input className="input" name="position" defaultValue={selectedUser.role.split(" · ")[0] ?? ""} placeholder="Chức vụ" />
                <input className="input" name="level" defaultValue={selectedUser.role.split(" · ")[1] ?? ""} placeholder="Level" />
                <select className="select" name="departmentId" defaultValue="">
                  <option value="">Giữ department hiện tại</option>
                  {props.departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
                <select className="select" name="managerId" defaultValue="">
                  <option value="">Không đổi manager</option>
                  {props.users
                    .filter((user) => user.id !== selectedUser.id)
                    .map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                </select>
                <button className="button" type="submit">
                  Cập nhật hồ sơ
                </button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

