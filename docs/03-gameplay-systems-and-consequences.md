# 03. Hệ Thống Gameplay & Ma Trận Nhân Quả Ngầm (Gameplay Systems & Consequences)

## 1. Triết Lý Thiết Kế: "Không Cầm Tay Chỉ Việc" (No Hand-Holding)

Toàn bộ giao diện đầu màn chơi **tuyệt đối không hiển thị biển báo đỏ** kiểu *"Không được mang chất lỏng quá 100ml"* hay *"Nhớ tắt bình nóng lạnh"*. Người chơi chỉ thấy một căn phòng đầy đồ vật thân thuộc, chiếc vali mở sẵn và người bạn đồng hành đứng bên cạnh. Mọi hành vi sai lầm được ghi thành **Silent Facts** trong `TripState` và chỉ phát nổ khi gặp đúng điều kiện kích hoạt ở chặng sau.

---

## 2. Mô Hình 5 Nhóm Chỉ Số Sinh Lý Cơ Thể Thật (Human Physiology Model)

Thay thế thanh HP/MP truyền thống bằng 5 biến số sinh lý biểu hiện trực quan ngay trên cơ thể nhân vật `PaperDollActor`:

| Nhóm Sinh Lý | Biến số & Dải giá trị | Điều kiện tác động | Biểu hiện trực quan trên Nhân vật & Hậu quả |
| :--- | :--- | :--- | :--- |
| **1. Năng lượng & Nước** | `stamina (0–100)`<br>`hydration (0–100)` | Bỏ bữa sáng, đeo vali nặng, đứng nắng xếp hàng, uống cà phê/tăng lực (tỉnh 3h rồi tụt gấp đôi) | Bụng kêu ọt ọt, môi khô, bước đi cà nhắc. Khi `stamina < 15`, tốc độ di chuyển giảm `40%` |
| **2. Thân nhiệt** | `bodyTempC (35.0–40.5°C)` | Biển Mỹ Khê 12h trưa không kem chống nắng (+0.8°C/giờ); mặc chồng nhiều áo ở sân bay (+0.4°C/áo); Đỉnh đèo/Đà Lạt đêm áo ba lỗ (-1.2°C) | `>= 38.5°C`: Da chuyển màu **đỏ tôm luộc (`sunburnLevel`)**, say nắng hoa mắt.<br>`<= 35.8°C`: Run cầm cập, hắt xì làm rung khung ảnh AR |
| **3. Tiêu hóa & Vệ sinh** | `digestionRisk (0–100)`<br>`bladderUrgency (0–100)` | Ăn hải sản + sữa chua/nước đá lạnh + bát ớt; uống nhiều bia/nước trước khi lên xe khách hoặc cáp treo | Hẹn giờ **2 giờ game sau** nổ cơn đau quặn bụng giữa Cầu Vàng! Nhân vật ôm bụng/xoắn chân, buộc phải tìm WC hoặc bụi cây |
| **4. Tinh thần (Stress vs. Chill)** | `stress (0–100)`<br>`chill (0–100)` | *Tăng Stress:* Bị delay, chen hàng, mất tiền ngu, bị bạn đánh.<br>*Tăng Chill:* Cảnh đẹp, ăn ngon, check-in thành công | `stress >= 75`: Mặt bốc khói, mở khóa nút **Đập đồ / Lao vào ẩu đả**; ảnh hưởng danh hiệu cuối chuyến |
| **5. Ngoại hình & Thương tích** | `bruiseLevel (0–3)`<br>`extraShirtLayers (0–5)`<br>`faceDoodle (bool)`<br>`smellyFlies (bool)` | Bị bạn cốc đầu/ném dép, đánh nhau ở hàng, mặc chồng áo trốn cân vali, bị vẽ râu lúc ngủ, để hải sản qua đêm | `bruiseLevel`: Hiện u đầu & mắt thâm đen **in thẳng vào ảnh Check-in AR**.<br>Lôi thôi quá bị nhà hàng sang trọng đuổi ra ngoài |

---

## 3. Ma Trận Nhân Quả Ngầm — Tour Đà Nẵng 2N1Đ (7 Tọa Độ MVP)

| # | Tọa độ | Hành động Tự do (Không nhắc luật) | Điều kiện & Thời điểm Phát nổ | Hậu quả Tiền tệ & Sinh lý |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Căn Phòng Hà Nội** *(05:30)* | Nhét kéo cắt gà, nước mắm 500ml, sầu riêng Ri6, cục đá 3kg vào vali; quên cầm CCCD; quên tắt Bình nóng lạnh & Vòi nước | **Hai nhịp nổ:**<br>• Nhịp 1: Tới Sân bay Nội Bài<br>• Nhịp 2: Ngày cuối Sao kê về nhà | • Sân bay: Phạt `500k–1.000k`/mục + tịch thu<br>• Về nhà: Hóa đơn điện `2.000.000đ` + Ngập sàn `1.500.000đ` |
| **2** | **Sân Bay Nội Bài** *(07:15)* | Vali quá 7kg xách tay; chen hàng quầy làm thủ tục; chọn vé máy bay siêu rẻ không đọc điều khoản | Ngay tại Cân điện tử, Máy soi X-quang & Cổng an ninh | • Giải pháp lầy: **Mặc chồng 5 áo lên người** để giảm cân vali (`+0.4°C`/áo)<br>• Bị giữ lại lập biên bản trễ chuyến, mất tiền phạt |
| **3** | **Khách Sạn "View Biển"** *(11:30)* | Đặt phòng giá hời không đọc review; đi biển về không tắm nước ngọt nhảy lên giường; ngủ say cạnh bạn | Khi mở rèm cửa sổ; sáng hôm sau khi ra đường & lúc trả phòng | • "View Biển" là **tấm áp phích dán tường đối diện**<br>• Bạn vẽ râu lên mặt (`faceDoodle`), ra đường bị NPC cười<br>• Phạt giặt ga giường bẩn `300.000đ` |
| **4** | **Biển Mỹ Khê** *(12:30)* | Phơi nắng giữa trưa không thoa kem chống nắng; đẩy bạn xuống nước; tranh giường/phao | Sau 45 phút phơi nắng & lúc chụp ảnh | • `sunburnLevel = 2`: Da đỏ rực như tôm luộc, Say nắng mất `25` Stamina |
| **5** | **Quán Hải Sản Vỉa Hè** *(19:00)* | Gọi 10 đĩa hải sản uống kèm nước đá/sữa chua, đổ cả lọ ớt; cất hải sản thừa vào balo không bỏ tủ lạnh | **2 giờ game sau** (đang trên cáp treo/Cầu Vàng) & Sáng hôm sau | • Đau quặn bụng giữa chốn đông không có WC<br>• Sáng hôm sau balo bốc mùi thu hút **ruồi nhặng bay quanh** |
| **6** | **Đỉnh Cầu Vàng Bà Nà** *(09:00 Ngày 2)* | Gặp hàng dài NPC & người chơi (Heatmap cao điểm) -> Chen hàng hoặc đứng phơi nắng; chụp ảnh AR | Ngay tại hàng đợi cáp treo & góc chụp Bàn Tay Vàng | • Nổ Đấu khẩu Quick-Chat 5 giây / Ẩu đả sưng mặt / Bảo vệ phạt `1.000.000đ`<br>• Ảnh Check-in AR lưu nguyên mặt sưng + áo mặc chồng |
| **7** | **Đèo Hải Vân & Chợ Đêm** *(15:00 – 20:00)* | Lấy xe máy phóng luôn không kiểm xăng/phanh; rà phanh liên tục xuống dốc; mặc cả 10% lúc mở hàng chợ đêm | Giữa đỉnh/chân đèo Hải Vân (`No Service`) & Ngay tại sạp Chợ Đêm | • Cháy phanh đứt thắng + Hết xăng giữa vùng **Mất sóng (Voice rè)**<br>• Tiểu thương cầm chổi **đốt vía đuổi đánh**, bắt đền gấp đôi nếu làm vỡ đồ |

---

## 4. Máy Trạng Thái Đám Đông, Chen Hàng & Ẩu Đả (Crowd & Conflict FSM)

```mermaid
stateDiagram-v2
    [*] --> QueueArrival: Tới điểm hot có hàng dài (Crowd > Ngưỡng)
    QueueArrival --> WaitingPolitely: Chọn Xếp hàng văn minh (+45p, -15 Stamina)
    QueueArrival --> CutInLine: Bấm nút "CHEN HÀNG!"

    CutInLine --> SlippedIn: 30% Trót lọt (Vào thẳng chụp ảnh)
    CutInLine --> QuickChatBattle: 70% Bị phát hiện (Aggro = 65, Đếm ngược 5 giây)

    QuickChatBattle --> TalkedOut: Chọn câu Thảo Mai/Lý Lẽ đúng lúc (Aggro <= 35)
    QuickChatBattle --> RagdollBrawl: Chọn câu Cà Khịa hoặc hết 5s (Aggro = 100)
    QuickChatBattle --> SecurityCalled: Bấm "Gọi Bảo Vệ / Công An"

    RagdollBrawl --> SecurityCalled: Náo loạn đám đông (Tăng sưng mặt +1)
    SecurityCalled --> FinedAndRemoved: Bảo vệ xử phạt kẻ chen hàng (500k - 1.500k)

    WaitingPolitely --> CheckInReady
    SlippedIn --> CheckInReady
    TalkedOut --> CheckInReady
    FinedAndRemoved --> CheckInReady
```

---

## 5. Cơ Chế Cứu Vãn Khi Phá Sản (Broke Survival Recovery)

Khi một thành viên tiêu lố quỹ chung hoặc bị phạt quá nhiều khiến **Số dư Quỹ < 0** lúc thanh toán / về nhà:
1. **Rửa bát thuê tại quán Mì Quảng:** Mini-game chà xà phòng & xếp chồng bát đĩa không để vỡ trong 45 giây để gạt nợ `1.500.000đ` (thành viên gây nợ bị ép làm chính, đồng đội có thể đứng ngoài cổ vũ hoặc ném dép).
2. **Bán bớt đồ xịn trong vali:** Thanh lý áo khoác gió, sạc dự phòng hoặc đồng hồ cho chủ tiệm cầm đồ giá rẻ mạt (`30%` giá trị).
3. **Đứng hát rong / bán kẹo kéo ở phố đi bộ:** Bấm nhịp theo nhạc bolero để xin tiền donate từ NPC qua đường kiếm đủ vé xe đò về Hà Nội.
