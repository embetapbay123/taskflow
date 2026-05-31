"use client";

import { useMemo, useState } from "react";
import { createDepartmentAction, updateUserProfileAction } from "@/app/actions";
import { Card, SectionTitle } from "@/components/ui";
import { OrgChart } from "@/components/org-chart";
import type { User } from "@/lib/types";

type Props = {
  currentUser: User;
  organization: { id: string; name: string; timezone: string; locale: string } | null;
  departments: { id: string; name: string; code: string | null; description: string | null; headUserId: string | null }[];
  users: User[];
  projectCount: number;
  taskCount: number;
};

export function OrganizationWorkspace(props: Props) {
  const [selectedUserId, setSelectedUserId] = useState(props.users[0]?.id ?? "");
  const selectedUser = props.users.find((u) => u.id === selectedUserId) ?? props.users[0];
  const canManageOrg = props.currentUser.permissions?.includes("org.manage");
  const canManageUsers = props.currentUser.permissions?.includes("user.manage");
  const [activeTab, setActiveTab] = useState("directory");

  const orgTree = useMemo(() => {
    const deptMap = new Map<string, typeof props.users>();
    props.users.forEach((u) => {
      const dept = u.department;
      if (!deptMap.has(dept)) deptMap.set(dept, []);
      deptMap.get(dept)!.push(u);
    });
    return [{
      id: "org-root", name: props.organization?.name ?? "Organization", role: "Org",
      children: [...deptMap.entries()].map(([dept, members]) => ({
        id: dept, name: dept, role: "Department",
        children: members.map((m) => ({
          id: m.id, name: m.name, role: m.role
        }))
      }))
    }];
  }, [props.users, props.organization]);

  return (
    <div className="page-grid">
      <Card>
        <div className="stat-grid">
          <div className="mini-card"><div className="section-kicker">Organization</div><div className="metric-value">{props.organization?.name}</div></div>
          <div className="mini-card"><div className="section-kicker">Departments</div><div className="metric-value">{props.departments.length}</div></div>
          <div className="mini-card"><div className="section-kicker">Users</div><div className="metric-value">{props.users.length}</div></div>
        </div>
      </Card>

      <div className="toolbar" style={{ gap: 4 }}>
        {["directory", "orgchart", "departments"].map((tab) => (
          <button key={tab} type="button" className={`ghost-button ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === "orgchart" && (
        <Card>
          <SectionTitle>Organization chart</SectionTitle>
          <OrgChart data={orgTree} />
        </Card>
      )}

      {activeTab === "departments" && (
        <Card>
          <SectionTitle>Departments</SectionTitle>
          <div className="project-grid">
            {props.departments.map((d) => (
              <div key={d.id} className="task-card"><strong>{d.name}</strong><div className="muted">{d.code}</div><div className="muted">{d.description}</div></div>
            ))}
          </div>
          {canManageOrg && (
            <form action={createDepartmentAction} className="project-grid" style={{ marginTop: 16 }}>
              <input className="input" name="name" placeholder="Department name" />
              <input className="input" name="code" placeholder="Code" />
              <input className="input" name="description" placeholder="Description" />
              <button className="button" type="submit">Create</button>
            </form>
          )}
        </Card>
      )}

      {activeTab === "directory" && (
        <div className="split-grid">
          <Card>
            <SectionTitle>People directory</SectionTitle>
            <div className="project-grid">
              {props.users.map((u) => (
                <div key={u.id} className="task-card" onClick={() => setSelectedUserId(u.id)}
                  style={{ cursor: "pointer", outline: selectedUser?.id === u.id ? "2px solid rgba(13,107,99,0.25)" : undefined }}>
                  <strong>{u.name}</strong>
                  <div className="muted">{u.role}</div>
                  <div className="muted">{u.department}</div>
                </div>
              ))}
            </div>
          </Card>

          {canManageUsers && selectedUser && (
            <Card>
              <SectionTitle>Edit user</SectionTitle>
              <form action={updateUserProfileAction} className="stack-sm">
                <input type="hidden" name="userId" value={selectedUser.id} />
                <input className="input" name="fullName" defaultValue={selectedUser.name} placeholder="Name" />
                <input className="input" name="position" defaultValue={selectedUser.role.split(" · ")[0] ?? ""} placeholder="Position" />
                <select className="select" name="departmentId" defaultValue="">
                  <option value="">Keep current</option>
                  {props.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <button className="button" type="submit">Update</button>
              </form>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
