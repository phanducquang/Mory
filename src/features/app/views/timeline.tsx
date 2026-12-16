"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowDownUp, ArrowUpRight, Heart, Pencil, Plus, Search, Star } from "lucide-react";
import { useJourney } from "../journey-provider";
import { useServerTimeline } from "../use-server-timeline";
import type { InitialTimelinePage } from "@/lib/validation/timeline-query";
import { formatDate, todayVN } from "@/lib/dates";
import { filterTimeline, groupTimeline, projectTimeline } from "@/features/timeline/domain";
import type { EventType } from "@/types/domain";
import { types, PageHeading, EmptyState, EventTypeBadge } from "./shared";
export function TimelineView({ eventsOnly = false, initialPage }: { eventsOnly?: boolean; initialPage?: InitialTimelinePage }) {
  const { data, child, openEvent, mode, revision } = useJourney();
  const [type, setType] = useState<EventType | "all">("all");
  const [period, setPeriod] = useState<"all" | "past" | "upcoming">(
    eventsOnly ? "upcoming" : "all",
  );
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<"asc" | "desc">(
    eventsOnly ? "asc" : "desc",
  );
  const [limit, setLimit] = useState(12);
  const serverPage = useServerTimeline(mode === "server", child.id, { type, period, search, order }, revision, initialPage);
  const result = filterTimeline(projectTimeline(mode === "server" ? { ...data, events: serverPage.events } : data, child), {
    childId: child.id,
    type,
    period,
    search,
    order,
  });
  const groups = groupTimeline(result.slice(0, limit));
  return (
    <>
      <PageHeading
        eyebrow={eventsOnly ? "CÙNG NHAU MONG CHỜ" : "MỘT CUỐN PHIM VỀ CON"}
        title={
          eventsOnly
            ? "Lịch yêu thương của gia đình"
            : `Hành trình của ${child.nickname ?? child.name}`
        }
        description={
          eventsOnly
            ? "Dành thời gian cho những điều và những người quan trọng."
            : "Từng ngày một, con viết nên câu chuyện của chính mình."
        }
        action={
          <button className="button button-primary" onClick={() => openEvent()}>
            <Plus size={17} />
            Thêm sự kiện
          </button>
        }
      />
      <div className="timeline-toolbar">
        <div
          className="filter-tabs"
          role="group"
          aria-label="Lọc theo loại sự kiện"
        >
          {(["all", "memory", "milestone", "health", "activity"] as const).map(
            (t) => (
              <button
                className={type === t ? "selected" : ""}
                aria-pressed={type === t}
                key={t}
                onClick={() => {
                  setType(t);
                  setLimit(12);
                }}
              >
                {t === "all" ? "Tất cả" : types[t].label}
              </button>
            ),
          )}
        </div>
        <div className="timeline-search">
          <Search size={17} />
          <input
            aria-label="Tìm kỷ niệm"
            placeholder="Tìm một kỷ niệm..."
            maxLength={100}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="timeline-options">
        <span>
          {result.length} mục trên hành trình của {child.nickname ?? child.name}
        </span>
        <div>
          <select
            aria-label="Lọc theo thời gian"
            value={period}
            onChange={(e) => setPeriod(e.target.value as typeof period)}
          >
            <option value="all">Mọi thời điểm</option>
            <option value="past">Đã diễn ra</option>
            <option value="upcoming">Sắp tới</option>
          </select>
          <button
            className="text-link"
            onClick={() => setOrder(order === "desc" ? "asc" : "desc")}
          >
            <ArrowDownUp size={15} />
            {order === "desc" ? "Mới nhất" : "Cũ nhất"}
          </button>
        </div>
      </div>
      {groups.length ? (
        groups.map((group) => (
          <section className="timeline-group" key={group.key}>
            <h2>
              {group.label}
            </h2>
            <div className="timeline-list">
              {group.events.map((event) => (
                <article
                  className={`timeline-entry ${event.source === "milestone" ? "suggestion-entry" : ""}`}
                  key={event.id}
                >
                  <span
                    className={`timeline-node ${types[event.type].className}`}
                  >
                    {event.type === "milestone" ? (
                      <Star size={15} />
                    ) : (
                      <Heart size={15} />
                    )}
                  </span>
                  <div className="timeline-entry-date">
                    {formatDate(event.date)}
                    {event.date > todayVN() && (
                      <span className="badge sage">Sắp tới</span>
                    )}
                  </div>
                  <div className="timeline-entry-content">
                    <div className="section-heading">
                      <EventTypeBadge type={event.type} />
                      {event.source === "event" ? (
                        <button
                          className="icon-button"
                          aria-label={`Chỉnh sửa ${event.title}`}
                          onClick={() => openEvent(event.event)}
                        >
                          <Pencil size={16} />
                        </button>
                      ) : (
                        <span className="badge purple">
                          Gợi ý tự động, chưa xác nhận
                        </span>
                      )}
                    </div>
                    <Link
                      href={
                        event.source === "event"
                          ? `/events/${event.id}`
                          : `/children#milestone-${event.milestone.id}`
                      }
                    >
                      <h3>{event.title}</h3>
                    </Link>
                    <p>{event.description}</p>
                    {event.images.length > 0 && (
                      <Link
                        href={`/events/${event.id}`}
                        className="timeline-photos"
                      >
                        {event.images.slice(0, 3).map((img, i) => (
                          <Image
                            width={800}
                            height={600}
                            unoptimized
                            src={img}
                            key={i}
                            alt={`${event.title} - ảnh ${i + 1}`}
                            loading="lazy"
                          />
                        ))}
                      </Link>
                    )}
                    <Link
                      className="text-link"
                      href={
                        event.source === "event"
                          ? `/events/${event.id}`
                          : `/children#milestone-${event.milestone.id}`
                      }
                    >
                      {event.source === "event"
                        ? "Mở câu chuyện"
                        : "Xem gợi ý và chọn ngày"}{" "}
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))
      ) : (
        <EmptyState
          title="Chưa có câu chuyện ở đây"
          description="Thử bộ lọc khác hoặc thêm một khoảnh khắc mới của con."
        />
      )}
      {mode === "server" && serverPage.loading && <p role="status">Đang tải hành trình…</p>}
      {mode === "server" && serverPage.error && <p className="form-error" role="alert">{serverPage.error}</p>}
      {(result.length > limit || (mode === "server" && serverPage.nextCursor)) && (
        <button
          className="button button-secondary load-more"
          disabled={mode === "server" && serverPage.loadingMore}
          onClick={async () => {
            if (mode === "server" && result.length <= limit) await serverPage.loadMore();
            setLimit(limit + 12);
          }}
        >
          Xem thêm câu chuyện
        </button>
      )}
    </>
  );
}
