/**
 * A stored image that can be selected or edited.
 *
 * The URL points to our authenticated image delivery API.
 */
export interface ImageItem {
  id: string;
  prompt: string;
  url: string;
}

/**
 * An editing operation stored in the database.
 *
 * Each successful operation links a source image
 * to a separate output image.
 */
export interface EditItem {
  id: string;
  sourceImageId: string;
  outputImageId: string | null;
  prompt: string;
  status: string;
}

/**
 * Initial data provided by the protected Server Component.
 */
export interface ImageEditorProps {
  initialImages: ImageItem[];
  initialEdits: EditItem[];
}

/**
 * Response returned by POST /api/images/edit.
 */
export interface ImageEditResponse {
  editId: string;
  sourceImageId: string;
  image: {
    id: string;
    url: string;
  };
  status: "COMPLETED";
}

// Represents only states observable by the current frontend.
export type ImageOperation =
  | { stage: "idle" }
  | {
      stage: "uploading";
      percentage: number | null;
    }
  | { stage: "registering" }
  | { stage: "editing" }
  | {
      stage: "completed";
      message: string;
    }
  | {
      stage: "failed";
      message: string;
      retryable: boolean;
    };
