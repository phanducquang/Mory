"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, BookHeart, CalendarDays, ChevronRight, Flower2, Heart, ImagePlus, Pencil, Plus, ShieldCheck, Sparkles, Sprout, Star } from "lucide-react";
import { useJourney } from "../journey-provider";
import { childAgeLabel, daysBetween, formatLongDate, relativeDate, todayVN } from "@/lib/dates";
import { filterTimeline } from "@/features/timeline/domain";
import { generateMilestones, milestoneDate, upcomingMilestones } from "@/features/milestones";
import { types, PageHeading, EmptyState, MemoryCard } from "./shared";
import { BirthConfirmation } from "./birth-confirmation";
export function HomeView() {
  const { child, data, openEvent, mode } = useJourney();
  const events = filterTimeline(data.events, {
    childId: child.id,
    period: "past",
  });
  const upcoming = filterTimeline(data.events, {
    childId: child.id,
    period: "upcoming",
    order: "asc",
  }).filter((e) => e.date > todayVN());
  const milestones = generateMilestones(child, data.milestones);
  const age = childAgeLabel(child);
  const isExpecting = child.lifecycle === "EXPECTING";
  const tracking = !["PAUSED", "ENDED"].includes(child.lifecycle);
  const ageDays = child.birthDate ? daysBetween(child.birthDate, todayVN()) : 0;
  const ceremonyKind =
    ageDays < 45 ? "full-month" : ageDays < 400 ? "first-birthday" : undefined;
  const pendingCeremony = milestones.find(
    (m) =>
      m.kind === ceremonyKind &&
      m.state === "PENDING_CONFIRMATION" &&
      !milestoneDate(m),
  );
  const nextMilestone = isExpecting
    ? milestones.find((m) => m.kind === "due")
    : (pendingCeremony ??
      upcomingMilestones(milestones).find((m) => m.kind !== "due"));
  const nextDate = nextMilestone ? milestoneDate(nextMilestone) : undefined;
  return (
    <>
      <PageHeading
        eyebrow="MỖI NGÀY BÊN CON, MỘT ĐIỀU ĐÁNG NHỚ"
        title="Chào ba mẹ, hôm nay thật đẹp"
        description="Cùng Mory cất giữ những mảnh ghép yêu thương của gia đình."
        action={
          <button className="button button-primary" onClick={() => openEvent()}>
            <Plus size={18} />
            Thêm kỷ niệm
          </button>
        }
      />
      <section className="journey-hero">
        <div className="hero-copy">
          <h2>
            Những điều nhỏ bé,
            <br />
            thành ký ức lớn lao.
          </h2>
          <p>
            {isExpecting
              ? "Một nhịp tim nhỏ, một tình yêu lớn. Cùng lưu lại những ngày mong con."
              : "Một cái nắm tay, một nụ cười, một lần đầu tiên.\nĐể không khoảnh khắc yêu thương nào trôi qua."}
          </p>
          <Link href="/timeline" className="hero-link">
            Mở hành trình của con <ArrowRight size={17} />
          </Link>
          <span className="hero-flower">
            <Flower2 size={36} strokeWidth={1} />
          </span>
        </div>
        <div className="hero-art">
          <span className="doodle-star star-one" aria-hidden="true">✧</span>
          <span className="doodle-star star-two" aria-hidden="true">✦</span>
          <div className="polaroid">
            <span className="tape" />
            <Image
              width={800}
              height={600}
              unoptimized
              loading="eager"
              src={child.avatar ?? "/images/baby.jpg"}
              alt={`Một khoảnh khắc bình yên của ${child.name}`}
            />
            <span>little moments, big love ♡</span>
          </div>
          <div className="hero-age">
            <span className="age-icon">
              <Sprout size={23} />
            </span>
            <div>
              <small>{child.nickname ?? child.name} hôm nay</small>
              <strong>{age}</strong>
            </div>
            <Heart size={15} />
          </div>
          <span className="doodle-heart" aria-hidden="true">♡</span>
        </div>
      </section>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon purple">
            <BookHeart size={21} />
          </span>
          <div>
            <strong>
              {events.length}
              <small>kỷ niệm</small>
            </strong>
            <span>Những câu chuyện đã lưu</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon peach">
            <Sparkles size={21} />
          </span>
          <div>
            <strong>
              {
                data.events.filter(
                  (e) => e.childId === child.id && e.type === "milestone",
                ).length
              }
              <small>cột mốc</small>
            </strong>
            <span>Mỗi bước lớn khôn của con</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon sage">
            <Heart size={21} />
          </span>
          <div>
            <strong>
              {child.birthDate
                ? Math.max(0, daysBetween(child.birthDate, todayVN()))
                : child.dueDate
                  ? Math.max(0, daysBetween(todayVN(), child.dueDate))
                  : 0}
              <small>{isExpecting ? "ngày chờ con" : "ngày bên nhau"}</small>
            </strong>
            <span>Một hành trình đầy yêu thương</span>
          </div>
        </div>
      </div>
      <BirthConfirmation />
      <div className="dashboard-columns">
        <div className="dashboard-main">
          <section>
            <div className="section-heading">
              <div>
                <h2>
                  Kỷ niệm gần đây
                </h2>
                <p>Những khoảnh khắc muốn giữ thật lâu.</p>
              </div>
              <Link className="text-link" href="/timeline">
                Xem tất cả <ArrowUpRight size={15} />
              </Link>
            </div>
            {events.length ? (
              <div className="memories-grid">
                {events.slice(0, 3).map((e) => (
                  <MemoryCard event={e} key={e.id} />
                ))}
              </div>
            ) : (
              <EmptyState />
            )}
          </section>
          <section className="quick-section">
            <div className="section-heading">
              <h2>Hôm nay, mình lưu gì nhỉ?</h2>
            </div>
            <div className="quick-grid">
              <button onClick={() => openEvent()}>
                <span className="quick-icon purple">
                  <ImagePlus size={22} />
                </span>
                <strong>Thêm một tấm ảnh</strong>
                <small>Giữ lại một khoảnh khắc</small>
                <Plus size={15} />
              </button>
              <button onClick={() => openEvent()}>
                <span className="quick-icon peach">
                  <Pencil size={22} />
                </span>
                <strong>Viết đôi dòng cho con</strong>
                <small>Những điều ba mẹ muốn kể</small>
                <Plus size={15} />
              </button>
              <button onClick={() => openEvent()}>
                <span className="quick-icon sage">
                  <Star size={22} />
                </span>
                <strong>Đánh dấu lần đầu</strong>
                <small>Một bước lớn khôn mới</small>
                <Plus size={15} />
              </button>
            </div>
          </section>
          <div className="quote-card">
            <span aria-hidden="true">“</span>
            <p>
              Con sẽ lớn, những ngày này sẽ qua.
              <br />
              <strong>Nhưng tình yêu thì ở lại.</strong>
            </p>
            <Flower2 size={45} strokeWidth={1} />
          </div>
        </div>
        <aside className="dashboard-aside">
          <section className="upcoming-panel">
            <div className="section-heading">
              <h2>
                {tracking ? "Sắp đến rồi" : "Một khoảng bình yên"}
              </h2>
              <CalendarDays size={18} />
            </div>
            {tracking ? (
              <>
                <div className="milestone-highlight">
                  <span className="milestone-icon">
                    <Sparkles size={24} />
                  </span>
                  <h3>{nextMilestone?.title ?? "Mỗi bước, một câu chuyện"}</h3>
                  <p>
                    {nextDate
                      ? formatLongDate(nextDate)
                      : nextMilestone
                        ? "Gia đình cùng chọn một ngày thật ý nghĩa."
                        : "Những lần đầu của con được lưu theo nhịp riêng của gia đình."}
                  </p>
                  <span className="badge purple">
                    {nextMilestone?.state === "CONFIRMED"
                      ? "Ngày đã xác nhận"
                      : nextDate
                        ? "Ngày tham khảo"
                        : nextMilestone
                          ? "Gia đình chọn ngày tổ chức"
                          : "Theo nhịp của con"}
                  </span>
                  <Link href="/children" className="milestone-link">
                    {isExpecting
                      ? "Xem hành trình thai kỳ"
                      : nextMilestone?.needsDateConfirmation
                        ? "Chọn ngày của gia đình"
                        : "Xem cột mốc của con"}
                    <ChevronRight size={16} />
                  </Link>
                </div>
                {upcoming.slice(0, 2).map((e) => (
                  <Link
                    className="upcoming-event"
                    href={`/events/${e.id}`}
                    key={e.id}
                  >
                    <div className={`date-box ${types[e.type].className}`}>
                      <strong>{e.date.slice(8)}</strong>
                      <small>TH{Number(e.date.slice(5, 7))}</small>
                    </div>
                    <div>
                      <h3>{e.title}</h3>
                      <span className="upcoming-meta">
                        {types[e.type].label},{" "}
                        {relativeDate(e.date).toLocaleLowerCase("vi")}
                      </span>
                    </div>
                    <ChevronRight size={15} />
                  </Link>
                ))}
                {!upcoming.length && (
                  <p className="subtle-text">Chưa có cuộc hẹn sắp tới.</p>
                )}
                <Link className="all-events" href="/events">
                  Xem lịch của gia đình <ArrowRight size={15} />
                </Link>
              </>
            ) : (
              <div className="milestone-highlight">
                <span className="milestone-icon">
                  <Heart size={24} />
                </span>
                <h3>Những kỷ niệm vẫn ở đây.</h3>
                <p>
                  Hành trình và các nhắc nhở đang được nghỉ ngơi. Gia đình có
                  thể tiếp tục khi sẵn sàng.
                </p>
                <Link href="/children" className="milestone-link">
                  Xem hồ sơ của con
                  <ChevronRight size={16} />
                </Link>
              </div>
            )}
          </section>
          <div className="gentle-card">
            <span>
              <ShieldCheck size={19} />
              Góc nhỏ an toàn
            </span>
            <h3>Ký ức là của gia đình mình.</h3>
            <p>
              {mode === "server" ? "Dữ liệu hành trình được lưu trong tài khoản gia đình của bạn." : "Bản trải nghiệm lưu dữ liệu trên trình duyệt này. Hãy dùng dữ liệu mẫu và xuất bản sao trước khi đặt lại."}
            </p>
            <Link href="/settings">
              Tìm hiểu về dữ liệu <ArrowUpRight size={14} />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
