"use client";
import Link from "next/link";
import Image from "next/image";
import { BookHeart, Camera, Heart, Leaf, Plus, Sparkles } from "lucide-react";
import { useJourney } from "../journey-provider";
import { relativeDate } from "@/lib/dates";
import type { Event, EventType } from "@/types/domain";
export const types: Record<
  EventType,
  { label: string; icon: typeof Heart; className: string }
> = {
  memory: { label: "Kỷ niệm", icon: Heart, className: "rose" },
  milestone: { label: "Cột mốc", icon: Sparkles, className: "purple" },
  health: { label: "Sức khỏe", icon: Leaf, className: "sage" },
  activity: { label: "Hoạt động", icon: Camera, className: "peach" },
};
export function PageHeading({
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function EmptyState({
  title = "Chờ một câu chuyện mới",
  description = "Những điều nhỏ bé hôm nay sẽ là ký ức đẹp mai sau.",
}: {
  title?: string;
  description?: string;
}) {
  const { openEvent } = useJourney();
  return (
    <div className="empty-state">
      <BookHeart size={35} />
      <h3>{title}</h3>
      <p>{description}</p>
      <button className="button button-primary" onClick={() => openEvent()}>
        <Plus size={16} /> Lưu kỷ niệm đầu tiên
      </button>
    </div>
  );
}
export function EventTypeBadge({ type }: { type: EventType }) {
  const t = types[type];
  return (
    <span className={`badge ${t.className}`}>
      <t.icon size={12} />
      {t.label}
    </span>
  );
}
export function MemoryCard({ event }: { event: Event }) {
  return (
    <Link
      className={`memory-card ${!event.images.length ? "memory-no-image" : ""}`}
      href={`/events/${event.id}`}
    >
      <div className={`memory-image ${types[event.type].className}`}>
        {event.images[0] ? (
          <Image
            width={800}
            height={600}
            unoptimized
            src={event.images[0]}
            alt={event.title}
            loading="lazy"
          />
        ) : (
          <div className="memory-illustration" aria-hidden="true">
            <span>✧</span>
            <typesPlaceholder.Icon />
            <span>✦</span>
          </div>
        )}
        <span className="photo-count">
          {event.images.length ? (
            <>
              <Camera size={12} />
              {event.images.length}
            </>
          ) : (
            <Heart size={14} />
          )}
        </span>
      </div>
      <div className="memory-body">
        <div className="memory-meta">
          <EventTypeBadge type={event.type} />
          <span>{relativeDate(event.date)}</span>
        </div>
        <h3>{event.title}</h3>
        <p>{event.description}</p>
      </div>
    </Link>
  );
}
const typesPlaceholder = { Icon: () => <Heart size={46} strokeWidth={1.3} /> };
