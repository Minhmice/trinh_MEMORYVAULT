import { picsumUrl, PICSUM, PANEL_IDS, type PanelId } from "@/lib/constants";

export type MemoryItem = {
  id: number;
  text: string;
  image: string;
  rotate?: number;
  theme: "football" | "fifa" | "robotics" | "class";
};

export const letterFromTrinh = {
  eyebrow: "Lời nhờ",
  title: "Lưu bút của Trình",
  lead: "Mình không giỏi nói những câu quá tình cảm trực tiếp. Nhưng sắp hết thời học sinh rồi — và mình biết mỗi người sẽ đi một hướng.",
  paragraphs: [
    "Nên mình làm cuốn lưu bút này: để cậu để lại vài dòng thật — một kỷ niệm, một lời chúc, một câu đùa, một tấm ảnh, hay điều chưa kịp nói.",
    "Ngắn cũng được, vụng cũng được, miễn là thật.",
    "Sau này, khi mọi thứ đã xa hơn bây giờ, mình muốn mở cuốn sổ này ra và nhớ rằng đã từng có những người đi cùng mình qua một đoạn thanh xuân rất đẹp.",
  ],
  cta: "Viết lưu bút cho tớ",
  portrait: "/images/1.webp",
};

export const letterPolaroids = [
  {
    id: 2,
    image: "/images/2.webp",
    rotate: -4,
  },
  {
    id: 3,
    image: "/images/3.webp",
    rotate: 5,
  },
  {
    id: 4,
    image: "/images/4.webp",
    rotate: 3,
  },
  {
    id: 5,
    image: "/images/5.webp",
    rotate: -5,
  },
] as const;

export const progressSteps: { id: PanelId; num: string; short: string }[] = [
  { id: PANEL_IDS.LETTER, num: "01", short: "Lời nhờ" },
  { id: PANEL_IDS.WRITE, num: "02", short: "Viết lưu bút" },
  { id: PANEL_IDS.UPLOAD, num: "03", short: "Gửi kèm khoảnh khắc" },
  { id: PANEL_IDS.PREVIEW, num: "04", short: "Xem lại & Gửi" },
];

export const writeCopy = {
  heading:
    "Viết cho tớ vài dòng nhé — ngắn cũng được, vụng cũng được, miễn là thật.",
  emptyPlaceholder:
    "Cậu nhớ gì nhất về tớ, hoặc chúc gì tớ cũng được.",
  messageAriaLabel: "Lời nhắn gửi Trình",
  continue: "Tiếp tục",
  draftSaved: "Đã lưu nháp",
  charEncouragement: "Vài chữ cũng đủ.",
  messageRequired: "Viết ít nhất vài chữ cho Trình nhé — dù chỉ một câu ngắn.",
};

export const uploadErrors = {
  invalidType:
    "Định dạng này chưa hỗ trợ. Chọn ảnh JPG, PNG, WebP, HEIC hoặc video MP4, MOV.",
  videoTooLarge:
    "Video hơi nặng. Chọn file nhỏ hơn 100MB hoặc nén lại rồi thử.",
  imageTooLarge:
    "Ảnh hơi nặng. Chọn file nhỏ hơn 10MB hoặc ảnh nhỏ hơn rồi thử.",
};

export const uploadCopy = {
  eyebrow: "Gửi kèm khoảnh khắc",
  title:
    "Cậu có tấm ảnh nào của chúng mình, hay cái gì đó hơi dị, thì gửi cho tớ nhé.",
  skip: "Không có ảnh cũng được",
  caption: "Tớ sẽ giữ kèm trong lưu bút, ngay cạnh lời của cậu.",
  afterUploadCaption: "Tớ sẽ giữ kèm trong lưu bút, ngay cạnh lời của cậu.",
  vaultSlotCta: "Thêm ảnh hoặc video",
  selecting: "Đang chọn file…",
};

export const previewCopy = {
  eyebrow: "Xem lại & Gửi",
  title: "Một lần nữa, xem lại trang lưu bút của cậu",
  emptyMessage: "Lời nhắn của cậu sẽ hiện ở đây.",
  emptyMedia: "Ảnh hoặc video (nếu có) sẽ nằm bên dưới.",
  nicknameLabel: "Bút danh (tuỳ chọn)",
  nicknamePlaceholder: "Ví dụ: bạn cũ lớp 12A",
  editMessage: "Sửa lời nhắn",
  editMedia: "Sửa ảnh kèm theo",
  sealedLabel: "Lưu bút",
  fromLabel: "Gửi tới Trình",
  anonymous: "Ẩn danh",
};

export const sealCopy = {
  eyebrow: "Gửi lưu bút",
  title: "Khi cậu sẵn sàng, gửi trang lưu bút này cho Trình.",
  privacy: "Chỉ Trình đọc được nội dung này.",
  button: "Gửi lưu bút",
  submitting: "Đang gửi…",
  success: "Đã gửi lưu bút.",
  sealingStatus: "Đang gửi trang lưu bút của cậu…",
};

const SUCCESS_NICKNAME_MAX = 40;
const SUCCESS_DEFAULT_NAME = "cậu";

/** Trim, cap length, strip control chars and angle brackets for safe display. */
export function sanitizeNicknameForDisplay(
  raw: string | null | undefined,
): string | null {
  if (raw == null) return null;
  let cleaned = raw.trim().replace(/[\u0000-\u001F\u007F]/g, "");
  cleaned = cleaned.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  if (cleaned.length > SUCCESS_NICKNAME_MAX) {
    cleaned = cleaned.slice(0, SUCCESS_NICKNAME_MAX).trim();
  }
  return cleaned || null;
}

export function resolveSuccessThanksName(
  nickname: string | null | undefined,
): string {
  return sanitizeNicknameForDisplay(nickname) ?? SUCCESS_DEFAULT_NAME;
}

/** First-person thanks from Trình; `{tên}` = nickname or "cậu". */
export function formatSuccessHeadline(nickname?: string | null): string {
  const name = resolveSuccessThanksName(nickname);
  return `Tớ nhận được rồi. Tớ cảm ơn ${name} rất nhiều, vì đã để lại thanh xuân của tớ ở đây.`;
}

export const successCopy = {
  defaultName: SUCCESS_DEFAULT_NAME,
  formatHeadline: formatSuccessHeadline,
};

/** @deprecated use letterPolaroids */
export const memories: MemoryItem[] = [
  {
    id: 1,
    text: "Buổi tập cuối trên sân",
    image: picsumUrl("qt-football-pitch", 320, 400),
    rotate: -7,
    theme: "football",
  },
  {
    id: 2,
    text: "Đêm FIFA",
    image: picsumUrl("qt-fifa-night", 320, 400),
    rotate: 5,
    theme: "fifa",
  },
  {
    id: 3,
    text: "Robotics",
    image: picsumUrl("qt-robotics-lab", 320, 400),
    rotate: -4,
    theme: "robotics",
  },
  {
    id: 4,
    text: "Lớp học",
    image: picsumUrl("qt-classroom", 320, 400),
    rotate: 3,
    theme: "class",
  },
];
