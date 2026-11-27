# 04. Quy Trình Đồ Họa Rối Giấy 2.5D, Âm Thanh & AI Art Pipeline

## 1. Kiến Trúc Nhân Vật Rối Giấy Tách Khớp (Modular Paper-Doll 2.5D)

Để đạt chất **"Cozy Hand-drawn"** mà nhóm 1–3 người chỉ cần vẽ 1 bộ khung chuẩn (giảm ~65% khối lượng Sprite so với vẽ Top-down 4–8 hướng), nhân vật sử dụng mô hình **6 mảnh tách rời** gắn vào `Phaser.GameObjects.Container`:

```text
          [ Lớp 6: Phụ kiện / U đầu / Vẽ râu bút dạ ]
          [ Lớp 5: Đầu (Khung tròn/oval 256x256 chứa Live AR Face) ]
              │ (Khớp cổ đàn hồi theo vận tốc)
      [Tay Trái] ── [ Lớp 3: Thân (Phồng ngang theo extraShirtLayers) ] ── [Tay Phải]
                         │                │
                    [Chân Trái]      [Chân Phải]
              (Bóng đổ elip mặt đất cố định ở Lớp 0)
```

### 1.1. Quy Chuẩn Điểm Neo & Hoạt Ảnh Thủ Tục (Procedural Spring Rig)
* **Hướng mặc định:** Nhìn thẳng hơi chếch `15°` về phía người chơi, lật ngang (`scaleX = ±1`) khi đi trái/phải.
* **Bước đi (Walk Cycle):** Hai chân dao động sin lệch pha `π`, thân nhún lên xuống biên độ `4px` ở tần số `12 rad/s` (giảm còn `5 rad/s` khi `stamina < 20` để tạo dáng đi lê lết mệt mỏi).
* **Tác động vật lý (Ragdoll Knockback):** Khi trúng dép tổ ong hoặc cú đấm từ đồng đội, `PaperDollActor` văng theo vector lực, xoay góc `±35°`, tay chân vung loạn xạ rồi nảy 2 nhịp xuống sàn bằng hàm easing `Bounce.Out`.
* **Lớp Biểu Hiện Sinh Lý Bằng Code (Zero Extra Sprite Sheets):**
  * `extraShirtLayers (1..5)`: Tự động vẽ thêm cổ áo nhiều màu xếp chồng quanh cổ và tăng bề ngang thân `+10%` mỗi lớp!
  * `bruiseLevel (1..3)`: Cấp 1 hiện **cục u đỏ phập phồng** trên trán; Cấp 2 thêm **quầng thâm mắt gấu trúc**; Cấp 3 thêm **băng gạc chữ thập** — tất cả nằm trên lớp `Overlay`, hiển thị rõ ngay cả khi đang bật Live Camera AR.
  * `sunburnLevel (1..2)`: Áp `tint` đỏ tôm luộc (`0xFF7B6B`) lên da tay chân và má.
  * `stress >= 75`: Sinh hạt khói xám bốc lên từ đỉnh đầu + giọt mồ hôi nhấp nháy.

---

## 2. Bảng Màu & Quy Trình AI Art Khóa Style Việt Nam

### 2.1. Bảng Màu Chủ Đạo (Warm Vietnam Travel Palette)
| Vai trò màu | Mã HEX | Ứng dụng thực tế |
| :--- | :--- | :--- |
| **Giấy Sổ Tay Ấm (Paper Cream)** | `#FFF8EA` | Nền thẻ UI, tờ Sao kê, bảng Trip Planner |
| **Nắng Chiều Nhiệt Đới (Warm Amber)** | `#F5B041` | Điểm nhấn nút bấm, ánh sáng Hoàng hôn Cầu Vàng |
| **Đỏ Gạch / Đất Nung (Terracotta)** | `#E05A47` | Cảnh báo phạt, nút Chen hàng, cục u đầu, tem dấu |
| **Xanh Lá Chuối (Banana Leaf)** | `#2E7D5B` | Nút hành động an toàn, số dư dương, thiên nhiên đèo |
| **Xanh Biển Mỹ Khê (Coastal Teal)** | `#2B8EAD` | Nước biển, vòi nước, đồng phục An ninh sân bay |
| **Mực Nét Chì (Cozy Ink)** | `#2C241E` | Viền nét vẽ tay `2.5px–3px` thống nhất mọi nhân vật & UI |

### 2.2. Quy Trình Sản Xuất Bối Cảnh & Vật Phẩm Bằng AI (Phase 1–2)
1. **Khóa Style Prompt (Style Reference):** Mọi bối cảnh 2.5D và vật phẩm đều sinh theo công thức:
   > *"Cozy 2D hand-drawn storybook illustration, slightly tilted 2.5D belt-scroller game background, warm gouache and thick brown ink outlines (#2C241E), nostalgic modern Vietnam street vibe, clean uncluttered floor lane at bottom 40% for characters, flat lighting, no text, no watermark"*
2. **Tách Lớp Tiền Cảnh / Hậu Cảnh:** Chia bối cảnh thành 3 lớp PNG trong suốt (`Sky/Far` cuộn parallax 0.2x, `Midground` 1.0x, `Foreground Props` che phía trước nhân vật) bằng công cụ tách nền + chỉnh sửa tay nhanh trong Photoshop/Figma.
3. **Vật Phẩm Vali (`128x128` PNG):** Vẽ viền dày `#2C241E` cùng góc nhìn hơi nghiêng 3/4 để khi đặt trên sàn căn phòng hay bỏ vào vali trông đồng bộ hoàn toàn.

---

## 3. Danh Mục Âm Thanh & Nhạc Nền Đặc Trưng (Audio Design Spec)

Ưu tiên sử dụng **Web Audio API tổng hợp âm thanh (Procedural SFX)** cho các tương tác vật lý nhẹ ở Phase 0, sau đó bổ sung bộ tệp `.ogg/.mp3` nén nhẹ (`< 50KB/SFX`) ở Phase 1–2:

| Nhóm Âm Thanh | Danh sách cụ thể | Cảm xúc mang lại |
| :--- | :--- | :--- |
| **Vật lý & Tương tác** | Tiếng *bốp* cốc đầu, tiếng *chát* dép tổ ong trúng mặt, tiếng kéo khóa vali *rẹt rẹt*, tiếng vòi nước nhỏ giọt *tỏng tỏng* | Hài hước, "đã tai" ngay khi chọc ghẹo bạn |
| **Sân Bay & Hàng Quán** | Tiếng loa thông báo sân bay vang vọng (*"Tùng tinh tang..."*), còi máy soi X-quang hú *bí bo*, tiếng còi toét của Bảo vệ | Giật mình, kích thích tâm lý hoảng loạn vui vẻ |
| **Phượt & Thiên Nhiên** | Tiếng xe máy số rồ ga lên dốc, tiếng má phanh rít *két*, tiếng sóng biển Mỹ Khê, tiếng gió rít đỉnh đèo, tiếng rè mất sóng radio | Tăng tính nhập vai hành trình xuyên Việt |
| **Sinh Lý & Đám Đông** | Tiếng bụng kêu *ọt ọt*, tiếng ruồi bay *vo ve*, tiếng xì xào chửi nhau ở chợ đêm, tiếng chổi quét *xào xạc* đốt vía | Đậm bản sắc đời sống Việt Nam |
| **Nhạc Nền (BGM)** | Giai điệu Acoustic Guitar + sáo trúc Lo-fi nhẹ nhàng (lúc chill) chuyển sang nhịp trống dồn dập vui nhộn (lúc chen hàng / rượt đuổi) | Giữ nhịp năng lượng tích cực suốt 30–60 phút |
