import { createElement, type ChangeEvent, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PhotoPickerInput } from "@/components/ui/photo-picker-input";

type InputElement = ReactElement<{ onChange: (event: ChangeEvent<HTMLInputElement>) => void }>;
const change = (files: File[]) => {
  const input = { files, value: "C:\\fakepath\\photo.jpg" };
  return { input, event: { currentTarget: input } as unknown as ChangeEvent<HTMLInputElement> };
};

describe("PhotoPickerInput", () => {
  it("asks for the photo library: image/* only, never capture", () => {
    const html = renderToStaticMarkup(createElement(PhotoPickerInput, { onFilesSelected: () => {}, multiple: true, disabled: true }));
    expect(html).toContain('type="file"');
    expect(html).toContain('accept="image/*"');
    expect(html).toContain("multiple");
    expect(html).toContain("disabled");
    expect(html).not.toContain("capture");
  });

  it("passes the chosen files on and clears the value so the same photo can be picked again", () => {
    const onFilesSelected = vi.fn();
    const element = PhotoPickerInput({ onFilesSelected }) as InputElement;
    const photos = [new File(["a"], "a.jpg", { type: "image/jpeg" }), new File(["b"], "b.png", { type: "image/png" })];
    const { input, event } = change(photos);
    element.props.onChange(event);
    expect(onFilesSelected).toHaveBeenCalledWith(photos);
    expect(input.value).toBe("");
  });

  it("does nothing when the picker is cancelled", () => {
    const onFilesSelected = vi.fn();
    const element = PhotoPickerInput({ onFilesSelected }) as InputElement;
    element.props.onChange(change([]).event);
    expect(onFilesSelected).not.toHaveBeenCalled();
  });
});
