# Mory · Tối ưu giao diện (vòng 4)

Nhánh `feature/ui-optimization`, từ `main` `eb7bf03`. [Kế hoạch](PLAN.md) · [So sánh trước/sau](comparison.html) (mở file local trong trình duyệt) · ảnh [trước](before/) / [sau](after/) ở 390px và 1440px.

Không thiết kế lại: giữ tím `#7962AB`, nền giấy ấm, font hệ thống tiếng Việt, rail/bottom nav, route, handler, schema, quyền truy cập. Hallmark ở mức **polish**; phần CSS là refactor kỹ thuật được kiểm chứng bằng máy.

## Kết quả chính

| Hạng mục | Trước | Sau |
| --- | --- | --- |
| `globals.css` | 3808 dòng, 2120 khai báo | 1883 dòng, 1037 khai báo |
| `ui-review.css` | 532 dòng, 1189 khai báo | 520 dòng, 1133 khai báo |
| Literal màu ngoài token (hex/rgb/white) | 273 | 0 |
| `!important` (3 file CSS) | 13 | 10 (3 thuộc reduced motion) |
| Hallmark `sloplint --scope app`, 3 file CSS | 293 FAIL · 272 REFLEX · 29 WARN | 0 FAIL · 0 REFLEX · 0 WARN · 4 DISMISSED · 102 NOTE (24b) |
| Hallmark `sloplint --scope app`, `tokens.css` + `src/` | 313 FAIL · 295 REFLEX · 34 WARN | 0 FAIL · 0 REFLEX · 5 WARN · 4 DISMISSED · 102 NOTE |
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

## Điều chỉnh so với kế hoạch

- **Không giãn lại khoảng cách theo thang 4px và không gom breakpoint.** Hallmark quy định polish không được re-space một giao diện được yêu cầu giữ nguyên bố cục; 104 vị trí lệch thang được ghi nhận dưới dạng NOTE. Gom breakpoint cũng đổi bố cục ở các độ rộng cụ thể nên để lại cho một vòng restyle riêng.
- **Không tách CSS thành file theo khu vực.** Thứ tự cascade giữa `globals.css` và `ui-review.css` vẫn quyết định nhiều giá trị; tách theo khu vực đồng nghĩa với đổi thứ tự rule, cần thêm một vòng oracle cho mỗi lần di chuyển. Sau khi cắt tỉa, việc này đã nhỏ hơn nhiều và nên làm ở PR sau.

- **Ngoài kế hoạch ban đầu nhưng cùng mục tiêu:** sửa tương phản ở lớp gốc và bỏ 3 nhãn mở đầu (Hallmark 54 là lỗi floor, không miễn trừ được).

## Kiểm chứng

Chạy trên bản sao cô lập (không có file `.env`), `MORY_DATA_MODE=demo`, ngày 16/12/2026.

| Kiểm tra | Kết quả |
| --- | --- |
| `tsc --noEmit` | Đạt |
| `eslint src tests` | Đạt |
| `vitest run` | 19 file, 124 test đạt (thêm `tests/unit/loading-skeleton.test.ts`) |
| Playwright Chromium (26 test) | 24 đạt, 1 bỏ qua, 1 lỗi: `journey.spec.ts:354` (đổi ngày lễ thôi nôi rồi mở từ timeline). Test này cũng lỗi y hệt trên `main` `eb7bf03` với cùng dữ liệu demo, không do nhánh này gây ra. |
| `next build` | Biên dịch, TypeScript, prerender đạt. Lệnh kết thúc với mã 1 vì Next.js 16.4.2 dừng ở cảnh báo lỗ hổng bảo mật của chính phiên bản này (cũng xảy ra trên `main`). |
| Oracle computed style | Refactor CSS và tách `views.tsx`: 0 khác biệt so với `main` sau khi khôi phục 1 khai báo. Các khác biệt còn lại sau bước token/Hallmark là có chủ đích (màu, chữ, cỡ chữ đã nêu ở trên). |
| Hallmark sloplint | Xem bảng đầu file. 5 WARN 49 còn lại là nút/thẻ có nhãn hai dòng cố ý xuống dòng. |
| Tương phản, cỡ chữ | Xem bảng đầu file. |
