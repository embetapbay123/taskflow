"use client";

import { useState } from "react";
import { updateNotificationPreferenceAction } from "@/app/actions";
import { Card, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type NotificationsWorkspaceProps = {
  currentUser: User;
  unreadCount: number;
  notifications: {
    id: string;
    type: string;
    channel: string;
    status: string;
    title: string;
    message: string;
    entityType: string;
    entityId: string;
    actionUrl: string;
    createdAt: string;
    readAt: string | null;
  }[];
  preference: {
    inAppEnabled: boolean;
    emailEnabled: boolean;
    pushEnabled: boolean;
    digestEnabled: boolean;
    taskAssigned: boolean;
    taskStatusChanged: boolean;
    kpiAlerts: boolean;
    reviewReminders: boolean;
    weeklySummary: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
    webhookUrl: string;
  };
};

export function NotificationsWorkspace(props: NotificationsWorkspaceProps) {
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [digestFeedback, setDigestFeedback] = useState("");

  async function markAsRead(notificationId: string) {
    setPendingIds((current) => [...current, notificationId]);
    await fetch(`/api/notifications/${notificationId}/read`, {
      method: "POST"
    });
    window.location.reload();
  }

  async function runDigestPreview() {
    setDigestFeedback("Đang tạo digest preview...");
    const response = await fetch("/api/notifications/digest-preview", {
      method: "POST"
    });
    if (!response.ok) {
      setDigestFeedback("Tạo digest preview thất bại.");
      return;
    }
    const data = (await response.json()) as { message: string };
    setDigestFeedback(data.message);
  }

  return (
    <div className="page-grid">
      <Card>
        <SectionTitle>Notification center</SectionTitle>
        <div className="stat-grid">
          <div className="mini-card">
            <div className="section-kicker">Unread</div>
            <div className="metric-value">{props.unreadCount}</div>
            <div className="muted">Can follow up ngay trong ca lam viec hien tai.</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">Channels</div>
            <div className="metric-value">
              {[props.preference.inAppEnabled, props.preference.emailEnabled, props.preference.pushEnabled].filter(Boolean).length}
            </div>
            <div className="muted">In-app, email, push dang bat theo preference.</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">Digest</div>
            <div className="metric-value">{props.preference.digestEnabled ? "ON" : "OFF"}</div>
            <div className="muted">Daily summary cho task, KPI, review va workflow reminders.</div>
          </div>
        </div>
      </Card>

      <div className="split-grid">
        <Card>
          <SectionTitle>Recent notifications</SectionTitle>
          {props.notifications.map((item) => (
            <div key={item.id} className="task-card">
              <div className="row">
                <strong>{item.title}</strong>
                <span className="tag">
                  {item.channel} · {item.status}
                </span>
              </div>
              <p className="muted" style={{ marginBottom: 10 }}>{item.message}</p>
              <div className="task-meta">
                <span>{item.type}</span>
                <span>{new Date(item.createdAt).toLocaleString("vi-VN")}</span>
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <span className="muted">
                  {item.entityType ? `${item.entityType} · ${item.entityId.slice(0, 8)}` : "System event"}
                </span>
                {item.status === "UNREAD" ? (
                  <button
                    type="button"
                    className="ghost-button"
                    disabled={pendingIds.includes(item.id)}
                    onClick={() => void markAsRead(item.id)}
                  >
                    Đánh dấu đã đọc
                  </button>
                ) : (
                  <span className="tag">Đã đọc</span>
                )}
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>Preferences</SectionTitle>
          <div className="row" style={{ marginBottom: 12 }}>
            <button type="button" className="button" onClick={() => void runDigestPreview()}>
              Chạy digest preview
            </button>
            {digestFeedback ? <span className="muted">{digestFeedback}</span> : null}
          </div>
          <form action={updateNotificationPreferenceAction} className="stack-sm">
            <label className="row">
              <span>In-app notifications</span>
              <input type="checkbox" name="inAppEnabled" defaultChecked={props.preference.inAppEnabled} />
            </label>
            <label className="row">
              <span>Email notifications</span>
              <input type="checkbox" name="emailEnabled" defaultChecked={props.preference.emailEnabled} />
            </label>
            <label className="row">
              <span>Push notifications</span>
              <input type="checkbox" name="pushEnabled" defaultChecked={props.preference.pushEnabled} />
            </label>
            <label className="row">
              <span>Daily digest</span>
              <input type="checkbox" name="digestEnabled" defaultChecked={props.preference.digestEnabled} />
            </label>
            <label className="row">
              <span>Task assigned</span>
              <input type="checkbox" name="taskAssigned" defaultChecked={props.preference.taskAssigned} />
            </label>
            <label className="row">
              <span>Task status changed</span>
              <input type="checkbox" name="taskStatusChanged" defaultChecked={props.preference.taskStatusChanged} />
            </label>
            <label className="row">
              <span>KPI alerts</span>
              <input type="checkbox" name="kpiAlerts" defaultChecked={props.preference.kpiAlerts} />
            </label>
            <label className="row">
              <span>Review reminders</span>
              <input type="checkbox" name="reviewReminders" defaultChecked={props.preference.reviewReminders} />
            </label>
            <label className="row">
              <span>Weekly summary</span>
              <input type="checkbox" name="weeklySummary" defaultChecked={props.preference.weeklySummary} />
            </label>
            <input
              className="input"
              type="time"
              name="quietHoursStart"
              defaultValue={props.preference.quietHoursStart}
            />
            <input
              className="input"
              type="time"
              name="quietHoursEnd"
              defaultValue={props.preference.quietHoursEnd}
            />
            <input
              className="input"
              type="url"
              name="webhookUrl"
              placeholder="Webhook URL"
              defaultValue={props.preference.webhookUrl}
            />
            <button type="submit" className="button">
              Lưu preference
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
