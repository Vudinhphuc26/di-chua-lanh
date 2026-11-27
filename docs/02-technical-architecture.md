# 02. Kiến Trúc Kỹ Thuật Đa Nền Tảng (Technical Architecture)

## 1. Triết Lý Kiến Trúc: Web-First Cross-Play & Thin Server

Để đội ngũ 1–3 người có thể phát triển nhanh với AI và giữ chi phí máy chủ ở mức tối thiểu, toàn bộ dự án sử dụng **TypeScript đồng nhất từ Logic Game tới Client & Server** theo mô hình Monorepo:

1. **Lớp Lõi Xác Định (`packages/shared`):** Chứa toàn bộ luật ngầm, bảng vật phẩm, máy trạng thái sinh lý, xung đột đám đông và sổ cái sao kê. Không phụ thuộc DOM hay Phaser — chạy y hệt trên trình duyệt, Node/Cloudflare Workers và bộ test Vitest.
2. **Lớp Hiển Thị & Tương Tác (`apps/web`):** Sử dụng **Phaser 3** (WebGL/Canvas 2D) cho gameplay 2.5D Belt-scroller, kết hợp lớp **HTML/CSS Overlay** cho các giao diện giàu chữ tiếng Việt (Trip Planner, Quick-Chat Battle, Tờ Sao Kê).
3. **Lớp Đồng Bộ Phòng (`apps/server` — Phase 1):** Sử dụng **PartyKit** (chạy trên Cloudflare Durable Objects) hoặc **Colyseus**. Mỗi phòng 1–4 người chơi là một Durable Object độc lập, tự ngủ đông khi không có người dùng (tiết kiệm 90% chi phí).

---

## 2. Sơ Đồ Kiến Trúc Hệ Thống Tổng Thể

```mermaid
flowchart LR
    subgraph Devices["Thiết bị Người chơi (iOS / Android / PC Web)"]
        Phaser["Phaser 3 Scene & Paper-Doll Ragdoll"]
        HTML["HTML/CSS Overlay (HUD, Quick-Chat, Sao Kê)"]
        Cam["FaceCamService (Webcam -> Offscreen Canvas)"]
        Audio["WebAudio DeadZone Pipeline"]
    end

    subgraph Shared["@dichualanh/shared"]
        Engine["Consequence Engine & Physiology Tick"]
        Crowd["Crowd Conflict FSM"]
    end

    subgraph Edge["Edge Cloud (Phase 1+)"]
        Party["PartyKit Room (1-4P State Sync)"]
        RTC["WebRTC Signaling (Audio & Check-in Burst)"]
        KV["Cloudflare KV / D1 (Save Tour & World Heatmap)"]
    end

    Phaser <--> Engine
    HTML <--> Engine
    Phaser <--> Crowd
    Cam --> Phaser
    Phaser <-->|"JSON Delta (2-5 KB/s)"| Party
    Audio <-->|"P2P Audio Stream"| RTC
    Cam <-->|"P2P Snapshot/Burst (Check-in Only)"| RTC
    Party <--> KV
```

---

## 3. Chiến Lược Đồng Bộ Mạng Co-op 1–4 Người & Đám Đông (Network Sync)

### 3.1. Tách Lớp Tương Tác Xác Thực vs. Vật Lý Cục Bộ
* **Hành động có hậu quả (Authoritative Actions):** Bỏ đồ vào vali, trộm nhét đá sang vali bạn, rút tiền quỹ chung, bấm Chen hàng, gọi An ninh, bấm tắt bình nóng lạnh đều gửi `ActionIntent` lên Room Server để xử lý tuần tự qua `@dichualanh/shared`, chống hoàn toàn lỗi 2 người rút cùng 1 đồng tiền.
* **Vật lý Rối giấy (Local Ragdoll Polish):** Máy chủ chỉ gửi tọa độ `(x, y)`, hướng mặt, trạng thái hành động (`'walk' | 'bonk' | 'knockback'`) ở tần suất `15–20 Hz`. Phần lắc lư lò xo tay chân, văng dép tổ ong, hiệu ứng nảy được nội suy mượt `60 fps` ở từng máy khách.

### 3.2. Đám Đông AI Pha Heatmap Toàn Server (Async World Traffic)
Thay vì mở Server MMO chịu tải 50 người trong cùng 1 cảnh (dễ lag và tốn tiền), hệ thống dùng cơ chế **Heatmap Bất Đồng Bộ**:
* Mỗi 60 giây, các phòng đang ở `Cầu Vàng` hoặc `Chợ Đêm` gửi ping đếm số lượng lên Edge KV.
* Mật độ đó biến thành biến `crowdDensity (0.0 -> 1.0)` cho toàn server: vào khung giờ cao điểm thật (hoặc giờ game 9h sáng / 7h tối), số lượng **NPC xếp hàng có tính cách (Thảo mai / Cục súc)** tự động sinh ra dày đặc kèm tên/trang phục lấy ngẫu nhiên từ hồ sơ người chơi thật gần đó!

---

## 4. Đường Ống Camera AR Ghép Mặt (`FaceCamService`)

Để đảm bảo chạy mượt trên điện thoại tầm trung và **không bao giờ sập game khi không có Camera**:

```text
[Webcam / Selfie Cam (256x256 @ 15-24fps)]
        │
        ▼ (nếu có quyền & thiết bị)
[Offscreen Canvas 160x160]
   ├── Ở Phase 0: Mặt cắt Oval viền mềm (Radial Alpha Feather) + Tông màu ấm đồng bộ tranh vẽ tay
   └── Ở Phase 1+: MediaPipe Selfie Segmentation (tách nền cổ/tóc tự động theo GPU WebGL)
        │
        ▼ (upload texture động mỗi frame khi Check-in, hoặc chụp ảnh tĩnh lúc di chuyển)
[Phaser Dynamic Texture -> Đầu Nhân Vật PaperDollActor]
        │
        ▼ (chỉ giữ nguyên vết u đầu, mắt thâm, râu vẽ bậy đè lên lớp trên!)
[Xuất Ảnh Polaroid PNG 720x920 / Clip Highlight 9:16]
```

* **Cơ chế Tiết kiệm Pin (Battery Guard):** Trong lúc chạy nhảy ngoài đường, hệ thống chỉ chụp `1 frame/3 giây` hoặc dùng 4 biểu cảm đã chụp sẵn từ lúc vào phòng. Chỉ khi cả nhóm bước vào **Khung Check-in Cầu Vàng / Bãi Biển**, luồng Live Video mới bật toàn thời gian trong `15–20 giây` để cả nhóm vừa nhìn thấy mặt thật nhau cười đùa vừa tạo dáng đếm ngược `3 - 2 - 1`.
* **Fallback An toàn:** Nếu người dùng từ chối quyền Camera hoặc chạy trong môi trường không có Webcam, `FaceCamService` tự chuyển sang **4 Mặt Biểu Cảm Vẽ Tay** (`chill`, `laugh`, `shock`, `derp`) — toàn bộ gameplay và xuất ảnh Polaroid vẫn hoạt động 100%.

---

## 5. Đường Ống Âm Thanh Mất Sóng (Web Audio Dead-Zone Pipeline)

Khi các thành viên nói chuyện qua Voice Chat P2P (WebRTC), âm thanh đi qua chuỗi bộ lọc Web Audio API trên trình duyệt người nghe:

1. **Suy hao theo khoảng cách (`GainNode`):** Giảm dần âm lượng khi 2 nhân vật đi tách nhau quá `600px` trên bản đồ.
2. **Mô phỏng Sóng Viễn Thông (`signalStrength: '5G' | '4G' | 'E' | 'NO_SERVICE'`):**
   * `5G / 4G`: Nghe trong trẻo toàn màn hình (gọi điện xin cứu trợ, dùng QR Pay bình thường).
   * `E (Sóng yếu - Chân đèo Hải Vân)`: Kích hoạt `BiquadFilterNode` (`bandpass`, `frequency = 1100 Hz`, `Q = 2.5`) tạo chất giọng bộ đàm rè, kèm gói ngắt âm thanh ngẫu nhiên `15%`.
   * `NO_SERVICE (Mất sóng ngầm - Đỉnh đèo / Rừng sâu)`: Cắt hoàn toàn Voice từ xa (chỉ nghe được nếu đứng sát nhau trong bán kính `220px` — hét trực tiếp ngoài đời trong game), khóa ứng dụng gọi người thân & bản đồ số trên UI.

---

## 6. Đóng Gói Mobile Qua Capacitor (Phase 3)

Bản Web (`apps/web/dist`) được đóng gói trực tiếp thành ứng dụng gốc iOS/Android bằng **Capacitor** mà không phải viết lại logic:
* **iOS (`Info.plist`):** Khai báo `NSCameraUsageDescription` ("Dùng camera trước để ghép mặt thật vào ảnh check-in cùng bạn bè") và `NSMicrophoneUsageDescription` ("Dùng micro để voice chat và thử thách mất sóng trên đèo").
* **Android (`AndroidManifest.xml`):** Cấp quyền `CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, bật `allowsInlineMediaPlayback` cho WebView để luồng `<video>` ghép mặt chạy ẩn mượt mà không bật trình phát toàn màn hình.
* **Quy tắc Lưu trữ Phát triển:** Khi làm việc trên máy có Google Drive Local Mirror, giữ bộ phụ thuộc tinh gọn (`npm workspaces`), cấu hình `.gitignore` loại trừ `node_modules/` và `dist/` trước khi đẩy lên GitHub/GitLab.
