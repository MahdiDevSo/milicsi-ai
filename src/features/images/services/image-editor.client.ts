import { z } from "zod";

import {
  imageEditResponseSchema,
  imageItemSchema,
} from "../schemas/image-editor.schema";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

// Validate the image deletion response.
const deleteResponseSchema = z.object({
  status: z.enum(["DELETED", "PENDING_CLEANUP"]),
});

const pendingEditSchema = z.object({
  editId: z.string().uuid(),
  status: z.enum(["PENDING", "PROCESSING", "FAILED"]),
});

export type EditSubmissionResult =
  | z.infer<typeof imageEditResponseSchema>
  | z.infer<typeof pendingEditSchema>;

// Represent an image deletion dependency conflict.
export class ImageDeleteConflictError extends Error {
  constructor() {
    super("This image is used by another edit.");
    this.name = "ImageDeleteConflictError";
  }
}

// Categorize errors without exposing provider internals.
export class ImageRequestError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ImageRequestError";
  }
}

function getHttpError(status: number): ImageRequestError {
  if (status === 401) {
    return new ImageRequestError(
      "Your session has expired. Please sign in again.",
      status,
    );
  }

  if (status === 403) {
    return new ImageRequestError("This operation is not permitted.", status);
  }

  if (status === 413) {
    return new ImageRequestError(
      "Image exceeds the allowed upload size.",
      status,
    );
  }

  if (status === 415) {
    return new ImageRequestError(
      "Please select a supported image format.",
      status,
    );
  }

  if (status === 429) {
    return new ImageRequestError(
      "Too many requests. Please try again later.",
      status,
    );
  }

  if (status === 404) {
    return new ImageRequestError("The selected image is unavailable.", status);
  }

  return new ImageRequestError(
    "The operation could not be completed. Please check your history before retrying.",
    status,
  );
}

function parseUploadResponse(value: unknown) {
  try {
    return imageItemSchema.parse(value);
  } catch {
    throw new ImageRequestError("The upload response was invalid.");
  }
}

/**
 * Detect the actual image format from its file signature.
 *
 * Browser MIME types and file extensions may be incorrect.
 * The server remains responsible for independent validation.
 */
async function detectUploadImageType(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  // PNG signature.
  if (
    bytes.length >= 8 &&
    bytes[0] === 137 &&
    bytes[1] === 80 &&
    bytes[2] === 78 &&
    bytes[3] === 71 &&
    bytes[4] === 13 &&
    bytes[5] === 10 &&
    bytes[6] === 26 &&
    bytes[7] === 10
  ) {
    return "image/png" as const;
  }

  // JPEG signature.
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg" as const;
  }

  // WebP signature.
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP"
  ) {
    return "image/webp" as const;
  }

  throw new ImageRequestError("Please select a supported image format.", 415);
}

/**
 * Upload raw image bytes with measured network progress.
 *
 * The server independently validates every uploaded file.
 */
export async function uploadEditorImage(
  file: File,
  onProgress?: (percentage: number | null) => void,
) {
  // Validate the file size before reading its signature.
  if (file.size === 0) {
    throw new ImageRequestError("Invalid image file.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw getHttpError(413);
  }

  // Detect the actual MIME type instead of trusting file.type.
  const mimeType = await detectUploadImageType(file);

  if (!ALLOWED_TYPES.has(mimeType)) {
    throw getHttpError(415);
  }

  return new Promise<ReturnType<typeof imageItemSchema.parse>>(
    (resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.open("POST", "/api/images/upload");

      xhr.setRequestHeader("Content-Type", mimeType);

      xhr.responseType = "text";
      xhr.timeout = 60_000;

      xhr.upload.addEventListener("progress", (event) => {
        if (!event.lengthComputable || event.total === 0) {
          onProgress?.(null);
          return;
        }

        onProgress?.(
          Math.min(100, Math.round((event.loaded / event.total) * 100)),
        );
      });

      xhr.addEventListener("load", () => {
        if (xhr.status < 200 || xhr.status >= 300) {
          reject(getHttpError(xhr.status));
          return;
        }

        try {
          const data: unknown = JSON.parse(xhr.responseText);
          resolve(parseUploadResponse(data));
        } catch {
          reject(new ImageRequestError("The upload response was invalid."));
        }
      });

      xhr.addEventListener("error", () => {
        reject(
          new ImageRequestError(
            "Network error. Check your connection and image history before retrying.",
          ),
        );
      });

      xhr.addEventListener("timeout", () => {
        reject(
          new ImageRequestError(
            "Upload response timed out. Check your gallery before uploading again.",
          ),
        );
      });

      xhr.addEventListener("abort", () => {
        reject(new ImageRequestError("Upload cancelled."));
      });

      xhr.send(file);
    },
  );
}

/**
 * Submit an edit exactly once for a given request key.
 */
export async function requestImageEdit(input: {
  sourceImageId: string;
  prompt: string;
  requestKey: string;
}): Promise<EditSubmissionResult> {
  let response: Response;

  try {
    response = await fetch("/api/images/edit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    throw new Error("Connection lost. Check edit history before retrying.");
  }

  if (!response.ok) {
    throw new Error(`Unable to submit image edit (HTTP ${response.status}).`);
  }

  const data: unknown = await response.json();

  if (response.status === 202) {
    return pendingEditSchema.parse(data);
  }

  return imageEditResponseSchema.parse(data);
}

/**
 * Delete a selected image through the protected API.
 *
 * The server determines whether removal is allowed.
 */
export async function deleteEditorImage(imageId: string) {
  const response = await fetch(`/api/images/${encodeURIComponent(imageId)}`, {
    method: "DELETE",
    cache: "no-store",
  });

  if (response.status === 409) {
    throw new ImageDeleteConflictError();
  }

  if (!response.ok) {
    throw new Error("Unable to delete image.");
  }

  const data: unknown = await response.json();

  return deleteResponseSchema.parse(data);
}
