# Mory · Tối ưu giao diện (vòng 4)

Nhánh `feature/ui-optimization`, từ `main` `eb7bf03`. [Kế hoạch](PLAN.md) · [So sánh trước/sau](comparison.html) (mở file local trong trình duyệt) · ảnh [trước](before/) (`main`) / [sau](after/) (trạng thái cuối) ở 390px và 1440px.

Không thiết kế lại: giữ tím `#7962AB`, nền giấy ấm, font hệ thống tiếng Việt, rail/bottom nav, route, handler, schema, quyền truy cập. Hallmark ở mức **polish**; phần CSS là refactor kỹ thuật được kiểm chứng bằng máy.

## Kết quả chính

| Hạng mục | Trước | Sau |
| --- | --- | --- |
| CSS toàn cục | `globals.css` 3808 dòng + `ui-review.css` 532 dòng (viết một dòng mỗi rule); 3309 khai báo | `globals.css` 23 dòng (entry) + 12 file trong `src/styles/`, 3903 dòng định dạng nhiều dòng; 2268 khai báo |
| Lớp ghi đè `ui-review.css` | 1 file ghi đè toàn bộ lớp gốc | Không còn; quy tắc được gộp vào rule gốc theo khu vực |
| Literal màu ngoài token (hex/rgb/white) | 273 | 0 |
| `!important` | 13 | 3 (chỉ reset reduced motion) |
| Breakpoint theo độ rộng | 9 mốc (359, 520, 639/640, 767/768, 1050, 1199/1200, 1250, 1280) | 3 mốc: 640, 768, 1200 |
| Hallmark `sloplint --scope app`, chỉ CSS | 293 FAIL · 272 REFLEX · 29 WARN | 0 FAIL · 0 REFLEX · 0 WARN · 4 DISMISSED · 0 NOTE |
| Hallmark `sloplint --scope app`, `tokens.css` + `src/` | 313 FAIL · 295 REFLEX · 34 WARN | 0 FAIL · 0 REFLEX · 5 WARN · 5 DISMISSED · 0 NOTE |
| Khoảng cách lệch thang 4px (Hallmark 24b) | 268 | 0 |
| Chữ dưới AA 4.5:1 (đo trên trang, 21 trạng thái × 390/1440) | 8 nhóm | 1 nhóm (nhãn radio bị vô hiệu hóa, WCAG miễn trừ) |
| Phần tử chữ dưới 12px (cùng phép đo) | 133 | 0 |
| `views.tsx` | 1439 dòng, 6 màn hình | barrel 7 dòng + 8 module trong `views/` |

## Đã thay đổi

### 1. Cắt tỉa CSS có kiểm chứng (không đổi giao diện)

`globals.css` tích tụ nhiều lớp ghi đè: cùng selector được khai báo tới 9 lần ở 6 breakpoint rồi bị `ui-review.css` ghi đè tiếp. Thay vì đoán, mỗi khai báo được đo trong trình duyệt:

1. Gắn nhãn từng rule, nạp 20 trạng thái demo (6 route chính, đăng nhập/quên/đặt lại mật khẩu/xác minh/đã xóa tài khoản/404, chi tiết sự kiện, form sự kiện kèm lỗi, thông báo, form hồ sơ bé, form cột mốc, và 3 màn hình của bé đang trong thai kỳ) ở 11 độ rộng (320–1700px, phủ mọi khoảng breakpoint).
2. Tắt lần lượt từng khai báo, so computed style của mọi phần tử khớp selector. Khai báo không bao giờ làm đổi gì thì là ứng viên xóa.
3. Giữ nguyên: rule có trạng thái tương tác (`:hover`, `:focus-visible`, `:disabled`…), rule có selector không khớp phần tử nào trong các trạng thái đã chụp (ví dụ trang tài khoản/gia đình chỉ có ở chế độ server), custom property, `transition`/`animation`.
4. Oracle: chụp computed style của mọi phần tử hiển thị (20 trạng thái × 5 độ rộng) trên `main` và trên bản cắt tỉa, dev server khởi động lại với cache sạch và sentinel trong cả 3 file CSS. Các cặp khai báo trùng giá trị (xóa riêng từng cái không đổi gì, xóa cả hai thì mất) được tìm lại tự động và khôi phục khai báo thắng cascade. Lần so sánh cuối còn đúng 1 khác biệt (độ rộng nút ở Cài đặt trên mobile), đã khôi phục.

Kết quả: 1145 khai báo và 437 rule rỗng bị loại, màu chữ mờ chỉ còn tồn tại vì bị lớp sau che (ví dụ `.sidebar-note`, tag `.peach`, `.timeline-search`) cũng biến mất khỏi lớp gốc.

### 2. Tách `src/features/app/views.tsx`

`views/shared.tsx` (badge, thẻ kỷ niệm, heading, trạng thái rỗng), `birth-confirmation.tsx`, `home.tsx`, `timeline.tsx`, `event-detail.tsx`, `onboarding.tsx`, `child-profile.tsx`, `settings.tsx`. `views.tsx` re-export nên import của các route không đổi. Chỉ di chuyển code; oracle xác nhận DOM giống hệt ở cả 100 lần chụp.

### 3. Token màu và font

Mọi màu trong `globals.css`/`ui-review.css` đi qua token. Các giá trị lẻ được gom về token gần nhất theo vai trò (chữ, viền, nền) bằng khoảng cách OKLab. Thêm 10 token phụ lấy từ trung bình của chính các cụm màu cũ: `--color-paper-deep`, `--color-rule-soft`, `--color-accent-soft`, `--color-neutral-soft`, `--color-rose-soft`, `--color-sage-soft`, `--color-peach-soft`, `--color-sand-soft`, `--color-sage`, `--color-clay`; font `--font-brand` (Arial cho logo chữ Mory) và `--font-note` (Georgia cho dòng chữ ghi chú). Một số sắc độ trang trí dịch nhẹ (ΔE OKLab tối đa ~0,09); chữ phụ có màu lẻ được gom về `--color-muted`/`--color-accent` nên đậm hơn.

### 4. Sửa theo Hallmark (polish)

| Gate | Sửa |
| --- | --- |
| 67 nhãn viết hoa/giãn chữ | `KHÔNG GIAN GIA ĐÌNH`, `GÓC NHỎ AN TOÀN` thành chữ thường câu cỡ `--text-caption`, bỏ `letter-spacing` |
| 54 nhãn mở đầu lặp heading | Bỏ `HÀNH TRÌNH CỦA BÉ AN` trên hero (tên bé đã có ở ô "Bé An hôm nay"), `CỘT MỐC YÊU THƯƠNG` trên tên cột mốc, và "Riêng tư & yêu thương" trên topbar; xóa CSS đi kèm |
| 38iii từ tô màu trong heading | "thành ký ức lớn lao." một màu; bỏ ký tự ✧ trong "Sắp đến rồi"; điểm mốc timeline chuyển sang `::before` |
| 10 chấm trang trí, chuỗi meta nối bằng `·` | Meta sự kiện sắp tới thành một câu "Sức khỏe, còn 7 ngày"; footer và nhãn gợi ý dùng dấu phẩy |
| 39a disabled chỉ bằng opacity | `.button:disabled` có nền, chữ, viền riêng và `cursor: not-allowed`; nhấn nút dùng `translateY(1px)` thay vì giảm opacity |
| 34 `100vw`, tràn ngang | Toast/lỗi dùng `100%` của khung cố định; panel thông báo trên mobile neo theo topbar; `overflow-x: clip` trên `html` và `body` |
| 29 kính mờ | Bỏ `backdrop-filter` ở topbar/bottom nav (đã có nền đặc) |
| 7a, 48, 20 | Hết `#fff` thuần và literal màu/font (kể cả nút cài PWA `bg-[#7962AB]`); stamp ở đầu `globals.css`, `welcome.module.css` trỏ về stamp đó |
| F6, F24 | Số thống kê dùng `tabular-nums`; modal và toast chỉ dùng bóng, không viền mảnh dưới bóng lớn |

Miễn trừ có ghi lý do trong stamp đầu `globals.css`: F4, F5, F7 (ô icon tô màu, công thức thẻ chung là bố cục hiện có, đổi chúng là thiết kế lại chứ không phải polish).

### 5. Skeleton khi tải

`src/components/ui/loading-skeleton.tsx` dùng cho `(app)/loading.tsx` và trạng thái chờ ở chi tiết sự kiện: khung tiêu đề + lưới thẻ (hoặc khối ảnh + dòng chữ cho chi tiết), giữ nguyên câu "Đang mở cuốn sổ yêu thương…"/"Đang mở câu chuyện…" trong `role="status"`. Chỉ animate `opacity`, tắt khi reduced motion.

### 6. Tương phản và cỡ chữ

Đo trên trang thật (21 trạng thái demo × 390/1440px): mỗi phần tử có chữ riêng, màu chữ so với nền đã ghép lớp của các phần tử cha.

- Các lớp sửa màu cũ trong `ui-review.css` chỉ áp dụng trong `.app-shell`. Dialog form sự kiện, trang 404 và một số chỗ nằm ngoài nó nên vẫn dùng màu nhạt gốc. Sửa ở lớp gốc: `.form-optional` (2,2:1), checkbox nhắc nhở (2,6:1), tiêu đề và đoạn văn của `.empty-state` (2,8:1), tiêu đề banner chờ bé chào đời (3,4:1), chữ cái avatar bé (4,4:1).
- 23 khai báo cỡ chữ 7–11px trong media query của lớp gốc (ô ngày `TH12` 7px, "Bỏ qua" 9px, ngày âm lịch, ngày trên timeline, nút form trên mobile 11px…) chuyển về `--text-caption` (12px) và `--text-label` (14px cho nút).

### Câu chữ đã đổi

| Trước | Sau |
| --- | --- |
| `KHÔNG GIAN GIA ĐÌNH` | Không gian gia đình |
| `• HÀNH TRÌNH CỦA BÉ AN` (nhãn hero) | (bỏ) |
| `CỘT MỐC YÊU THƯƠNG` (nhãn trên tên cột mốc) | (bỏ) |
| `• Riêng tư & yêu thương` (topbar desktop) | (bỏ) |
| `Còn 7 ngày · Sức khỏe` | Sức khỏe, còn 7 ngày |
| `GÓC NHỎ AN TOÀN` | Góc nhỏ an toàn |
| `Sắp đến rồi ✧` | Sắp đến rồi |
| `Bản trải nghiệm · Lưu trên trình duyệt` | Bản trải nghiệm, lưu trên trình duyệt |
| `Không gian gia đình · Đã đăng nhập` | Không gian gia đình, đã đăng nhập |
| `Gợi ý tự động · Chưa xác nhận` | Gợi ý tự động, chưa xác nhận |

### 7. Tách CSS theo khu vực (không đổi giao diện)

`src/app/globals.css` giờ chỉ là file vào: Tailwind rồi 12 file trong `src/styles/` theo thứ tự cascade, phần dùng chung trước, màn hình sau: `base`, `shell`, `components`, `states`, `forms`, `dialog`, `home`, `timeline`, `events`, `profile`, `settings`, `auth`. `ui-review.css` bị xóa; quy tắc của nó được gộp vào rule gốc cùng selector ở đúng khu vực.

Đổi thứ tự rule có thể đổi kết quả cascade, nên mỗi lần dời hay gộp đều qua một mô hình kiểm tra: hai rule chỉ được đổi chỗ khi không thể cùng đặt một thuộc tính (tính theo longhand) với giá trị khác nhau, cùng độ ưu tiên selector, trong cùng khoảng media, trên cùng một phần tử. "Cùng phần tử" được xác định bằng tổ hợp class thực có trong JSX (kể cả class truyền qua prop của component) và bằng phần tử khớp thực tế khi chạy 20 trạng thái demo; selector chỉ có ở trang server (tài khoản, gia đình) được xét bảo thủ theo file nguồn. 238 ràng buộc thứ tự được giữ, 575 khai báo được gộp.

Phép kiểm này tìm ra 10 chỗ một rule chung đứng sau và ghi đè một rule riêng cùng độ ưu tiên. Cách xử lý: 2 màu nhạt còn sót ngoài `.app-shell` (đoạn văn trực tiếp trong dialog, gợi ý dưới ô tải ảnh) đổi sang `--color-muted`; màu chết ở tiêu đề `.empty-state` bị xóa (gỡ 2 ràng buộc h2/h3); 2 khai báo `outline` chết bị xóa; `.settings-card .form-help` chuyển sang `forms.css`, ngay trước `.app-shell .form-help`; 3 biến thể (`account-card`, `family-card`, `.account-session p`) nằm trong `auth.css`, sau `auth-card`. Oracle computed style sau khi tách: không có khác biệt hiển thị ở 20 trạng thái × 5 độ rộng, kể cả trạng thái focus.

`!important` còn 3, đều ở reset reduced motion: 3 cái bỏ được vì không có rule cạnh tranh, 2 cái thay bằng selector cụ thể hơn (`.milestone-row .milestone-lunar-date`, `.upcoming-panel .upcoming-event`), khối reduced motion trùng được gộp.

Stamp Hallmark chuyển lên đầu `src/styles/base.css`; các file CSS khác có dòng trỏ về đó.

### 8. Ba breakpoint và thang khoảng cách 4px (đổi giao diện có chủ đích)

- Mốc 520 → 639, 1050 và 1250 → 1199, 1280 → 1200. Những thay đổi thấy được: ở 521–639px các trang dùng bố cục điện thoại (ví dụ hàng cột mốc đưa nút xuống dưới như ở 390px); ở 1051–1199px bố cục rail thu gọn của tablet áp dụng tới 1199px.
- Mốc 359px bỏ hẳn: các giá trị riêng cho điện thoại rất hẹp chuyển thành `clamp()` trong khối ≤767px, bằng giá trị cũ ở 320px và bằng giá trị điện thoại từ 360px (padding hero và thẻ form, gap, cỡ tiêu đề hero, bề rộng polaroid). Cỡ chữ 11px của bottom nav ở 320px bị bỏ để giữ sàn 12px.
- Lưới "Kỷ niệm gần đây" không còn breakpoint: `repeat(auto-fill, minmax(min(100%, 16rem), 1fr))` cho 2 cột khi cột nội dung hẹp và 3 cột khi đủ chỗ. Dời mốc 3 cột về 1200px làm thẻ quá chật ở 1240px nên đã đổi sang cách này.
- Ô tìm kiếm timeline: khi toolbar xếp dọc (≤1199px), `flex-basis: 200px` biến thành chiều cao 200px. Lỗi này có sẵn ở 768–1050px, nay sửa bằng `flex-basis: auto`.
- 137 giá trị padding/margin/gap lệch thang được làm tròn về bội số 4 (giá trị ở giữa làm tròn về bội số 8), dùng `--space-*` khi trùng token. Không giá trị nào đổi quá 2px.

Kiểm bằng ảnh trước/sau ở 8 độ rộng (320, 390, 560, 768, 1024, 1100, 1240, 1440) cho 20 trạng thái và kiểm tra tự động không có tràn ngang mới.

## Ngoài kế hoạch ban đầu

- Sửa tương phản ở lớp gốc và bỏ 3 nhãn mở đầu (Hallmark 54 là lỗi floor, không miễn trừ được).
- Lưới "Kỷ niệm gần đây" tự co giãn thay vì theo breakpoint, và sửa ô tìm kiếm timeline cao 200px ở 768–1199px (lỗi có sẵn).
- Tách CSS và gom breakpoint ban đầu được hoãn ở lượt 1; lượt 2 đã làm xong cả hai.

## Kiểm chứng

Chạy trên bản sao cô lập (không có file `.env`), `MORY_DATA_MODE=demo`, ngày 16/12/2026.

| Kiểm tra | Kết quả |
| --- | --- |
| `tsc --noEmit` | Đạt |
| `eslint src tests` | Đạt |
| `vitest run` | 19 file, 124 test đạt (thêm `tests/unit/loading-skeleton.test.ts`) |
| Playwright Chromium (26 test) | 24–25 đạt, 1 bỏ qua. `journey.spec.ts:354` (đổi ngày lễ thôi nôi rồi mở từ timeline) chập chờn: chạy lặp 4 lần thì qua 1 lần, và cũng lỗi trên `main` `eb7bf03`. Test chuyển sang `/timeline` mà không chờ dialog lưu xong, nên đây là lỗi của test có sẵn, không do nhánh này. |
| `next build` | Biên dịch, TypeScript, prerender đạt. Lệnh kết thúc với mã 1 vì Next.js 16.4.2 dừng ở cảnh báo lỗ hổng bảo mật của chính phiên bản này (cũng xảy ra trên `main`). |
| Oracle computed style | Cắt tỉa CSS và tách `views.tsx`: 0 khác biệt so với `main` sau khi khôi phục 1 khai báo. Tách CSS theo khu vực và bỏ `!important`: 0 khác biệt hiển thị (kể cả focus). Các khác biệt còn lại (token, Hallmark, breakpoint, khoảng cách) là có chủ đích, đã nêu ở trên. |
| Bố cục ở 8 độ rộng (320–1440) | Không có phần tử tràn ngang mới so với trước bước breakpoint/khoảng cách. |
| Hallmark sloplint | Xem bảng đầu file. 5 WARN 49 còn lại là nút/thẻ có nhãn hai dòng cố ý xuống dòng. Chỉ CSS: 0 FAIL, 0 WARN. |
| Tương phản, cỡ chữ | Xem bảng đầu file. |
