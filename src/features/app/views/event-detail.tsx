"use client";
import { AccountMediaManager } from "@/features/media/account-media-manager";
import { EventPhotoGallery } from "@/features/media/event-photo-gallery";
import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Camera, Pencil, Trash2 } from "lucide-react";
import { useJourney } from "../journey-provider";
import { formatDate } from "@/lib/dates";
import { Dialog } from "@/components/ui/dialog";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import type { Event } from "@/types/domain";
import { PageHeading, EventTypeBadge } from "./shared";
export function EventDetailView({ id, initialEvent }: { id: string; initialEvent?: Event }) {
  const { data, child, openEvent, deleteEvent, ready, mode, mediaEnabled } = useJourney();
  const [confirm, setConfirm] = useState(false);
  const event = data.events.find((e) => e.id === id && e.childId === child.id) ?? initialEvent;
  if (!ready) return <LoadingSkeleton message="Đang mở câu chuyện…" variant="detail" />;
  if (!event)
    return (
      <>
        <PageHeading
          eyebrow="CUỐN SỔ CỦA CON"
          title="Không tìm thấy câu chuyện"
          description="Kỷ niệm có thể thuộc hồ sơ bé khác hoặc đã được xóa."
        />
        <Link className="button button-secondary" href="/timeline">
          Về hành trình
        </Link>
      </>
    );
  return (
    <div className="event-detail-page">
      <Link className="text-link back-link" href="/timeline">
        ← Trở về hành trình
      </Link>
      <header className="event-detail-heading">
        <EventTypeBadge type={event.type} />
        <h1>{event.title}</h1>
        <div className="event-detail-toolbar">
          <p><CalendarDays size={18} aria-hidden="true" /><time dateTime={event.date}>{formatDate(event.date)}{event.time ? ` · ${event.time}` : ""}</time></p>
          <button
            className="button button-secondary"
            onClick={() => openEvent(event)}
          >
            <Pencil size={16} />
            Chỉnh sửa
          </button>
        </div>
      </header>
      <div className="event-detail-columns">
        {mode === "server" && mediaEnabled ? (
          <AccountMediaManager key={event.id} purpose="event" targetId={event.id} images={event.images} eventTitle={event.title} />
        ) : (
          <section className="event-photo-section" aria-label="Ảnh của kỷ niệm">
            <h2>Ảnh của kỷ niệm{event.images.length ? ` (${event.images.length})` : ""}</h2>
            {event.images.length ? <EventPhotoGallery key={event.id} images={event.images} title={event.title} /> : (
              <div className="photo-empty">
                <Camera size={32} aria-hidden="true" />
                <strong>Chưa có ảnh cho kỷ niệm này</strong>
                <span>{mode === "demo" ? "Bạn có thể thêm ảnh khi chỉnh sửa kỷ niệm." : "Ảnh gia đình lưu sẽ xuất hiện tại đây."}</span>
              </div>
            )}
          </section>
        )}
        <article className="event-story detail-card">
          <div className="detail-journal">
            <h2>Câu chuyện của gia đình</h2>
            <p>
              {event.description ||
                "Một khoảnh khắc nhỏ, mang theo thật nhiều yêu thương."}
            </p>
            <small>
              Đã lưu lúc{" "}
              {new Date(event.createdAt).toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })}
            </small>
          </div>
        </article>
      </div>
      <div className="event-detail-danger">
        <button className="delete-event" onClick={() => setConfirm(true)}>
          <Trash2 size={16} />
          Xóa sự kiện
        </button>
      </div>
      <Dialog
        open={confirm}
        title="Xóa kỷ niệm này?"
        onClose={() => setConfirm(false)}
      >
        <p>
          {mode === "server" ? "Kỷ niệm sẽ được xóa khỏi tài khoản gia đình." : "Kỷ niệm và ảnh đính kèm sẽ được xóa khỏi bản demo trên trình duyệt này."}
        </p>
        <div className="form-actions">
          <button
            className="button button-secondary"
            onClick={() => setConfirm(false)}
          >
            Giữ lại
          </button>
          <button
            className="button button-danger"
            onClick={() => deleteEvent(event.id)}
          >
            Xác nhận xóa
          </button>
        </div>
      </Dialog>
    </div>
  );
}
