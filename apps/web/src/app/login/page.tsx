import { loginAction } from "@/app/actions";
import { Topbar } from "@/components/topbar";
import { Card } from "@/components/ui";
import { getLoginUsers } from "@/lib/repository";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const users = await getLoginUsers();
  const params = await searchParams;
  const hasError = params.error === "invalid" || params.error === "missing";

  return (
    <>
      <Topbar
        title="Đăng nhập"
        subtitle="Demo auth foundation theo plan: email + password, session cookie và current-user context theo vai trò."
      />
      <div className="page-grid">
        <Card>
          <form action={loginAction} className="stack-sm" style={{ maxWidth: 480 }}>
            <select className="select" name="email" defaultValue={users[0]?.email}>
              {users.map((user) => (
                <option key={user.id} value={user.email}>
                  {user.name} · {user.email}
                </option>
              ))}
            </select>
            <input className="input" type="password" name="password" defaultValue="Taskflow123!" />
            <button className="button" type="submit">
              Đăng nhập
            </button>
          </form>
          {hasError && (
            <p className="muted" style={{ color: "var(--danger)" }}>
              Email hoặc mật khẩu không hợp lệ.
            </p>
          )}
          <div className="divider" />
          <div className="stack-sm">
            <strong>Demo accounts</strong>
            {users.map((user) => (
              <div key={user.id} className="mini-card">
                <strong>{user.name}</strong>
                <div className="muted">
                  {user.role} · {user.department}
                </div>
                <div className="muted">{user.email}</div>
              </div>
            ))}
            <p className="muted" style={{ marginBottom: 0 }}>
              Mật khẩu demo cho tất cả tài khoản: <code>Taskflow123!</code>
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}

