"use client";
import { AccountMediaManager } from "@/features/media/account-media-manager";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Baby, Pencil, Plus, Star } from "lucide-react";
import { useJourney } from "../journey-provider";
import { addDays, childAgeLabel, formatDate, todayVN } from "@/lib/dates";
import { changeTrackingState, resumeTracking } from "@/features/children/domain";
import { generateMilestones, milestoneDate } from "@/features/milestones";
import { lunarDateLabel, LUNAR_CALENDAR_RANGE } from "@/lib/lunar-calendar/vietnamese-calendar";
import { ChildForm } from "@/features/children/child-form";
import { CustomMilestoneForm } from "@/features/milestones/custom-milestone-form";
import { Dialog } from "@/components/ui/dialog";
import type { ChildMilestone } from "@/types/domain";
import { PageHeading } from "./shared";
import { BirthConfirmation } from "./birth-confirmation";
export function ChildProfileView() {
  const {
    child,
    data,
    updateChild,
    notify,
    changeMilestoneState,
    createCustomMilestone,
    mode,
  } = useJourney();
  const tracking = !["PAUSED", "ENDED"].includes(child.lifecycle);
  const [edit, setEdit] = useState(false);
  const [ceremony, setCeremony] = useState<ChildMilestone>();
  const [date, setDate] = useState(addDays(todayVN(), 7));
  const [pause, setPause] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="THẾ GIỚI NHỎ CỦA BA MẸ"
        title={`Một chút về ${child.nickname ?? child.name}`}
        description="Mỗi đứa trẻ là một câu chuyện riêng, lớn lên theo nhịp của mình."
        action={
          <Link className="button button-secondary" href="/onboarding">
            <Plus size={17} />
            Thêm bé
          </Link>
        }
      />
      <section className="profile-card">
        <div className="profile-avatar">
          {child.avatar ? (
            <Image
              width={800}
              height={600}
              unoptimized
              src={child.avatar}
              alt={child.name}
            />
          ) : (
            <Baby size={44} />
          )}
        </div>
        <div>
          <span className="badge purple">
            {child.lifecycle === "AFTER_BIRTH"
              ? "Hành trình lớn khôn"
              : child.lifecycle === "EXPECTING"
                ? "Hành trình thai kỳ"
                : "Đang lưu giữ"}
          </span>
          <h2>{child.name}</h2>
          <p>{childAgeLabel(child)}</p>
        </div>
        <button
          className="button button-secondary"
          onClick={() => setEdit(true)}
        >
          <Pencil size={16} />
          Chỉnh sửa hồ sơ
        </button>
      </section>
      {mode === "server" && <AccountMediaManager purpose="avatar" targetId={child.id} images={child.avatar ? [child.avatar] : []} />}
      <BirthConfirmation />
      <div className="profile-columns">
        <section className="settings-card">
          <h2>Những ngày đặc biệt</h2>
          <div className="info-row">
            <span>Ngày dự sinh</span>
            <strong>
              {child.dueDate ? formatDate(child.dueDate) : "Chưa ghi nhận"}
            </strong>
          </div>
          <div className="info-row">
            <span>Ngày sinh thực tế</span>
            <strong>
              {child.birthDate
                ? formatDate(child.birthDate)
                : "Chờ ngày gặp con"}
            </strong>
          </div>
          {child.birthDate && (
            <div className="info-row">
              <span>Ngày sinh âm lịch</span>
              <strong>
                {lunarDateLabel(child.birthDate) ?? "Ngoài phạm vi lịch hỗ trợ"}
              </strong>
            </div>
          )}
          {child.birthTime && (
            <div className="info-row">
              <span>Giờ sinh</span>
              <strong>{child.birthTime}</strong>
            </div>
          )}
          <div className="info-row">
            <span>Phạm vi riêng tư</span>
            <strong>Chỉ gia đình</strong>
          </div>
          <p className="form-help">
            Ngày dự sinh là tham khảo. Kỷ niệm thai kỳ luôn được giữ lại sau khi
            bé chào đời.
          </p>
        </section>
        <section className="settings-card">
          <h2>Cách gia đình đón cột mốc</h2>
          <label className="form-field">
            Quy tắc lễ âm lịch
            <select
              className="form-input"
              value={child.calendarRule ?? "SAME_DAY"}
              onChange={(e) =>
                updateChild({
                  ...child,
                  calendarRule: e.target.value as typeof child.calendarRule,
                })
              }
            >
              <option value="SAME_DAY">Giữ nguyên ngày</option>
              <option value="MINUS_ONE">Lùi một ngày</option>
              <option value="MINUS_TWO">Lùi hai ngày</option>
            </select>
          </label>
          <label className="form-field">
            Khi có tháng nhuận
            <select
              className="form-input"
              value={child.leapMonthRule ?? "REGULAR_MONTH"}
              onChange={(e) =>
                updateChild({
                  ...child,
                  leapMonthRule: e.target.value as typeof child.leapMonthRule,
                })
              }
            >
              <option value="REGULAR_MONTH">Ưu tiên tháng thường</option>
              <option value="LEAP_MONTH">Ưu tiên tháng nhuận</option>
              <option value="NEXT_AVAILABLE">Tháng phù hợp kế tiếp</option>
            </select>
          </label>
          <label className="form-field">
            Theo dõi đến độ tuổi
            <input
              className="form-input"
              type="number"
              min={2}
              max={100}
              value={child.trackingUntilAge ?? 18}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (n >= 2 && n <= 100)
                  updateChild({ ...child, trackingUntilAge: n });
              }}
            />
          </label>
          <p className="form-help">
            Gợi ý theo lịch Việt Nam UTC+7, hỗ trợ năm âm lịch{" "}
            {LUNAR_CALENDAR_RANGE.minYear}–{LUNAR_CALENDAR_RANGE.maxYear}. Gia
            đình luôn chọn và xác nhận ngày tổ chức; ngoài phạm vi này Mory
            không tự gợi ý ngày.
          </p>
        </section>
      </div>
      <section className="settings-card">
        <div className="section-heading">
          <h2>Cột mốc của con</h2>
          {tracking && (
            <button
              className="button button-secondary"
              onClick={() => setCustomOpen(true)}
            >
              <Plus size={15} />
              Thêm cột mốc riêng
            </button>
          )}
        </div>
        <div className="milestone-list">
          {generateMilestones(child, data.milestones).map((m) => {
            const chosenDate = milestoneDate(m);
            const labels = {
              SUGGESTED: "Gợi ý",
              PENDING_CONFIRMATION: "Chờ gia đình xác nhận",
              CONFIRMED: "Đã xác nhận",
              COMPLETED: "Đã hoàn thành",
              SKIPPED: "Đã bỏ qua",
            };
            return (
              <div
                className="milestone-row"
                key={m.id}
                id={`milestone-${m.id}`}
              >
                <span className="stat-icon purple">
                  <Star size={18} />
                </span>
                <div>
                  <h3>{m.title}</h3>
                  <p>
                    {chosenDate
                      ? formatDate(chosenDate)
                      : ["full-month", "first-birthday"].includes(m.kind)
                        ? "Gia đình chọn ngày tổ chức"
                        : "Chưa chọn ngày"}
                  </p>
                  {chosenDate &&
                    ["full-month", "first-birthday"].includes(m.kind) && (
                      <p className="milestone-lunar-date">
                        {lunarDateLabel(chosenDate)}
                      </p>
                    )}
                  <span
                    className={`badge ${m.state === "COMPLETED" ? "sage" : "purple"}`}
                  >
                    {labels[m.state]}
                  </span>
                </div>
                {tracking && m.kind !== "due" && (
                  <div className="form-actions">
                    <button
                      className="button button-secondary"
                      onClick={() => {
                        setCeremony(m);
                        setDate(chosenDate ?? todayVN());
                      }}
                    >
                      {m.state === "SKIPPED"
                        ? "Chọn lại ngày"
                        : m.confirmedDate || m.ceremonyDate
                          ? "Đổi ngày"
                          : "Lên lịch"}
                    </button>
                    {m.state === "CONFIRMED" &&
                      chosenDate &&
                      chosenDate <= todayVN() && (
                        <button
                          className="text-link"
                          aria-label={`Hoàn thành ${m.title}`}
                          onClick={() => changeMilestoneState(m, "COMPLETED")}
                        >
                          Hoàn thành
                        </button>
                      )}
                    {["SUGGESTED", "PENDING_CONFIRMATION"].includes(
                      m.state,
                    ) && (
                      <button
                        className="text-link"
                        aria-label={`Bỏ qua ${m.title}`}
                        onClick={() => changeMilestoneState(m, "SKIPPED")}
                      >
                        Bỏ qua
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="form-help">
          Mốc phát triển là những gợi ý để lưu kỷ niệm, không phải thời hạn con
          cần đạt được.
        </p>
      </section>
      <section className="settings-card tracking-settings">
        <h2>Nhắc nhở & hành trình</h2>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={child.reminderEnabled ?? true}
            onChange={(e) =>
              updateChild({ ...child, reminderEnabled: e.target.checked })
            }
          />
          Lưu tùy chọn nhắc nhở của bé
        </label>
        <p className="form-help">Mory hiện chưa gửi thông báo tự động.</p>
        {["PAUSED", "ENDED"].includes(child.lifecycle) ? (
          <button
            className="button button-secondary"
            onClick={() => updateChild(resumeTracking(child))}
          >
            Tiếp tục hành trình
          </button>
        ) : (
          <button className="text-link" onClick={() => setPause(true)}>
            Tạm dừng hoặc kết thúc theo dõi
          </button>
        )}
      </section>
      <Dialog
        open={edit}
        title="Chỉnh sửa hồ sơ của bé"
        onClose={() => setEdit(false)}
        wide
      >
        <ChildForm
          child={child}
          mediaEnabled={mode !== "server"}
          onSave={async (c) => {
            if (await updateChild(c) !== false) setEdit(false);
          }}
          onClose={() => setEdit(false)}
        />
      </Dialog>
      <Dialog
        open={customOpen}
        title="Cột mốc theo nhịp riêng của con"
        onClose={() => setCustomOpen(false)}
      >
        {customOpen && (
          <CustomMilestoneForm
            onClose={() => setCustomOpen(false)}
            onSave={async (input) => {
              if (await createCustomMilestone(input) !== false) setCustomOpen(false);
            }}
          />
        )}
      </Dialog>
      <CeremonyDialog
        milestone={ceremony}
        date={date}
        setDate={setDate}
        close={() => setCeremony(undefined)}
      />
      <Dialog
        open={pause}
        title="Dành một khoảng lặng"
        onClose={() => setPause(false)}
      >
        <p>
          Bạn có thể tạm dừng hoặc khép lại việc theo dõi. Những kỷ niệm đã lưu
          sẽ ở lại và các nhắc nhở sẽ tắt.
        </p>
        <div className="form-actions">
          <button
            className="button button-secondary"
            onClick={() => {
              updateChild(changeTrackingState(child, "PAUSED"));
              setPause(false);
            }}
          >
            Tạm dừng
          </button>
          <button
            className="button button-secondary"
            onClick={() => {
              updateChild(changeTrackingState(child, "ENDED"));
              setPause(false);
              notify("Hành trình đã được lưu giữ");
            }}
          >
            Kết thúc theo dõi
          </button>
        </div>
      </Dialog>
    </>
  );
}
function CeremonyDialog({
  milestone,
  date,
  setDate,
  close,
}: {
  milestone?: ChildMilestone;
  date: string;
  setDate: (s: string) => void;
  close: () => void;
}) {
  const { confirmMilestoneEvent } = useJourney();
  const [error, setError] = useState("");
  const ceremony =
    milestone?.kind === "full-month" || milestone?.kind === "first-birthday";
  return (
    <Dialog
      open={!!milestone}
      title={`Xác nhận ${milestone?.title ?? "cột mốc"}`}
      onClose={close}
    >
      <form
        className="form-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          try {
            if (!milestone) return;
            if (await confirmMilestoneEvent(milestone, date) !== false) close();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <label className="form-field">
          {ceremony ? "Ngày tổ chức" : "Ngày diễn ra"}
          <input
            className="form-input"
            type="date"
            min="1900-01-01"
            max="2200-12-31"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError("");
            }}
            required
          />
        </label>
        <p className="form-help">
          Ngày này do gia đình chọn. Mory lưu ngày đã xác nhận và một sự kiện
          trong hành trình; thay đổi quy tắc lịch sẽ không ghi đè ngày này.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button button-primary" type="submit">
          Xác nhận và lưu sự kiện
        </button>
      </form>
    </Dialog>
  );
}
