import type { ReactNode } from "react";

import {
  ArrowUp,
  Check,
  Download,
  ImagePlus,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  Plus,
  SlidersHorizontal,
  Sparkles,
  WandSparkles,
} from "lucide-react";

export type PreviewType = "chat" | "images" | "editor";

/**
 * Shared preview colors.
 *
 * Light mode follows the real Milicsi AI white workspace.
 * Dark mode preserves the original navy workspace.
 */
const UI = {
  app: "bg-white text-[#1E2E3E] dark:bg-[#0F1722] dark:text-white",
  sidebar: "bg-[#F8FAFC] text-[#1E2E3E] dark:bg-[#1A2835] dark:text-white",
  surface: "bg-white dark:bg-[#1B2A38]",
  raised: "bg-[#F1F5F9] dark:bg-[#293B4D]",
  border: "border-[#E2E8F0] dark:border-white/10",
  muted: "text-[#64748B] dark:text-[#A9B7C5]",
  subtle: "text-[#475569] dark:text-[#C4D0DA]",
} as const;

function PreviewFrame({ children }: { children: ReactNode }) {
  return (
    <div
      className={`w-full min-w-0 overflow-hidden rounded-xl border ${UI.border} ${UI.app}`}
    >
      <div
        className={`flex h-10 items-center justify-between gap-2 border-b px-3 sm:px-4 ${UI.border}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-brand-green/15 text-[10px] font-bold text-[#397322] dark:text-brand-green">
            M
          </span>

          <span className="truncate text-[11px] font-semibold">Milicsi AI</span>
        </div>

        <span className={`shrink-0 text-[9px] ${UI.muted}`}>
          Workspace preview
        </span>
      </div>

      {children}
    </div>
  );
}

function PreviewSidebar({ active }: { active: PreviewType }) {
  const navigation = [
    {
      id: "chat",
      label: "New chat",
      icon: Plus,
    },
    {
      id: "images",
      label: "Create images",
      icon: ImagePlus,
    },
    {
      id: "editor",
      label: "Image Editor",
      icon: WandSparkles,
    },
  ] as const;

  return (
    <aside
      className={`hidden w-[112px] shrink-0 flex-col border-r p-2.5 sm:flex lg:w-[142px] ${UI.border} ${UI.sidebar}`}
    >
      <div className="flex items-center justify-between px-1 pb-4">
        <span className="truncate text-[10px] font-semibold">Milicsi AI</span>

        <PanelLeftClose size={12} className={UI.muted} aria-hidden="true" />
      </div>

      <div className="space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;

          return (
            <div
              key={item.id}
              className={`flex items-center gap-2 rounded-md px-2 py-2 text-[9px] font-medium ${
                isActive && item.id === "chat"
                  ? "bg-brand-green text-brand-navy"
                  : isActive
                    ? "bg-[#E8EDF2] text-[#1E2E3E] dark:bg-[#2A3D4E] dark:text-white"
                    : "text-[#526171] dark:text-[#B8C4D0]"
              }`}
            >
              <Icon size={12} className="shrink-0" aria-hidden="true" />

              <span className="truncate">{item.label}</span>
            </div>
          );
        })}
      </div>

      <div className={`mt-5 border-t pt-3 ${UI.border}`}>
        <p
          className={`px-1 text-[8px] font-semibold uppercase tracking-wide ${UI.muted}`}
        >
          Conversations
        </p>

        {["History of Somalia", "Project planning"].map(
          (conversation, index) => (
            <div
              key={conversation}
              className={`mt-2 flex items-center gap-1.5 rounded px-1.5 py-1.5 ${
                index === 0 && active === "chat"
                  ? "bg-[#E8EDF2] dark:bg-[#293D4D]"
                  : ""
              }`}
            >
              <MessageSquare
                size={11}
                className={`shrink-0 ${UI.muted}`}
                aria-hidden="true"
              />

              <span className={`truncate text-[9px] ${UI.subtle}`}>
                {conversation}
              </span>
            </div>
          ),
        )}
      </div>

      <div className={`mt-auto border-t pt-3 ${UI.border}`}>
        <div className="flex items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-brand-green/40 text-[10px] text-[#397322] dark:text-brand-green">
            M
          </span>

          <span className="truncate text-[9px] font-medium">Milicsi AI</span>
        </div>
      </div>
    </aside>
  );
}

function WorkspaceHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div
      className={`flex min-h-11 min-w-0 items-center justify-between gap-2 border-b px-3 py-2 sm:px-4 ${UI.border}`}
    >
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold">{title}</p>

        {subtitle && (
          <p className={`mt-0.5 truncate text-[9px] ${UI.muted}`}>{subtitle}</p>
        )}
      </div>

      <MoreHorizontal
        size={15}
        className={`shrink-0 ${UI.muted}`}
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * Chat interface.
 * Light mode is based on the supplied white chat screenshot.
 */
export function ChatPreview() {
  return (
    <PreviewFrame>
      <div className="flex h-[330px] min-w-0 sm:h-[350px]">
        <PreviewSidebar active="chat" />

        <div className={`flex min-w-0 flex-1 flex-col ${UI.app}`}>
          <WorkspaceHeading
            title="AI Chat"
            subtitle="Your intelligent workspace"
          />

          <div className="min-h-0 flex-1 overflow-hidden px-3 py-3 sm:px-5">
            {/* User message */}
            <div
              className={`ml-auto max-w-[90%] rounded-xl px-3 py-2.5 sm:max-w-[80%] ${UI.raised}`}
            >
              <p className="text-[10px] leading-[1.7]">
                Explain the history of Somalia, including important events and
                cultural developments.
              </p>
            </div>

            {/* Assistant response */}
            <div className="mt-4 flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-brand-green/15">
                <Sparkles
                  size={13}
                  className="text-[#397322] dark:text-brand-green"
                  aria-hidden="true"
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] leading-[1.7]">
                  Here&apos;s an overview of Somalia&apos;s history, from
                  ancient civilizations to independence.
                </p>

                <h3 className="mt-3 text-[11px] font-semibold">
                  Ancient Civilizations
                </h3>

                <p className={`mt-1.5 text-[9px] leading-[1.7] ${UI.subtle}`}>
                  Somalia has a long history of trade and cultural exchange
                  across the Horn of Africa.
                </p>

                <h3 className="mt-3 text-[11px] font-semibold">
                  Medieval Sultanates
                </h3>

                <div className="mt-2 space-y-2">
                  {[
                    "Sultanate of Ifat",
                    "Adal Sultanate",
                    "Trade along the Indian Ocean",
                  ].map((item) => (
                    <div
                      key={item}
                      className={`flex items-start gap-2 text-[9px] ${UI.subtle}`}
                    >
                      <span className="mt-1 size-1 shrink-0 rounded-full bg-brand-green" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Composer */}
          <div className="px-3 pb-3 sm:px-5">
            <div
              className={`rounded-lg border p-2.5 ${UI.border} ${UI.surface}`}
            >
              <p className={`text-[10px] ${UI.muted}`}>
                Ask Milicsi anything...
              </p>

              <div className="mt-3 flex items-center justify-between">
                <span className={`text-[9px] ${UI.muted}`}>0/4000</span>

                <span className="flex size-6 items-center justify-center rounded-full bg-brand-green text-brand-navy">
                  <ArrowUp size={13} aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

const imageItems = [
  {
    id: "portrait",
    label: "Portrait",
    color: "from-[#172C3A] via-[#667A80] to-[#293E44]",
    type: "portrait",
  },
  {
    id: "city",
    label: "Modern city",
    color: "from-[#496C92] via-[#E1A77B] to-[#304E5A]",
    type: "city",
  },
  {
    id: "studio",
    label: "Studio portrait",
    color: "from-[#34383F] via-[#B79C7F] to-[#24323C]",
    type: "portrait",
  },
  {
    id: "architecture",
    label: "Architecture",
    color: "from-[#4E6382] via-[#C9AD88] to-[#435C63]",
    type: "city",
  },
] as const;

function ImageArtwork({ item }: { item: (typeof imageItems)[number] }) {
  return (
    <div
      className={`relative aspect-[4/5] w-full overflow-hidden bg-gradient-to-b ${item.color}`}
    >
      {item.type === "portrait" ? (
        <>
          <div className="absolute left-1/2 top-[22%] h-[22%] w-[27%] -translate-x-1/2 rounded-[45%] bg-[#C7A58B]" />

          <div className="absolute bottom-[-10%] left-1/2 h-[55%] w-[75%] -translate-x-1/2 rounded-t-[45%] bg-[#172531]" />
        </>
      ) : (
        <>
          <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[#293F4C]" />

          <div className="absolute bottom-0 left-[12%] h-[65%] w-[18%] bg-[#405669]" />

          <div className="absolute bottom-0 left-[36%] h-[78%] w-[20%] bg-[#344A60]" />

          <div className="absolute bottom-0 right-[12%] h-[53%] w-[22%] bg-[#526778]" />
        </>
      )}
    </div>
  );
}

function GalleryTile({ item }: { item: (typeof imageItems)[number] }) {
  return (
    <div
      className={`min-w-0 overflow-hidden rounded-lg border ${UI.border} ${UI.surface}`}
    >
      <div className="relative">
        <ImageArtwork item={item} />

        <span className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-[#101820]/90 text-white">
          <Download size={11} aria-hidden="true" />
        </span>
      </div>

      <p className={`truncate px-2 py-2 text-[9px] ${UI.subtle}`}>
        {item.label}
      </p>
    </div>
  );
}

/**
 * Image generation gallery.
 */
export function ImageGenerationPreview() {
  return (
    <PreviewFrame>
      <div className="flex h-[330px] min-w-0 sm:h-[350px]">
        <PreviewSidebar active="images" />

        <div className={`flex min-w-0 flex-1 flex-col ${UI.app}`}>
          <WorkspaceHeading
            title="Image Generation"
            subtitle="Create images with Milicsi AI"
          />

          <div className="min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImagePlus
                  size={15}
                  className="text-[#397322] dark:text-brand-green"
                  aria-hidden="true"
                />

                <span className="text-[11px] font-semibold">Your images</span>
              </div>

              <span
                className={`rounded-full px-2 py-1 text-[9px] ${UI.raised} ${UI.subtle}`}
              >
                15 images
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {imageItems.map((item) => (
                <GalleryTile key={item.id} item={item} />
              ))}
            </div>
          </div>

          {/* Image composer */}
          <div className="px-3 pb-3 sm:px-4">
            <div
              className={`rounded-lg border p-2.5 ${UI.border} ${UI.surface}`}
            >
              <p className={`text-[10px] ${UI.muted}`}>
                Describe the image you want to create...
              </p>

              <div
                className={`mt-3 flex items-center justify-between gap-2 border-t pt-2 ${UI.border}`}
              >
                <span
                  className={`flex items-center gap-1.5 text-[9px] font-medium ${UI.subtle}`}
                >
                  <ImagePlus size={11} aria-hidden="true" />
                  Create image
                </span>

                <span className="flex size-6 items-center justify-center rounded-full bg-brand-green text-brand-navy">
                  <ArrowUp size={13} aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

/**
 * Decorative before/after artwork.
 * The original portrait is not altered.
 */
function ComparisonCanvas() {
  return (
    <div className="relative mx-auto aspect-[4/5] h-full max-h-[175px] w-auto max-w-full overflow-hidden rounded-md bg-[#35485B]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#856C5C] via-[#48515B] to-[#172531]">
        <div className="absolute left-1/2 top-[18%] h-[24%] w-[31%] -translate-x-1/2 rounded-[45%] bg-[#C9A285]" />

        <div className="absolute bottom-[-7%] left-1/2 h-[62%] w-[78%] -translate-x-1/2 rounded-t-[45%] bg-[#1B2B38]" />
      </div>

      <div
        className="absolute inset-0 bg-gradient-to-b from-[#283B4D] via-[#4A5662] to-[#101820]"
        style={{ clipPath: "inset(0 0 0 50%)" }}
      >
        <div className="absolute left-1/2 top-[18%] h-[24%] w-[31%] -translate-x-1/2 rounded-[45%] bg-[#C9A285]" />

        <div className="absolute bottom-[-7%] left-1/2 h-[62%] w-[78%] -translate-x-1/2 rounded-t-[45%] bg-[#111D2A]" />
      </div>

      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-brand-green">
        <span className="absolute left-1/2 top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-green text-brand-navy">
          <SlidersHorizontal size={10} aria-hidden="true" />
        </span>
      </div>

      <span className="absolute bottom-1.5 left-1.5 rounded bg-[#101820]/80 px-1.5 py-1 text-[8px] text-white">
        Original
      </span>

      <span className="absolute bottom-1.5 right-1.5 rounded bg-[#101820]/80 px-1.5 py-1 text-[8px] text-white">
        Edited
      </span>
    </div>
  );
}

/**
 * Image editor.
 * Light mode uses white editing panels.
 */
export function ImageEditingPreview() {
  return (
    <PreviewFrame>
      <div className="flex h-[330px] min-w-0 sm:h-[350px]">
        <PreviewSidebar active="editor" />

        <div className={`flex min-w-0 flex-1 flex-col ${UI.app}`}>
          <WorkspaceHeading
            title="AI Image Editor"
            subtitle="Your original stays unchanged"
          />

          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_92px] gap-2 p-2 sm:grid-cols-[minmax(0,1fr)_140px] sm:gap-3 sm:p-3">
            {/* Comparison panel */}
            <div
              className={`flex min-w-0 flex-col overflow-hidden rounded-lg border p-2 ${UI.border} ${UI.surface}`}
            >
              <div
                className={`flex items-center justify-between gap-2 border-b pb-2 ${UI.border}`}
              >
                <span className="text-[10px] font-semibold">Compare</span>

                <span className={`text-[9px] ${UI.muted}`}>
                  Original / Edited
                </span>
              </div>

              <div className="flex min-h-0 flex-1 items-center justify-center py-2">
                <ComparisonCanvas />
              </div>

              <div
                className={`flex items-center justify-center gap-2 border-t pt-2 ${UI.border}`}
              >
                <span className={`text-[9px] ${UI.muted}`}>Edited</span>

                <div className="relative h-1 w-14 rounded-full bg-[#E2E8F0] dark:bg-white/20">
                  <div className="h-full w-1/2 rounded-full bg-brand-green" />

                  <span className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-green" />
                </div>

                <span className={`text-[9px] ${UI.muted}`}>Original</span>
              </div>
            </div>

            {/* Editor controls */}
            <div className="flex min-w-0 flex-col gap-2">
              <div
                className={`rounded-lg border p-2 ${UI.border} ${UI.surface}`}
              >
                <div className="flex items-center gap-1.5">
                  <ImagePlus
                    size={12}
                    className="text-[#397322] dark:text-brand-green"
                    aria-hidden="true"
                  />

                  <span className="text-[9px] font-semibold">Upload</span>
                </div>

                <p className={`mt-1.5 text-[8px] leading-3 ${UI.muted}`}>
                  Add an image
                </p>
              </div>

              <div
                className={`rounded-lg border p-2 ${UI.border} ${UI.surface}`}
              >
                <p className="text-[9px] font-semibold">Describe changes</p>

                <div className={`mt-2 rounded-md p-2 ${UI.raised}`}>
                  <p className={`text-[8px] leading-3 ${UI.subtle}`}>
                    Improve the lighting and background...
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-center gap-1 rounded-md bg-brand-green px-1.5 py-2 text-[9px] font-semibold text-brand-navy">
                  <WandSparkles size={11} aria-hidden="true" />
                  Generate
                </div>
              </div>

              <div
                className={`min-h-0 flex-1 overflow-hidden rounded-lg border p-2 ${UI.border} ${UI.surface}`}
              >
                <p className="text-[9px] font-semibold">Edit history</p>

                <div className="mt-2 space-y-2">
                  {["Edit V3", "Edit V2", "Edit V1"].map((item, index) => (
                    <div
                      key={item}
                      className={`flex items-center justify-between gap-1 border-t pt-1.5 ${UI.border}`}
                    >
                      <span className={`truncate text-[8px] ${UI.subtle}`}>
                        {item}
                      </span>

                      {index === 0 && (
                        <Check
                          size={10}
                          className="shrink-0 text-[#397322] dark:text-brand-green"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

/**
 * Public preview switch.
 * API remains unchanged.
 */
export function ProductPreview({ type }: { type: PreviewType }) {
  switch (type) {
    case "chat":
      return <ChatPreview />;

    case "images":
      return <ImageGenerationPreview />;

    case "editor":
      return <ImageEditingPreview />;
  }
}
