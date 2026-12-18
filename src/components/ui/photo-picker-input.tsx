"use client";
import type { InputHTMLAttributes } from "react";

type PhotoPickerInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "accept" | "capture" | "onChange" | "value" | "defaultValue"
> & {
  /** Receives the chosen files; never called when the picker is cancelled. */
  onFilesSelected: (files: File[]) => void;
};

/**
 * File input that opens the phone's photo library.
 *
 * - `accept="image/*"` is what makes Android Chrome hand off to the system
 *   Photo Picker (device photos plus Google Photos) and iOS show the Photo
 *   Library. Listing MIME types can send some Android builds to a file
 *   manager instead, so formats are validated after selection.
 * - `capture` is never set: it opens the camera and skips the library.
 * - The value is cleared on every change so picking the same photo again
 *   still fires.
 *
 * Render it inside a visible control (a label styled as a button) and hide
 * it visually there; do not use `display: none`.
 */
export function PhotoPickerInput({ onFilesSelected, ...props }: PhotoPickerInputProps) {
  return (
    <input
      {...props}
      type="file"
      accept="image/*"
      onChange={(event) => {
        const input = event.currentTarget;
        const files = Array.from(input.files ?? []);
        input.value = "";
        if (files.length > 0) onFilesSelected(files);
      }}
    />
  );
}
