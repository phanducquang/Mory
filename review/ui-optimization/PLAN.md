# Mory · Tối ưu giao diện (vòng 4)

Nhánh `feature/ui-optimization`, từ `main` `eb7bf03`. Kế thừa ba vòng trước: [Hallmark 10/2026](../../.hallmark/log.json), [UI UX Pro Max — PR #1](../ui-ux-pro-max/README.md), [Event detail — PR #3](../event-detail/README.md). Vòng này **không thiết kế lại**: giữ tím `#7962AB`, nền giấy ấm, font hệ thống tiếng Việt, rail desktop / bottom nav mobile, route, handler, schema, quyền truy cập. Hallmark ở mức **polish**; phần CSS là refactor kỹ thuật.

## Phân tích (skill đã dùng)

- **graphify** (`graphify update .`, AST, không gọi LLM): 1054 node, 2779 edge, 56 community. UI tập trung ở `src/features/app/views.tsx` (1439 dòng, `"use client"` toàn file, 6 view + helper), `child-form.tsx` 465, `event-form.tsx` 392, `app-shell.tsx` 251.
- **Hallmark** `sloplint --scope app` tĩnh trên `tokens.css`, `globals.css`, `ui-review.css`: **293 FAIL · 272 REFLEX · 29 WARN** — 265 literal màu/font ngoài token (48), 18 `#fff` thuần (7a), 268 khoảng cách lệch thang 4px (24b), 6 nhãn chữ giãn cách (67), 4 từ tô màu trong heading (38iii), disabled chỉ bằng opacity (39a), `100vw` (34), topbar kính mờ (29), 23 cặp tương phản < 4.5:1 trong lớp gốc.
- **UI UX Pro Max** (master đã duyệt ở PR #1 + truy vấn mới): semantic token thay hex trong component, tương phản 4.5:1, breakpoint hệ thống, skeleton thay spinner cho chờ > 1 giây, giữ chỗ để tránh CLS. Ảnh: gallery đã dùng `next/image`; hai `<img>` còn lại là preview blob nên giữ.
- **Kiến trúc CSS**: `globals.css` 3807 dòng (263 literal hex/rgb, font 8–12px, 7 breakpoint desktop-first) bị `ui-review.css` 531 dòng ghi đè, 12 `!important`. Tailwind 4 được import nhưng gần như không dùng. Độ dễ đọc hiện tại phụ thuộc lớp ghi đè: sửa nhầm lớp gốc là chữ mờ quay lại.

## Thứ tự thực hiện

Refactor trước, thay đổi hình ảnh sau, để có "oracle" so sánh: bước refactor phải cho **0 khác biệt computed style**; bước thay đổi có chủ đích được đối chiếu bằng ảnh, tương phản và E2E.

### 0. Baseline và công cụ
- [x] Bản sao cô lập (không `.env` thật) chạy `MORY_DATA_MODE=demo`.
- [x] Script snapshot: mỗi route × độ rộng × trạng thái (dialog, thông báo, form bé, cột mốc, chi tiết sự kiện) ghi computed style của mọi phần tử hiển thị + ảnh chụp; script diff hai snapshot.
- [x] Baseline: snapshot `before`, ảnh 390/1440, tương phản đo trên trang thật.

### 1. Refactor CSS — không đổi hình ảnh
- [x] Xóa rule chết (selector không còn được dùng trong source/test).
- [ ] Gộp từng khối `ui-review.css` vào rule gốc, tách `globals.css` thành file theo khu vực trong `src/styles/` (base, shell, home, timeline, event, forms, dialog, profile, settings, auth, gallery, states), import theo thứ tự cũ. Bỏ `ui-review.css`. **Hoãn** (xem README, mục Điều chỉnh): thay bằng cắt tỉa khai báo chết có kiểm chứng, `globals.css` giảm một nửa.
- [x] Bỏ `!important` khi đã hết tranh chấp cascade (13 → 10; 3 còn lại thuộc reduced motion).
- [x] Oracle: diff computed style = 0 (hoặc khác biệt được giải thích).

### 2. Tách `views.tsx` — không đổi hành vi
- [x] `src/features/app/views/` gồm `shared.tsx` (PageHeading, EmptyState, EventTypeBadge, MemoryCard), `home.tsx`, `timeline.tsx`, `event-detail.tsx`, `onboarding.tsx`, `child-profile.tsx`, `settings.tsx`; `views.tsx` re-export để import cũ không đổi.
- [x] Chỉ di chuyển code: không đổi prop, handler, class, `data-testid`. Kiểm bằng typecheck, unit, E2E và oracle.

### 3. Token và màu (đổi hình ảnh có chủ đích)
- [x] Gom 263 literal về token có tên trong `tokens.css`: nền nổi thay `#fff`, rule/line phụ, 4 cặp tag (tím/đào/xanh xô thơm/hồng) với chữ đạt AA, lớp phủ viewer, focus. Bỏ alias cũ không còn dùng.
- [x] Font: mọi `font-family` qua `--font-body`; cỡ chữ qua thang `--text-*` (không dưới 12px).

### 4. Sửa lỗi Hallmark còn lại
- [x] Nhãn chữ giãn cách/viết hoa → body face, nhỏ hơn một bậc, không tracking.
- [x] Heading một màu (bỏ span tô màu trong heading).
- [x] Disabled: thêm tín hiệu ngoài opacity (con trỏ, viền/nền), `cursor: not-allowed` thay `wait`.
- [x] Notification panel không dùng `100vw`; topbar nền đặc thay kính mờ.
- [ ] Khoảng cách về thang 4px qua `--space-*`; breakpoint gom về 3 mốc. **Không làm** ở mức polish (đổi bố cục); 102 vị trí ghi nhận dạng NOTE 24b.
- [x] Stamp Hallmark (check stamp) ở đầu CSS.

### 5. Trạng thái tải
- [x] Skeleton theo hình dạng nội dung cho `(app)/loading.tsx` (giữ `role="status"` và câu hiện có), tôn trọng reduced motion.

### 6. Kiểm chứng và bàn giao
- [x] `npm run lint`, `typecheck`, `test`, E2E demo (Chromium), `sloplint` sau, oracle diff, ảnh after + `comparison.html`.
- [x] `graphify update .`; README kết quả; commit (không push, không merge, không deploy).

## Không làm

Dark mode, font ngoài, đổi bố cục/điều hướng, thêm tính năng, đổi API/schema/handler/validation, xóa control. Các file của người dùng ngoài phạm vi (`AGENTS.md` đang sửa, `.claude/`, `CLAUDE.md`, `graphify-out/`) không được commit.
