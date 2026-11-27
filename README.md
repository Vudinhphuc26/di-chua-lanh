# ĐI CHỮA LÀNH — Hồ Sơ Dự Án & Prototype Chơi Thử (Phase 0)

> **Triết lý thiết kế cốt lõi:** *Tự do tuyệt đối & Hậu quả tự nhiên (No Hand-Holding).* Không ép phân vai, không bảng luật lệ đầu màn — người chơi tự do hành động như ngoài đời thật và tự gánh chịu hệ quả ở các chặng sau.

Tài liệu thiết kế ý tưởng gốc: [ĐI CHỮA LÀNH.md](./%C4%90I%20CH%E1%BB%AEA%20L%C3%80NH.md) (Version 5.0).

---

## 1. Bộ Hồ Sơ Quản Trị Dự Án & Kỹ Thuật (`docs/`)

| Tài liệu | Nội dung trọng tâm |
| :--- | :--- |
| [`docs/01-master-roadmap-and-wbs.md`](./docs/01-master-roadmap-and-wbs.md) | Lộ trình sản xuất 16 tuần (4 Phases / 8 Sprints), bảng phân rã WBS cho nhóm 1–3 người + AI, Ma trận rủi ro & KPI |
| [`docs/02-technical-architecture.md`](./docs/02-technical-architecture.md) | Kiến trúc Monorepo Web-first (TypeScript + Phaser 3), Đồng bộ Co-op 1–4P + Heatmap, Pipeline AR Face-Cam, Web Audio mất sóng & Capacitor |
| [`docs/03-gameplay-systems-and-consequences.md`](./docs/03-gameplay-systems-and-consequences.md) | Công thức 5 nhóm Sinh lý cơ thể, Ma trận Nhân-Quả 7 tọa độ Đà Nẵng 2N1Đ, Máy trạng thái Chen hàng – Quick-Chat – Bảo vệ & Rửa bát trả nợ |
| [`docs/04-art-audio-ai-pipeline.md`](./docs/04-art-audio-ai-pipeline.md) | Quy chuẩn Rối giấy 2.5D tách khớp (6 mảnh + AR `256x256`), Bảng màu & Prompt AI khóa Style Việt Nam, Danh mục SFX/Ambient |
| [`docs/05-monetization-viral-and-budget.md`](./docs/05-monetization-viral-and-budget.md) | Mô hình Free-to-Play Đà Nẵng + "Vé Tour Trưởng Đoàn" (Host Pass), Vòng lặp Viral Polaroid/Sao kê 9:16, Dự toán chi phí hạ tầng |

---

## 2. Cấu Trúc Mã Nguồn Monorepo

```text
.
├── ĐI CHỮA LÀNH.md                  # Bản thiết kế ý tưởng gốc (v5.0)
├── docs/                            # Bộ hồ sơ quản trị & kỹ thuật 16 tuần
├── packages/
│   └── shared/                      # @dichualanh/shared — Lõi logic xác định (deterministic) dùng chung Client & Server
│       ├── src/types.ts             # Định nghĩa dữ liệu Vali, Sinh lý, Sao kê, Xung đột đám đông
│       ├── src/itemsCatalog.ts      # Danh mục 12 vật phẩm đời thực kèm Hidden Tags
│       ├── src/consequenceEngine.ts # Bộ máy Làm trước – Hậu quả nổ sau & Sao kê quyết toán
│       └── src/crowdConflict.ts     # Máy trạng thái Xếp hàng / Chen hàng / Quick-Chat / An ninh
└── apps/
    └── web/                         # @dichualanh/web — Prototype 3 cảnh chơi thử trên trình duyệt (Phaser 3 + Vite + Webcam AR)
```

---

## 3. Chạy Nhanh Bản Prototype Trên Máy

Yêu cầu: **Node.js >= 20** và **npm**.

```bash
# 1. Cài đặt phụ thuộc toàn Monorepo
npm install

# 2. Kiểm tra kiểu dữ liệu, chạy Unit Test lõi nhân quả và Build kiểm chứng
npm run typecheck && npm run test && npm run build

# 3. Khởi chạy Prototype chơi thử trên trình duyệt (mặc định http://localhost:5173)
npm run dev
```

### Luồng chơi thử Prototype Phase 0 (3 Cảnh liên hoàn)
1. **Cảnh 1 — Căn Phòng Hà Nội (05:30):** Tự do đi lại nhét đồ vào vali (kéo, nước mắm 500ml, sầu riêng, cục đá 3kg...) không hề có cảnh báo đỏ; bật/tắt công tắc bình nóng lạnh và vòi nước; dùng nút **Tác động vật lý** (cốc đầu / ném dép tổ ong) lên người bạn đồng hành.
2. **Cảnh 2 — Sân Bay Nội Bài (07:15):** Chọn đứng xếp hàng hoặc bấm **Chen Hàng** (nổ đấu khẩu Quick-Chat 5 giây / ẩu đả / gọi An ninh sân bay), sau đó bước lên cân điện tử & máy soi X-quang — bấm **Mặc chồng áo lên người** để lách phí quá cân 7kg!
3. **Cảnh 3 — Đỉnh Cầu Vàng Đà Nẵng & Sao Kê:** Bật Webcam thật ghép mặt trực tiếp vào đầu nhân vật (vẫn còn nguyên cục u đầu & đống áo mặc chồng), tạo dáng chụp ảnh kỷ niệm **3-2-1** tải Polaroid PNG, và mở **Tờ Sao Kê Bóc Phốt** (bất ngờ nổ hóa đơn điện 2.000.000đ nếu Cảnh 1 quên tắt bình nóng lạnh).
