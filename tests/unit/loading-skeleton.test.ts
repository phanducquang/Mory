import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

describe("LoadingSkeleton", () => {
  it("announces the existing loading message and hides the placeholder shapes", () => {
    const html = renderToStaticMarkup(createElement(LoadingSkeleton, { message: "Đang mở cuốn sổ yêu thương…" }));
    expect(html).toContain('role="status"');
    expect(html).toContain("Đang mở cuốn sổ yêu thương…");
    expect(html.match(/skeleton-card/g)).toHaveLength(3);
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2);
  });

  it("uses a single media block for the event detail variant", () => {
    const html = renderToStaticMarkup(createElement(LoadingSkeleton, { message: "Đang mở câu chuyện…", variant: "detail" }));
    expect(html).toContain("is-detail");
    expect(html).toContain("skeleton-detail");
    expect(html).not.toContain("skeleton-card");
  });
});
