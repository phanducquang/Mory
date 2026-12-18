"use client";
import { useId, useState } from "react";
import { useJourney } from "@/features/app/journey-provider";
import { ImagePlus, ImageOff } from "lucide-react";
import { EventPhotoGallery } from "./event-photo-gallery";
import { PhotoPickerInput } from "@/components/ui/photo-picker-input";

const MAX_EVENT_PHOTOS = 12;
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const SUPPORTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Client-side precheck; the server verifies the content again. */
function photoProblem(file: File) {
  if (!file.size || file.size > MAX_PHOTO_BYTES) return "Chọn ảnh có dung lượng từ 1 byte đến 8 MB.";
  if (file.type && !SUPPORTED_TYPES.includes(file.type)) return "Định dạng ảnh chưa được hỗ trợ. Hãy chọn JPEG, PNG, WebP hoặc AVIF tĩnh. Nếu là ảnh HEIC/HEIF, hãy chuyển sang JPEG trước khi tải lên.";
  return "";
}

export function AccountMediaManager({ purpose, targetId, images, eventTitle = "Kỷ niệm" }: { purpose: "event" | "avatar"; targetId: string; images: string[]; eventTitle?: string }) {
  const { mediaEnabled, canWrite, refreshMedia } = useJourney();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const inputId = useId();
  if (!mediaEnabled) return null;
  async function send(url: string, options: RequestInit) {
    const response = await fetch(url, options);
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      throw new Error(result?.error ?? "Chưa thể lưu ảnh. Vui lòng thử lại.");
    }
  }
  const refresh = () => refreshMedia?.(purpose === "event" ? targetId : undefined);
  async function remove(url: string) {
    setBusy(true); setError(""); setMessage("");
    try { await send(url, { method: "DELETE" }); await refresh(); setMessage("Đã xóa ảnh."); }
    catch (err) { setError(err instanceof Error ? err.message : "Chưa thể xóa ảnh."); }
    finally { setBusy(false); }
  }
  const remaining = purpose === "event" ? MAX_EVENT_PHOTOS - images.length : 1;
  // Event photos accept several files per pick; they upload one by one so a
  // failure keeps the photos already saved and says how many made it.
  async function upload(files: File[]) {
    setError(""); setMessage("");
    if (files.length > remaining) { setError(`Mỗi kỷ niệm có tối đa ${MAX_EVENT_PHOTOS} ảnh. Bạn chỉ còn thêm được ${remaining} ảnh.`); return; }
    const problem = files.map(photoProblem).find(Boolean);
    if (problem) { setError(problem); return; }
    setBusy(true);
    let saved = 0;
    try {
      for (const file of files) {
        await send(`/api/media/${purpose}/${targetId}`, { method: "POST", headers: { "Content-Type": file.type }, body: file });
        saved += 1;
      }
      setMessage(saved > 1 ? `Đã lưu ${saved} ảnh riêng tư cho gia đình.` : "Đã lưu ảnh riêng tư cho gia đình.");
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Chưa thể lưu ảnh.";
      setError(saved ? `Đã lưu ${saved}/${files.length} ảnh. ${reason}` : reason);
    } finally {
      if (saved) await refresh()?.catch(() => setError("Ảnh đã được lưu nhưng chưa tải lại được. Hãy tải lại trang."));
      setBusy(false);
    }
  }
  const pickerDisabled = busy || remaining <= 0;
  const picker = (label: string) => <label className={`photo-upload-control${pickerDisabled ? " is-disabled" : ""}`} htmlFor={inputId}>
    <ImagePlus size={18} aria-hidden="true" /><span>{label}</span>
    <PhotoPickerInput id={inputId} multiple={purpose === "event"} disabled={pickerDisabled} onFilesSelected={(files) => { void upload(files); }} />
  </label>;
  const help = <p className="form-help media-help">Chỉ thành viên gia đình được xem. JPEG, PNG, WebP hoặc AVIF tĩnh, tối đa 8 MB/ảnh. Ảnh được tối ưu và bỏ metadata, gồm vị trí GPS.</p>;
  return <section className={`settings-card media-manager${purpose === "event" ? " event-media-manager" : ""}`} aria-label={purpose === "event" ? "Ảnh của kỷ niệm" : "Ảnh đại diện của bé"}>
    <div className="media-heading">
      <h2>{purpose === "event" ? `Ảnh của kỷ niệm (${images.length}/${MAX_EVENT_PHOTOS})` : "Ảnh đại diện của bé"}</h2>
      {purpose === "event" && canWrite && picker("Thêm ảnh")}
    </div>
    {purpose === "event" && (images.length ? <EventPhotoGallery images={images} title={eventTitle} busy={busy} onRemove={canWrite ? url => { void remove(url); } : undefined} /> : <div className="photo-empty"><ImageOff size={32} aria-hidden="true" /><strong>Chưa có ảnh cho kỷ niệm này</strong><span>{canWrite ? "Thêm một khoảnh khắc để câu chuyện trọn vẹn hơn." : "Ảnh gia đình lưu sẽ xuất hiện tại đây."}</span></div>)}
    {help}
    {purpose === "avatar" && canWrite && <div className="media-actions">
      {picker(images.length ? "Thay ảnh đại diện" : "Thêm ảnh")}
      {images.map(url => <button key={url} className="button button-secondary" disabled={busy} onClick={() => { void remove(url); }}>Xóa ảnh đại diện</button>)}
    </div>}
    {busy && <p role="status">Đang xử lý ảnh…</p>}
    {message && <p role="status">{message}</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </section>;
}
