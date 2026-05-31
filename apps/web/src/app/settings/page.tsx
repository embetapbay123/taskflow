import { Topbar } from "@/components/topbar";
import { Card, SectionTitle } from "@/components/ui";
import { getCurrentUserSafe } from "@/lib/repository";
import { updateOrganizationSettingsAction, updateUserProfileAction } from "@/app/actions";

export default async function SettingsPage() {
  const currentUser = await getCurrentUserSafe();

  return (
    <>
      <Topbar title="Settings" subtitle="Workspace and profile configuration" />
      <div className="page-grid">
        <Card>
          <SectionTitle>Profile</SectionTitle>
          <form action={updateUserProfileAction} className="stack-sm">
            <input type="hidden" name="userId" value={currentUser?.id ?? ""} />
            <label className="stack-sm">
              <span className="muted">Full name</span>
              <input className="input" name="fullName" defaultValue={currentUser?.name} />
            </label>
            <label className="stack-sm">
              <span className="muted">Position</span>
              <input className="input" name="position" defaultValue={currentUser?.role.split(" · ")[0] ?? ""} />
            </label>
            <button type="submit" className="button">Save profile</button>
          </form>
        </Card>

        {currentUser?.permissions?.includes("org.manage") && (
          <Card>
            <SectionTitle>Organization</SectionTitle>
            <form action={updateOrganizationSettingsAction} className="stack-sm">
              <label className="stack-sm">
                <span className="muted">Organization name</span>
                <input className="input" name="name" placeholder="Organization name" />
              </label>
              <label className="stack-sm">
                <span className="muted">Timezone</span>
                <input className="input" name="timezone" defaultValue="Asia/Ho_Chi_Minh" />
              </label>
              <label className="stack-sm">
                <span className="muted">Locale</span>
                <select className="select" name="locale" defaultValue="vi">
                  <option value="vi">Vietnamese</option>
                  <option value="en">English</option>
                </select>
              </label>
              <button type="submit" className="button">Save organization</button>
            </form>
          </Card>
        )}

        <Card>
          <SectionTitle>Notification preferences</SectionTitle>
          <p className="muted">Configure notifications in the Notifications tab.</p>
        </Card>

        <Card>
          <SectionTitle>Integrations</SectionTitle>
          <p className="muted">Slack, Zalo, and webhook integrations coming soon.</p>
        </Card>

        <Card>
          <SectionTitle>Billing</SectionTitle>
          <p className="muted">Billing information placeholder for enterprise deployment.</p>
        </Card>
      </div>
    </>
  );
}
