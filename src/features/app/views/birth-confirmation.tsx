"use client";
import { useState } from "react";
import { Baby } from "lucide-react";
import { useJourney } from "../journey-provider";
import { todayVN } from "@/lib/dates";
import { confirmBirth, needsBirthConfirmation, snoozeBirthConfirmation } from "@/features/children/domain";
import { Dialog } from "@/components/ui/dialog";
export function BirthConfirmation() {
  const { child, updateChild } = useJourney();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(todayVN());
  const [error, setError] = useState("");
  if (child.lifecycle !== "EXPECTING") return null;
  return (
    <>
      <div
        className={`birth-banner ${needsBirthConfirmation(child) ? "is-due" : ""}`}
      >
        <Baby size={25} />
        <div>
          <strong>
            {needsBirthConfirmation(child)
              ? "Đã đến ngày dự kiến gặp con"
              : "Sẵn sàng đón một điều kỳ diệu"}
          </strong>
          <p>Chỉ chuyển sang hành trình sau sinh khi gia đình xác nhận.</p>
        </div>
        <button
          className="button button-secondary"
          onClick={() => setOpen(true)}
        >
          Xác nhận bé chào đời
        </button>
        {needsBirthConfirmation(child) && (
          <div className="birth-options">
            <button
              onClick={() =>
                updateChild(snoozeBirthConfirmation(child, todayVN(), 3))
              }
            >
              Bé chưa chào đời
            </button>
            <button onClick={() => updateChild(snoozeBirthConfirmation(child))}>
              Nhắc tôi sau
            </button>
          </div>
        )}
      </div>
      <Dialog
        open={open}
        title="Chào mừng con đến với thế giới"
        onClose={() => setOpen(false)}
      >
        <form
          className="form-stack"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              if (await updateChild(confirmBirth(child, date)) !== false) setOpen(false);
            } catch (err) {
              setError((err as Error).message);
            }
          }}
        >
          <p className="form-help">
            Ngày dự sinh và những kỷ niệm thai kỳ sẽ được giữ lại.
          </p>
          <label className="form-field">
            Ngày sinh thực tế
            <input
              className="form-input"
              type="date"
              value={date}
              max={todayVN()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-primary" type="submit">
            Lưu ngày chào đời
          </button>
        </form>
      </Dialog>
    </>
  );
}
