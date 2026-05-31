import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: 16, padding: 24 }}>
      <div style={{ fontSize: 64 }}>404</div>
      <h1 style={{ margin: 0 }}>Trang không tìm thấy</h1>
      <p style={{ color: "var(--muted)", margin: 0 }}>
        Trang bạn đang tìm không tồn tại hoặc đã bị di chuyển.
      </p>
      <Link href="/" className="button">Về trang chủ</Link>
    </div>
  );
}
