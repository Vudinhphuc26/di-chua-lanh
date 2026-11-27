# 01. Lộ Trình Sản Xuất 16 Tuần & Phân Rã Công Việc (Master Roadmap & WBS)

## 1. Tóm Tắt Điều Hành Dự Án

- **Sản phẩm:** *Đi Chữa Lành* — Game Online Co-op Life Sandbox + Real-life Travel Simulation góc nhìn 2.5D Belt-scroller.
- **Đội ngũ:** 1–3 thành viên kết hợp tối đa AI (AI hỗ trợ 80–90% phần code logic, đồng bộ mạng, kiểm thử tự động, phác thảo asset; con người nắm vai trò Game Direction, tinh chỉnh cảm giác vật lý, viết thoại cà khịa thuần Việt và Playtest).
- **Phạm vi MVP (v1.0):** Tour **Đà Nẵng 2 Ngày 1 Đêm** ("3-trong-1" gồm 7 tọa độ cốt lõi), hỗ trợ Solo và Co-op 2–4 người qua Link mời, kèm Live AR Face-Cam Check-in & Bảng Sao Kê Bóc Phốt.
- **Thời gian triển khai:** **16 Tuần (4 Phases / 8 Sprints × 2 tuần/Sprint)**.

---

## 2. Biểu Đồ Lộ Trình 4 Giai Đoạn (16-Week Gantt Overview)

```mermaid
gantt
    title Lộ Trình Sản Xuất Game "Đi Chữa Lành" (16 Tuần)
    dateFormat  YYYY-MM-DD
    axisFormat  W%W

    section Phase 0: Core Prototype
    Hồ sơ dự án & Monorepo Setup       :done, p0_1, 2026-12-01, 7d
    Prototype 3 cảnh (Hà Nội-NB-Cầu Vàng):p0_2, after p0_1, 7d

    section Phase 1: Co-op & Physiology
    PartyKit Room Sync (1-4P Link)       :p1_1, after p0_2, 14d
    Trip Planner + 5 Sinh lý + Voice Mất Sóng :p1_2, after p1_1, 14d

    section Phase 2: Full Đà Nẵng 2N1Đ
    4 Tọa độ mới (KS, Mỹ Khê, Đèo, Chợ Đêm) :p2_1, after p1_2, 21d
    Rửa bát trả nợ + Heatmap + Save/Resume :p2_2, after p2_1, 14d

    section Phase 3: Viral & Mobile Launch
    Highlight Reel 9:16 + Host Pass Shop :p3_1, after p2_2, 14d
    Capacitor iOS/Android + Open Beta    :p3_2, after p3_1, 21d
```

---

## 3. Phân Rã Công Việc Chi Tiết Theo Sprint (Work Breakdown Structure)

### Phase 0: Foundation & Playable Core Prototype (Tuần 1 – 2)
*Mục tiêu: Chứng minh vòng lặp "Làm tự do -> Nổ hậu quả sau -> Ghép mặt AR sưng đầu" vui ngay cả khi chơi một mình.*

| Mã WBS | Hạng mục công việc | Vai trò Con người | Vai trò AI | Tiêu chí nghiệm thu (DoD) |
| :--- | :--- | :--- | :--- | :--- |
| **WBS-0.1** | Khởi tạo Monorepo (`packages/shared`, `apps/web`), TypeScript, Vitest | Duyệt kiến trúc | Sinh cấu trúc, cấu hình build & test | `npm run typecheck && npm test && npm run build` xanh 100% |
| **WBS-0.2** | Lõi `consequenceEngine` & `crowdConflict` | Kiểm tra tính hài hước & mức phạt | Code toàn bộ logic + Unit tests | Bao phủ >= 8 kịch bản nhân-quả & đấu khẩu |
| **WBS-0.3** | `PaperDollActor` 2.5D + `FaceCamService` | Thử cảm giác bước đi & văng dép | Code khung xương lò xo & cắt mặt AR | Hiển thị u đầu, áo mặc chồng, Webcam + Fallback |
| **WBS-0.4** | 3 Cảnh chơi thử (Phòng HN, Nội Bài, Cầu Vàng) | Playtest & chỉnh câu thoại cà khịa | Code Phaser scenes + Polaroid PNG | Chơi thông 3 cảnh, xuất ảnh PNG & Sao kê |

### Phase 1: Online Co-op Networking & Human Physiology (Tuần 3 – 6)
*Mục tiêu: 2–4 bạn bè bấm cùng 1 link trên điện thoại/PC vào chung phòng, tranh nhau tiền quỹ, cãi nhau qua Voice rè khi mất sóng.*

| Mã WBS | Hạng mục công việc | Vai trò Con người | Vai trò AI | Tiêu chí nghiệm thu (DoD) |
| :--- | :--- | :--- | :--- | :--- |
| **WBS-1.1** | `apps/server` trên PartyKit / Colyseus (Room 1–4P + Invite Code 6 ký tự) | Test nối mạng 4 thiết bị thật | Code Room state, reconnect, delta sync | Độ trễ đồng bộ hành động < 100ms, tự nối lại khi rớt mạng 10s |
| **WBS-1.2** | Đồng bộ Ví Quỹ Chung, Trộm đồ sang vali bạn & Friendly Fire P2P | Thiết kế ngưỡng gây ức chế vừa đủ | Code authoritative actions chống race-condition | Không bị âm tiền kép khi 2 người bấm trả tiền cùng lúc |
| **WBS-1.3** | Bảng Lên Kế Hoạch (`Trip Planner Board`) Sáng-Chiều-Tối | Soạn mô tả bẫy đặt phòng/vé rẻ | Code UI kéo-thả & đồng bộ ghim tọa độ | Nhóm 4 người kéo thả lịch trình thấy nhau real-time |
| **WBS-1.4** | 5 Nhóm Chỉ Số Sinh Lý + WebRTC Voice Chat hiệu ứng Mất Sóng | Thử nghiệm giọng rè trên đèo | Code Web Audio `GainNode` + `BiquadFilter` | Đứng gần nghe rõ, ra xa nhỏ dần, lên đèo rè tiếng |

### Phase 2: Full Đà Nẵng 2N1Đ MVP (Tuần 7 – 11)
*Mục tiêu: Đủ 7 tọa độ trọn vẹn chuyến đi 30–45 phút với đủ nhánh Hàng không, Xe máy đèo dốc, Biển, Chợ đêm & Cơ chế trả nợ.*

| Mã WBS | Hạng mục công việc | Vai trò Con người | Vai trò AI | Tiêu chí nghiệm thu (DoD) |
| :--- | :--- | :--- | :--- | :--- |
| **WBS-2.1** | Khách sạn ("View Biển dán tường") & Trò đùa vẽ râu khi ngủ | Vẽ/tinh chỉnh sprite phòng KS | Code mini-game vẽ mặt & phạt ga bẩn | Ngủ quên không tắm biển bị trừ tiền giặt ga lúc check-out |
| **WBS-2.2** | Biển Mỹ Khê (Say nắng tôm luộc) & Quán Hải Sản (Đau bụng hẹn giờ) | Cân bằng tốc độ tụt chỉ số | Code hệ thống thời gian ngầm & phản ứng NPC | Ăn cay + đá lạnh nổ đau bụng đúng 2h game sau trên Cầu Vàng |
| **WBS-2.3** | Phượt xe máy Đèo Hải Vân (Kiểm tra xe / Cháy phanh / Hết xăng mất sóng) | Tinh chỉnh vật lý xe máy đổ dốc | Code độ mòn phanh & Dead-zone sóng | Bóp phanh liên tục xuống dốc nổ hiệu ứng cháy phanh |
| **WBS-2.4** | Chợ Đêm Sơn Trà (Mặc cả 10% bị đốt vía) & Mini-game Rửa Bát Trả Nợ | Viết kịch bản tiểu thương chửi | Code state machine mặc cả & rửa bát | Âm quỹ tự động ép vào ca rửa bát/bán kẹo kéo kiếm tiền vé về |
| **WBS-2.5** | Đám đông AI pha Heatmap toàn server + Save/Resume Tour | Kiểm thử luồng 45 phút liền mạch | Code lưu snapshot phòng lên KV/DB | Đóng tab mở lại tiếp tục đúng giờ/vị trí/vết thương cũ |

### Phase 3: Viral Polish, Host Pass & Mobile Packaging (Tuần 12 – 16)
*Mục tiêu: Tối ưu chia sẻ TikTok/Zalo, mở luồng doanh thu không rào cản và đóng gói App Mobile.*

| Mã WBS | Hạng mục công việc | Vai trò Con người | Vai trò AI | Tiêu chí nghiệm thu (DoD) |
| :--- | :--- | :--- | :--- | :--- |
| **WBS-3.1** | Live WebRTC Burst Camera (chụp 4 mặt thật cùng lúc) & Xuất Highlight Reel 9:16 | Biên tập mẫu khung Polaroid | Code `MediaRecorder` / Canvas compositor | Xuất ảnh/clip < 3 giây trên iPhone/Android tầm trung |
| **WBS-3.2** | Hệ thống Tài khoản nhẹ + Vé Tour Trưởng Đoàn (Host Pass) + Shop Skin | Chốt giá gói & bộ skin mở màn | Code entitlement check & Webhook thanh toán | 1 Host mở phòng kéo 3 bạn miễn phí chơi mượt |
| **WBS-3.3** | Bọc Capacitor iOS / Android + Xin quyền Camera/Mic chuẩn Store | Nộp TestFlight & Google Play Closed Test | Cấu hình `capacitor.config.ts` & Info.plist | Chạy mượt 60fps trên iPhone 12+ và Android tầm trung |
| **WBS-3.4** | Chiến dịch Seed Viral Beta (100 nhóm bạn chơi thử) & Sửa lỗi nóng | Thu thập clip reaction người chơi | Phân tích telemetry & tối ưu hiệu năng | Sửa sạch crash P0/P1 trước ngày mở rộng công chúng |

---

## 4. Quản Trị Rủi Ro & Phương Án Dự Phòng (Risk Register)

| Rủi ro | Mức độ | Dấu hiệu nhận biết | Biện pháp phòng ngừa & Xử lý |
| :--- | :---: | :--- | :--- |
| **Phình phạm vi (Scope Creep)** | Rất cao | Muốn thêm Đà Lạt, Hà Giang khi Đà Nẵng chưa xong | Khóa cứng Phase 1–2 chỉ xoay quanh **7 tọa độ Đà Nẵng**; mọi tỉnh mới đưa vào Backlog sau v1.0 |
| **iOS Safari chặn Camera / Audio** | Cao | Trình duyệt trắng màn hình hoặc không thu được mic/cam | Bắt buộc kích hoạt Camera/WebAudio bên trong sự kiện chạm nút (`onClick`), luôn có **Fallback Avatar vẽ tay** |
| **Tụt FPS do 4 Live Video trên Mobile** | Cao | Máy nóng, tụt dưới 30fps khi đi lại | **Chỉ bật Live Video WebRTC lúc vào khung Check-in**, lúc di chuyển dùng ảnh mặt chụp tĩnh (`160x160`) |
| **Phá phòng Co-op (Griefing quá mức)** | Trung bình | 1 thành viên cố tình đốt sạch quỹ khiến nhóm nản | Giới hạn mỗi lần rút quỹ lớn hoặc cho phép cả nhóm **tác động vật lý lột đồ / ép đi rửa bát** chính thủ phạm |
| **Độ trễ đồng bộ Ragdoll giữa 4 máy** | Trung bình | Thấy đấm trúng ở máy mình nhưng máy bạn không văng | Đồng bộ **Sự kiện tác động + Tọa độ đích**, phần khớp lò xo ragdoll tự diễn hoạt cục bộ trên từng máy |

---

## 5. Bộ Chỉ Số Thành Công (Product & Growth KPIs)

| Giai đoạn | Chỉ số trọng tâm | Ngưỡng mục tiêu |
| :--- | :--- | :--- |
| **Prototype (Phase 0)** | Tỷ lệ người test cười/hiểu ngay cơ chế không cần hướng dẫn | >= 80% người chơi thử tự phát hiện ít nhất 2 bẫy ngầm |
| **Closed Beta (Phase 2)** | Tỷ lệ hoàn thành trọn chuyến Đà Nẵng (Tour Completion Rate) | >= 55% phòng Co-op đi đến màn Sao Kê |
| **Closed Beta (Phase 2)** | Thời lượng phiên chơi trung bình (Session Length) | 28 – 45 phút / chuyến |
| **Open Launch (Phase 3)** | Tỷ lệ bấm **Tải / Chia sẻ Ảnh AR hoặc Tờ Sao Kê** | >= 45% nhóm hoàn thành tour |
| **Open Launch (Phase 3)** | Hệ số lan truyền tự nhiên (Viral K-factor qua Link mời) | >= 1.3 người chơi mới / mỗi phòng khởi tạo |
