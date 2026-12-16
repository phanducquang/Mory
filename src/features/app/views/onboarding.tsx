"use client";
import { ShieldCheck, Sprout } from "lucide-react";
import { useJourney } from "../journey-provider";
import { ChildForm } from "@/features/children/child-form";
export function OnboardingView() {
  const { saveChild, mode } = useJourney();
  return (
    <div className="onboarding-wrap">
      <div className="onboarding-intro">
        <span className="onboarding-symbol">
          <Sprout size={37} />
        </span>
        <h1>Chào con, một thế giới mới.</h1>
        <p>Thêm một thành viên nhỏ, mở một cuốn sách đầy kỷ niệm.</p>
      </div>
      <div className="form-card">
        <ChildForm onSave={saveChild} mediaEnabled={mode !== "server"} />
      </div>
      <p className="onboarding-privacy">
        <ShieldCheck size={15} />
        {mode === "server" ? "Hồ sơ được lưu vào không gian gia đình của tài khoản đang đăng nhập." : "Bản demo lưu trên trình duyệt. Vui lòng dùng thông tin giả lập."}
      </p>
    </div>
  );
}
