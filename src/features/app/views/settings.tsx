"use client";
import { PrivacyControls } from "@/features/auth/privacy-controls";
import { AuditHistory } from "@/features/auth/audit-history";
import { NotificationSettings } from "@/features/auth/notification-settings";
import Link from "next/link";
import { useState } from "react";
import { Download, ShieldCheck, Trash2 } from "lucide-react";
import { useJourney } from "../journey-provider";
import { exportFamilyData } from "@/app/actions/journey";
import { todayVN } from "@/lib/dates";
import { Dialog } from "@/components/ui/dialog";
import { PageHeading } from "./shared";
export function SettingsView() {
  const { data, reset, mode, notify } = useJourney();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="CHĂM CHÚT GÓC NHỎ"
        title="Cài đặt của gia đình"
        description="Để hành trình luôn vừa vặn với gia đình mình."
      />
      <div className="settings-layout">
        {mode === "server" && <section className="settings-card"><h2>Thành viên gia đình</h2><p>Mời bố mẹ cùng ghi lại hành trình của con, quản lý quyền hoặc chuyển không gian gia đình.</p><Link className="button button-secondary" href="/family">Quản lý thành viên</Link></section>}
        {mode === "server" && <><NotificationSettings /><AuditHistory /><PrivacyControls family /></>}
        <section className="settings-card">
          <ShieldCheck className="settings-feature-icon" size={30} />
          <h2>Dữ liệu & quyền riêng tư</h2>
          {mode === "server" ? <><p>Dữ liệu hành trình được lưu trong tài khoản gia đình trên máy chủ. Trình duyệt không lưu dữ liệu tài khoản vào localStorage.</p><p>Ảnh và xác minh/khôi phục email khả dụng khi được bật trên máy chủ. Bạn có thể quản lý lựa chọn nhận nhắc lịch trong mục Nhắc lịch.</p></> : <><p>
            Mory hiện là bản trải nghiệm, chưa có tài khoản hay đồng bộ máy chủ.
            Dữ liệu và ảnh được lưu trong localStorage của trình duyệt này; có
            thể mất khi xóa bộ nhớ, đổi thiết bị hoặc dùng chế độ riêng tư.
          </p></>}
          {mode !== "server" && <p>
            Chế độ demo không phải nơi lưu trữ an toàn cho dữ liệu trẻ em. Vui
            lòng dùng dữ liệu giả lập.
          </p>}
          <div className="settings-actions">
            {mode === "server" && <Link className="button button-secondary" href="/account">Quản lý tài khoản</Link>}
            <button
              className="button button-secondary"
              onClick={async () => {
                let exported: unknown = data;
                if (mode === "server") {
                  try { const result = await exportFamilyData(); if (!result.ok) { notify(result.error); return; } exported = result.data; }
                  catch { notify("Chưa xuất được dữ liệu. Vui lòng thử lại."); return; }
                }
                const blob = new Blob([JSON.stringify(exported, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `mory-ky-niem-${todayVN()}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              <Download size={17} />
              Xuất bản sao dữ liệu
            </button>
          </div>
        </section>
        <section className="settings-card">
          <h2>Về Mory</h2>
          <div className="info-row">
            <span>Phiên bản</span>
            <strong>{mode === "server" ? "0.1 · Tài khoản gia đình" : "0.1 · Bản trải nghiệm"}</strong>
          </div>
          <div className="info-row">
            <span>Ngôn ngữ</span>
            <strong>Tiếng Việt</strong>
          </div>
          <div className="info-row">
            <span>Múi giờ</span>
            <strong>Asia/Ho_Chi_Minh</strong>
          </div>
          <p>Memory + Story. Mỗi kỷ niệm, một câu chuyện.</p>
          <p className="form-help">
            Trên thiết bị hỗ trợ, cài Mory từ menu trình duyệt hoặc nút cài đặt
            khi xuất hiện.
          </p>
        </section>
        {mode !== "server" && <section className="settings-card">
          <h2>Bắt đầu lại bản trải nghiệm</h2>
          <p>
            Xóa dữ liệu đang lưu và khôi phục gia đình mẫu. Hãy xuất bản sao nếu
            bạn muốn giữ những câu chuyện đã tạo.
          </p>
          <button
            className="button button-danger"
            onClick={() => setConfirm(true)}
          >
            <Trash2 size={16} />
            Đặt lại dữ liệu demo
          </button>
        </section>}
      </div>
      <Dialog
        open={confirm}
        title="Đặt lại dữ liệu demo?"
        onClose={() => setConfirm(false)}
      >
        <p>
          Tất cả hồ sơ và kỷ niệm bạn đã thêm trên trình duyệt này sẽ được thay
          bằng dữ liệu mẫu.
        </p>
        <div className="form-actions">
          <button
            className="button button-secondary"
            onClick={() => setConfirm(false)}
          >
            Giữ dữ liệu
          </button>
          <button
            className="button button-danger"
            onClick={() => {
              reset();
              setConfirm(false);
            }}
          >
            Xác nhận đặt lại
          </button>
        </div>
      </Dialog>
    </>
  );
}
