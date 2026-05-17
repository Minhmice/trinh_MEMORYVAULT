import { picsumUrl, PICSUM } from "@/lib/constants";

export type MemoryItem = {
  id: number;
  text: string;
  image: string;
  rotate?: number;
};

export const letterFromTrinh = {
  eyebrow: "Từ Trình",
  title: "Có lúc mình cứ nghĩ quãng thời gian này sẽ còn dài lắm",
  paragraphs: [
    "Có lúc mình cứ nghĩ quãng thời gian này sẽ còn dài lắm. Rằng rồi ngày mai vẫn sẽ gặp nhau ở lớp, vẫn còn những trận bóng, những buổi đi chơi hay ngồi nói chuyện với nhau đến quên cả giờ về.",
    "Mọi thứ từng bình thường đến mức mình không nghĩ sẽ có ngày phải gọi nó là “kỷ ức”.",
    "Nhưng rồi cũng đến lúc mỗi người phải đi một hướng.",
    "Mình không giỏi nói mấy lời quá tình cảm, nên làm cái nơi này để giữ lại những điều đáng nhớ nhất. Không cần viết hay. Không cần dài. Cứ thật là được. Một kỷ niệm, một câu chửi vui, một lời chúc, một điều chưa kịp nói — tất cả đều đáng để ở lại.",
    "Sau này, khi mọi thứ đã xa hơn bây giờ, mình muốn có một nơi để mở lại và nhớ rằng đã từng có những người đi cùng mình qua một đoạn rất đẹp.",
  ],
  cta: "Viết vài dòng cho Trình",
  portrait: picsumUrl(PICSUM.portraitTrinh, 900, 1100),
};

export const promptChips = [
  {
    id: "joy",
    label: "kỷ niệm vui",
    insert: "Nhớ hôm mình cùng nhau... ",
  },
  {
    id: "wish",
    label: "lời chúc",
    insert: "Chúc Trình luôn... ",
  },
  {
    id: "sorry",
    label: "xin lỗi",
    insert: "Giờ mình mới dám nói... ",
  },
  {
    id: "secret",
    label: "bí mật nhỏ",
    insert: "Không ai biết nhưng... ",
  },
] as const;

export const writeCopy = {
  label: "Cậu muốn nhắn gì?",
  hint: "Viết lộn xộn cũng được.",
  placeholder: "Bắt đầu từ đây…",
};

export const uploadCopy = {
  eyebrow: "03 — Gắn ký ức",
  title: "Có ảnh/video nào muốn giữ lại không?",
  skip: "Không có ảnh cũng được",
};

export const previewCopy = {
  eyebrow: "04 — Xem lại",
  title: "Đây là mảnh ký ức của cậu",
  nicknameLabel: "Bút danh (tuỳ chọn)",
  nicknamePlaceholder: "Tên cậu muốn Trình nhớ",
  emptyMessage: "(Chưa có lời nhắn)",
};

export const sealCopy = {
  eyebrow: "05 — Niêm phong",
  title: "Ký ức này sẽ được giữ lại cho Trình.",
  button: "Niêm phong vào Memory Vault",
  submitting: "Đang niêm phong…",
};

/** Ambient polaroids behind letter panel */
export const memories: MemoryItem[] = [
  {
    id: 1,
    text: "Buổi tập cuối trên sân",
    image: picsumUrl(PICSUM.gallery(1), 320, 400),
    rotate: -6,
  },
  {
    id: 2,
    text: "Đêm FIFA",
    image: picsumUrl(PICSUM.gallery(2), 320, 400),
    rotate: 4,
  },
  {
    id: 3,
    text: "Lễ tốt nghiệp",
    image: picsumUrl(PICSUM.gallery(3), 320, 400),
    rotate: -3,
  },
];
