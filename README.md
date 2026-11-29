# ĐI CHỮA LÀNH — Hồ Sơ Dự Án & Bản Co-op 1–4P (Phase 0 + Phase 1)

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
├── .agents/skills/                  # 39 Agent Skills (35 cộng đồng + 4 custom Đi Chữa Lành)
├── docs/                            # Bộ hồ sơ quản trị & kỹ thuật 16 tuần
├── packages/
│   └── shared/                      # @dichualanh/shared — Lõi logic xác định & giao thức Co-op dùng chung
│       ├── src/types.ts             # Định nghĩa Vali, Sinh lý, Lịch trình Plan, Sao kê, 1–4P Roster
│       ├── src/itemsCatalog.ts      # Danh mục 12 vật phẩm đời thực kèm Hidden Tags
│       ├── src/tripPlanner.ts       # Bảng Lên Plan Chung (Vé 2h sáng 5kg, KS View Biển dán tường, Điểm đến)
│       ├── src/consequenceEngine.ts # Bộ máy Làm trước – Hậu quả nổ sau & Sao kê quyết toán
│       ├── src/crowdConflict.ts     # Máy trạng thái Xếp hàng / Chen hàng / Quick-Chat / An ninh
│       └── src/protocol.ts          # Wire protocol & Pure Room Reducer cho Durable Object
└── apps/
    ├── server/                      # @dichualanh/server — Cloudflare Worker + Durable Object (TripRoomDO SQLite + Hibernation WS)
    └── web/                         # @dichualanh/web — Web Client Phaser 3 + Co-op Client + Voice DeadZone + Webcam AR
```

---

## 3. Chạy Thử Chế Độ Co-op 1–4 Người & Solo Trên Máy

Yêu cầu: **Node.js >= 20** và **npm**.

```bash
# 1. Cài đặt phụ thuộc toàn Monorepo
npm install

# 2. Kiểm tra kiểu dữ liệu, chạy Unit Test và Build kiểm chứng
npm run typecheck && npm run test && npm run build

# 3. Khởi chạy đồng thời Server Durable Objects (:8787) + Web Client (:5173)
npm run dev
```

### Cách test Co-op 2–4 người ngay trên 1 máy:
1. Mở `http://localhost:5173`, bấm **`🌐 Tạo Phòng Co-op (1–4P)`** trên thanh HUD.
2. Bấm **`🔗 Copy Link Mời`** (dạng `http://localhost:5173/?room=XXXXXX`) rồi mở sang **tab trình duyệt thứ 2, 3, 4** — mỗi tab tự động nhận một nhân vật (`P1`, `P2`, `P3`, `P4`) và đồng bộ thời gian thực!
3. Mở **`📋 Mở Bảng Lên Plan Chung`** để các thành viên tự do tranh nhau đặt vé 2h sáng (tụt giới hạn hành lý xuống `5kg`), đặt khách sạn "View Biển" dán tường, hoặc ghim lịch Massage VIP đốt quỹ chung.
