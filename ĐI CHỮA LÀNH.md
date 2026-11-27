**Tên dự án:** ĐI CHỮA LÀNH

# 1. TỔNG QUAN DỰ ÁN (EXECUTIVE SUMMARY - VERSION 5.0)

| **Hạng mục** | **Thông số kỹ thuật & Định hướng** |
| --- | --- |
| **Tên chính thức** | **Đi Chữa Lành** |
| **Thể loại (Genre)** | Online Co-op Life Sandbox + Real-life Travel Simulation + Emergent Physics/Social Interactions |
| **Nền tảng (Platform)** | Mobile (iOS / Android) & Web (WebGL / HTML5 / Mini-app) - Hỗ trợ Cross-play & Quyền truy cập Camera/Mic |
| **Chế độ chơi (Modes)** | Solo (1 người) & Online Co-op Tự Do (Tổ đội 2 - 4 người cùng chia sẻ thế giới mở theo điểm đến) |
| **Góc nhìn & Đồ họa** | 2D / 2.5D Cozy Hand-drawn kết hợp Ragdoll Physics (Vật lý tương tác hài hước) & AR Face-In-Hole (Ghép mặt Camera thật) |
| **Thời lượng phiên chơi** | **30 - 60+ phút / chuyến đi** (Full Tour nhiều ngày đêm, hỗ trợ Save/Resume hành trình bất cứ lúc nào) |
| **Triết lý Thiết kế Cốt lõi** | **Tự do tuyệt đối & Hậu quả tự nhiên (No Hand-Holding):** Không ép phân vai, không hiện bảng luật lệ đầu màn. Người chơi tự do hành động như ngoài đời thật và tự gánh chịu hệ quả ở các chặng sau. |

# 2. MÔ HÌNH QUẢN TRỊ QUY TRÌNH SIPOC (SYSTEM SIPOC MATRIX)

| **S - Suppliers (Nguồn cung)** | **I - Inputs (Đầu vào)** | **P - Process (Quy trình xử lý cốt lõi)** | **O - Outputs (Đầu ra)** | **C - Customers (Đối tượng thụ hưởng)** |
| --- | --- | --- | --- | --- |
| **1. Người chơi & Tổ đội Co-op** | Lịch trình tự lên (Itinerary), Ngân sách, Luồng Camera thật (Webcam/Selfie Cam), Hành vi tự do. | **Giai đoạn 1: Tự Lên Plan & Chuẩn Bị** (Chọn điểm đến, ghim lịch trình, tự nhét đồ vào vali không giới hạn luật). | Bản kế hoạch chuyến đi (Custom Plan), Hành lý tiềm ẩn rủi ro, Quỹ chung/Quỹ đen. | **Người chơi & Nhóm bạn** (Trải nghiệm tự do, tương tác vật lý/xã hội hài hước). |
| **2. Multi-Room Server & World Traffic** | Mật độ người chơi thực tế tại từng điểm đến (Crowd Density), Đồng bộ vật lý & va chạm (WebSocket). | **Giai đoạn 2: Di Chuyển & Va Chạm Xã Hội** (Xếp hàng/chen lấn, xử lý phạt sân bay do sai luật từ nhà, tương tác đánh nhau với bạn). | Biến động Sinh lý cơ thể thật, Xô xát/Gọi Công an, Biến cố mất sóng ngầm. | **Hệ thống Mạng xã hội & Cộng đồng** (Video/Ảnh ghép mặt thật cực kỳ viral). |
| **3. Cơ chế Thế Giới Ngầm (Hidden Rules Engine)** | Vật phẩm vi phạm giấu trong vali, Vùng phủ sóng viễn thông theo địa hình, Thời tiết & Giờ cao điểm. | **Giai đoạn 3: Trải Nghiệm Điểm Đến** (Tự khám phá các điểm đã ghim, ăn uống, mặc cả, chụp ảnh ghép mặt thật qua Camera). | Ảnh/Video Check-in ghép mặt người chơi thật, Trạng thái cơ thể (Say nắng, Đau bụng, Bầm tím). | **Hệ thống Analytics & Monetization** (Tối ưu thời gian on-screen 30-60 phút & IAP). |
| **4. Device Hardware (Camera / Mic)** | Khuôn mặt biểu cảm thời gian thực của người chơi, Giọng nói/Quick-Chat khi cãi cọ. | **Giai đoạn 4: Quyết Toán & Hậu Quả** (Sao kê chi tiêu, xử lý nợ nần/đánh lộn, xuất Album Video/Ảnh kỷ niệm). | Bản sao kê minh bạch, Danh hiệu chuyến đi, Mở khóa toàn bộ bản đồ Việt Nam. | **Mạng xã hội bên ngoài (TikTok/FB/Zalo)** (Lan truyền tự nhiên qua ảnh ghép mặt thật). |

# 3. KIẾN TRÚC LUỒNG HOẠT ĐỘNG & SƠ ĐỒ HỆ THỐNG (SYSTEM DIAGRAMS)

## 3.1. Sơ đồ Luồng Trải Nghiệm Mở & Nhân Quả Tự Nhiên (Sandbox Gameplay Architecture)

+---------------------------------------------------------------------------------------+

| KHỞI TẠO CHUYẾN ĐI (30 - 60 PHÚT | SOLO HOẶC CO-OP 2-4P) |

| [Không phân vai cố định - Mọi thành viên đều có toàn quyền thao tác như nhau] |

+-------------------------------------------+-------------------------------------------+

|

v

+---------------------------------------------------------------------------------------+

| GIAI ĐOẠN 1: LÊN PLAN TỰ DO & CHUẨN BỊ KHÔNG RÀO CẢN (FREE PLANNING & PACKING) |

| |

| +-------------------------+ +-------------------------+ +----------------------+ |

| | 1.1. Bản Đồ & Lên Plan | | 1.2. Xếp Đồ Tự Do | | 1.3. Quỹ & Tương Tác | |

| | - Chọn Tỉnh/Thành phố | | - Không hiện luật cấm | | - Tự do cầm tiền/tiêu| |

| | - Tự ghim 3-6 tọa độ | | - Nhét mọi thứ (kéo, đồ | | - Ai làm ngu hết tiền| |

| | muốn đến theo giờ | | quá cân, chất lỏng) | | bị cả nhóm "tác | |

| | - Tự đặt vé / khách sạn | | - Tự quên tắt điện/nước | | động vật lý" | |

| +-------------------------+ +-------------------------+ +----------------------+ |

+-------------------------------------------+-------------------------------------------+

|

v

+---------------------------------------------------------------------------------------+

| GIAI ĐOẠN 2: DI CHUYỂN & HỆ QUẢ TỰ NHIÊN (TRANSIT & DELAYED CONSEQUENCES) |

+-------------------------+---------------------------+---------------------------------+

| NHÁNH A: HÀNG KHÔNG | NHÁNH B: PHƯỢT XE MÁY | NHÁNH C: TREKKING RỪNG NÚI |

| - Tới sân bay mới bị | - Tự do cầm lái/đổi lái | - Càng lên cao sóng điện thoại |

| soi chiếu & phạt nặng | - Hết xăng/cháy phanh nếu | càng yếu -> Mất sóng ngầm |

| vì đồ nhét bừa ở nhà | trước đó không tự kiểm | (Không gọi/nhắn tin được) |

| - Độn quần áo, vứt đồ | tra xe | - Lạc đoàn phải đốt lửa/hú gọi |

+-------------------------+---------------------------+---------------------------------+

|

v

+---------------------------------------------------------------------------------------+

| GIAI ĐOẠN 3: ĐÁM ĐÔNG THỰC TẾ, XÔ XÁT & CAMERA AR (LIVE CROWD & AR CHECK-IN) |

| |

| [Đám Đông & Xếp Hàng] ---> [Xô Xát / Cãi Cọ] -----> [Chụp Ảnh Ghép Mặt Camera Thật] |

| - Điểm hot đông người - Bấm Quick-Chat chửi - Bật Camera điện thoại/webcam |

| phải đứng xếp hàng nhau hoặc lao vào ẩu - Ghép mặt thật của cả nhóm vào |

| - Có quyền bấm "Chen đả khi bị chen hàng thân nhân vật 2D tại điểm đến |

| hàng" (Cut in line) - Gọi Công An/Bảo vệ - Tự do làm mặt xấu/dìm hàng bạn |

+-------------------------------------------+-------------------------------------------+

|

v

+---------------------------------------------------------------------------------------+

| GIAI ĐOẠN 4: SAO KÊ, XỬ LÝ NỢ NẦN & XUẤT ALBUM (SETTLEMENT & SOCIAL EXPORT) |

| - Sao kê chi tiết: Ai tiêu lố, ai làm cả đội nộp phạt, hóa đơn tiền điện ở nhà |

| - Hết sạch tiền: Đi rửa bát thuê, xin đi nhờ xe tải, hoặc gọi người thân cứu trợ |

| - Xuất Video/Ảnh kỷ niệm có mặt thật của nhóm -> Chia sẻ mạng xã hội |

+---------------------------------------------------------------------------------------+

## 3.2. Sơ đồ Cơ chế Xếp hàng, Chen lấn & Xung đột Đám đông (Crowd & Conflict State Diagram)

 [Người chơi đến Địa điểm Hot Hit (Cầu Vàng / Quán Ăn Nổi Tiếng / Cáp Treo)]

|

(Kiểm tra Mật độ Đám đông: Crowd > Ngưỡng)

|

+----------------------+----------------------+

| |

v v

[Lựa chọn 1: ĐỨNG XẾP HÀNG] [Lựa chọn 2: BẤM "CHEN HÀNG"]

- Mất 2 - 5 phút chờ đợi - Vượt lên trước mặt NPC / Người chơi khác

- Đứng dưới nắng tăng Nhiệt độ, - Kích hoạt Thanh Nóng Giận (Aggro Check)

giảm Độ Tỉnh Táo |

| v

| +--------------------+--------------------+

| | |

| v (30% Trót lọt) v (70% Bị phát hiện)

| [Chen thành công, vào thẳng] [XẢY RA CÃI CỌ / XÔ XÁT!]

| |

| +----------------------------+----------------------------+

| | | |

| v v v

| [Đấu Khẩu Quick-Chat] [Lao vào Ẩu Đả Vật Lý] [Bấm Gọi Công An/Bảo Vệ]

| - Bấm câu thoại nhanh - Đấm đá, giật tóc, - Bảo vệ đến lập biên bản

| áp đảo tinh thần đối văng đồ đạc, nhân vật - Phạt tiền người chen

| phương bị sưng mặt/rách áo hàng hoặc cả 2 bên về đồn

+-------------------------------------+----------------------------+----------------------------+

|

v

[Vào Chụp Ảnh Check-in / Trải Nghiệm]

# 4. CƠ CHẾ TỰ DO LÊN PLAN & TƯƠNG TÁC ĐỜI THỰC (SANDBOX & CO-OP FREEDOM)

## 4.1. Tính năng Tự Lên Kế Hoạch Chuyến Đi (Interactive Trip Planner)

Trước khi khởi hành, cả nhóm cùng mở **Ứng dụng Lên Lịch Trình (Trip Planner Board)** trên màn hình:

**Chọn Vùng Đất & Điểm Đến:** Tự do chọn bất kỳ thành phố/vùng đất nào trên bản đồ (Đà Nẵng, Đà Lạt, Hà Giang, Phú Quốc, Sapa, Tà Năng...).

**Ghim Tọa Độ Muốn Đến (Pin Locations):** Mỗi vùng đất có 15 - 20 địa điểm (Bãi biển, Quán ăn vỉa hè, Chợ đêm, Quán Bar, Đỉnh núi, Chùa chiền, Khu vui chơi). Nhóm tự kéo thả các địa điểm muốn đi vào **Khung Sáng - Chiều - Tối** của từng ngày, hoặc không cần lên plan mà thích đi đâu thì tạt vào đó.

**Tự Do Tuyệt Đối (Zero Role Lock):** Không khóa vai trò. Bất kỳ ai trong nhóm 2 - 4 người cũng có thể tự cầm tiền đi mua vé, tự mở tủ lạnh lấy đồ, tự tranh cầm lái xe máy, hoặc tự cầm máy ảnh chụp.

## 4.2. Hành Động Tương Tác Đời Thực & "Tác Động Vật Lý" Bạn Bè (Friendly Fire & Real-life Pranks)

Khi chơi cùng bạn bè, nếu một thành viên có những pha xử lý "đi vào lòng đất" (làm mất tiền cả nhóm, đặt nhầm khách sạn ma, quên mang lều, làm cháy phanh xe), những người chơi khác có thể thực hiện các hành động tương tác vật lý trực tiếp:

**Đánh bạn / Kẹp cổ / Đạp xuống nước:** Người chơi có nút tương tác vật lý (Đấm, Cốc đầu, Kẹp cổ, Đẩy ngã xuống biển/suối, Ném dép vào mặt bạn). Nhân vật bị đánh sẽ hiện hiệu ứng **Sưng đầu, Mắt thâm tím hoặc Quần áo xộc xệch** (lưu nguyên trạng thái mặt sưng đó khi vào khung hình chụp ảnh kỷ niệm!).

**Trò đùa đời thực (Real-life Pranks):**

Lén nhét cục đá nặng 3kg hoặc đồ kỳ quặc vào vali của bạn lúc bạn đang ở nhà vệ sinh để bạn bị phạt quá cân ở sân bay.

Lúc bạn đang ngủ say ở khách sạn: Lấy bút dạ **vẽ râu/vẽ kính lên mặt nhân vật của bạn** (sáng hôm sau nếu bạn không vào nhà tắm rửa mặt mà đi thẳng ra đường sẽ bị NPC chỉ trỏ cười nhạo).

Tranh nhau cái giường êm nhất trong phòng khách sạn hoặc rút dây sạc điện thoại của bạn ra để cắm sạc máy mình.

**Cơ chế Cứu Vãn Khi Phá Sản (Broke Survival):** Nếu một thành viên tiêu sạch tiền của cả nhóm vào trò vô bổ:

Cả nhóm có thể bắt thành viên đó **đi rửa bát thuê tại quán ăn địa phương**, **bán bớt quần áo/điện thoại xịn trong vali**, hoặc **đứng đàn hát/bán kẹo kéo ở phố đi bộ** để kiếm tiền mua vé xe đò về Hà Nội.

# 5. CHỤP ẢNH ĐỒNG BỘ KẾT NỐI CAMERA THẬT (LIVE AR FACE-CAM CHECK-IN)

**Ghép Mặt Người Dùng Trực Tiếp (Live Camera Face-In-Hole):**

Khi đến các tọa độ Check-in (Cầu Vàng, Biển Mỹ Khê, Đỉnh Mã Pí Lèng...), hệ thống cho phép bật **Camera trước của điện thoại / Webcam máy tính**.

Khuôn mặt thật của người chơi (hoặc cả 4 người bạn trong phòng Co-op) sẽ được cắt viền tự động và **ghép trực tiếp vào phần đầu của nhân vật 2D/2.5D** đang đứng tạo dáng tại địa điểm đó.

**Tương Tác Khi Chụp:**

Cả nhóm vừa nhìn thấy mặt thật của nhau trên thân hình nhân vật chibi, vừa bấm chọn tư thế tay chân (Tạo dáng trái tim, Trồng cây chuối, Nắm tay nhảy lên).

Khi đếm ngược 3 - 2 - 1 Chụp, hệ thống lưu lại khoảnh khắc biểu cảm thật trên Camera của cả 4 người. Nếu ai đang ngáp, trợn mắt hay cười nắc nẻ ngoài đời thật thì bức ảnh trong game sẽ lưu nguyên khuôn mặt đó.

# 6. HỆ THỐNG ĐÁM ĐÔNG, CHEN HÀNG, XÔ XÁT & TÍNH NĂNG NGẦM (CROWD, CONFLICT & HIDDEN MECHANICS)

## 6.1. Cơ chế Đám Đông, Xếp Hàng & Chen Hàng (Crowd Queue & Line-Cutting)

Tại các địa điểm nổi tiếng vào khung giờ cao điểm (9h sáng ở cáp treo Bà Nà, 7h tối ở quán ăn đặc sản, góc chụp ảnh mỏm đá sống ảo), sẽ có hàng dài NPC và những người chơi khác đang đứng đợi:

**Đứng xếp hàng văn minh:** Phải nhích từng bước chờ đến lượt (tốn thời gian trong ngày và giảm nhẹ độ kiên nhẫn).

**Bấm nút "Chen Hàng" (Cut in line):** Nhân vật lách lên chen ngang vào đầu hàng. Hành động này kích hoạt kiểm tra phản ứng của những người đứng sau:

**Xảy ra Cãi Cọ (Quick-Chat Battle):** NPC hoặc người chơi bị chen hàng sẽ nổi điên chặn lại. Màn hình hiện ra **Menu Câu Thoại Phản Pháo Nhanh** trong 5 giây để bấm liên hoàn:

Nhóm Lý Lẽ / Thảo Mai: "Cho em xin đứng nhờ tí vì sắp trễ giờ bay ạ!", "Chị ơi bạn em đang đứng sẵn ở trên kia rồi!"

Nhóm Đanh Đá / Cà Khịa: "Ai đến trước người đấy hưởng, nhìn cái gì?", "Đất của nhà bác à mà cấm tôi đứng?"

**Xảy ra Xô Xát / Ẩu Đả (Brawl):** Nếu chọn câu thoại khiêu khích hoặc chen lấn thô bạo, đôi bên lao vào xô đẩy, túm cổ áo, đánh lộn ngay tại điểm du lịch (tạo đám đông vây xem).

**Báo Công An / Bảo Vệ Khu Du Lịch:** Người chơi (hoặc đối phương) có thể bấm nút **"Báo Bảo Vệ / Gọi Công An Phường"**. Cảnh sát/Bảo vệ thổi còi chạy đến:

Nếu mình bị kẻ khác chen hàng mà gọi bảo vệ -> Kẻ kia bị lôi ra khỏi hàng.

Nếu mình là người đi chen hàng và đánh người trước -> Bị lập biên bản **Phạt hành chính 500.000đ - 2.000.000đ** và bị mời về đồn ngồi mất 3 tiếng trong game!

## 6.2. Hệ Thống Tính Năng Ngầm Đời Thực (Hidden Ambient Mechanics)

Các cơ chế này **không có thông báo hướng dẫn trước**, tự động vận hành ngầm dựa trên môi trường thực tế để tạo sự bất ngờ:

**Mất Sóng Viễn Thông Khi Lên Núi / Ra Đảo Hoang (Dead-Zone Mechanic):**

Khi nhân vật di chuyển dần lên vùng núi cao (Trekking Tà Năng, Đèo Mã Pí Lèng) hoặc chèo thuyền ra đảo xa, cột sóng trên góc điện thoại tự động tụt từ 5G -> 4G -> E -> Không có dịch vụ (No Service).

Khi mất sóng: Không thể gọi điện/nhắn tin cho người thân xin tiền cứu trợ, Voice Chat trong game giữa các thành viên ở xa nhau bị rè/ngắt quãng (chỉ nói chuyện được khi đứng gần nhau trong bán kính màn hình), không dùng được QR Pay và bản đồ số.

**Thời Gian Ngầm Của Đồ Đạc & Cơ Thể:**

Để đồ hải sản/thức ăn thừa trong balo qua đêm không bỏ tủ lạnh -> Hôm sau tự động bốc mùi thu hút ruồi nhặng bay quanh nhân vật.

Đi biển về không tắm nước ngọt mà leo lên giường khách sạn ngủ luôn -> Bị ngứa ngáy cả đêm và bị lễ tân khách sạn phạt tiền giặt ga giường bẩn vào lúc trả phòng.

# 7. MA TRẬN CHỈ SỐ SINH LÝ CƠ THỂ THẬT (REALISTIC HUMAN BODY STATS)

Thay thế các thanh điểm số game truyền thống bằng **Mô hình Sinh lý Cơ thể Người Thật (Human Physiology Model)**, hiển thị trực quan qua biểu hiện cơ thể nhân vật (đổ mồ hôi, đỏ mặt, ôm bụng, ngáp, bước đi loạng choạng):

| **Nhóm Sinh Lý** | **Biến số Cơ thể Thực tế** | **Cơ chế Tác động & Biểu hiện Trực quan trên Nhân vật** |
| --- | --- | --- |
| **1. Năng Lượng & Cơn Đói (Stamina & Hunger/Thirst)** | **Đường huyết (Đói) - Nước (Khát) - Độ mỏi cơ bắp** | Bụng kêu "ọt ọt" khi bỏ bữa sáng; Môi khô nứt nẻ khi đi nắng thiếu nước. Đeo balo nặng leo dốc làm căng cơ đùi -> Đi cà nhắc. Uống cà phê/Bò húc giúp tỉnh táo tức thời nhưng sau 3 tiếng sẽ bị sập nguồn mệt gấp đôi. |
| **2. Thân Nhiệt & Thời Tiết (Body Temperature)** | **Thân nhiệt (35 độ C - 40 độ C)** | Đi biển Đà Nẵng giữa trưa 12h không đội mũ/thoa kem chống nắng -> Da nhân vật chuyển sang màu đỏ tôm luộc, **Say nắng (Heatstroke)** hoa mắt chóng mặt. Lên đỉnh núi/Đà Lạt ban đêm mặc áo ba lỗ -> Nhân vật run cầm cập, sổ mũi, hắt xì liên tục. |
| **3. Tiêu Hóa & Nhu Cầu Vệ Sinh (Digestion & Bladder)** | **Dạ dày & Nhu cầu Đi vệ sinh (Bladder/Bowel)** | Ăn đồ vỉa hè lạ bụng, ăn quá cay hoặc uống nước đá lạnh sau khi đi nắng -> Đau quặn bụng. Uống nhiều nước/bia khi đang ngồi trên xe khách đường dài hoặc đang tắc đường -> Thanh **"Buồn đi vệ sinh"** tăng cao, nhân vật đứng xoắn chân, phải cuống cuồng tìm WC công cộng hoặc bụi cây! |
| **4. Tinh Thần & Độ Ức Chế (Sanity / Stress vs. Chill)** | **Nhịp tim & Độ Chữa Lành** | Gặp cảnh đẹp, ăn ngon, cười đùa cùng bạn -> Tâm trạng thư thái (Chill). Bị delay máy bay, bị chặt chém, bị chen hàng, cãi nhau với bạn -> Thanh **Tức Giận (Stress)** đầy lên, mặt nhân vật bốc khói, mở khóa các hành động đập đồ hoặc đánh lộn. |
| **5. Ngoại Hình & Thương Tích (Appearance & Injuries)** | **Độ sạch sẽ - Quần áo - Vết thương** | Quần áo nhăn nhúm, đầu bết tóc rối, mặt sưng vù (do đánh nhau với bạn hoặc bị ong đốt khi leo núi), chân phồng rộp do đi giày cao gót leo bộ -> Ảnh hưởng trực tiếp đến thái độ của NPC (nhân viên nhà hàng sang trọng từ chối cho vào nếu ăn mặc quá lôi thôi). |

# 8. CƠ CHẾ MINI-GAMES "LÀM TRƯỚC - HẬU QUẢ SAU" (NO-RULES SANDBOX MINI-GAMES)

Không hiển thị bảng hướng dẫn luật lệ dài dòng đầu màn chơi. Người chơi cứ thao tác theo bản năng, mọi sai lầm sẽ âm thầm tích tụ và phát nổ ở các chặng kiểm tra phía sau:

| **Hoạt động** | **Người chơi Tự Do Làm Ở Đầu Chặng** | **Hậu Quả Phát Nổ Ở Chặng Sau (Delayed Consequence)** |
| --- | --- | --- |
| **1. Soạn Đồ Vào Vali Tại Nhà** | Màn hình chỉ đưa cái Vali và căn phòng. Người chơi thích nhét gì thì nhét: Kéo cắt, bật lửa, chai nước mắm 500ml, sầu riêng, cục tạ, hoặc nhét tới 15kg vào vali xách tay. Không có bất kỳ cảnh báo đỏ nào lúc xếp đồ. | **Đến Sân Bay Nội Bài:** Cân hành lý báo quá 8kg -> Bắt nộp phạt 1.000.000đ hoặc phải đứng mở vali giữa sảnh mặc 5 cái áo lên người / vứt bớt đồ. Máy soi chiếu hú còi inh ỏi vì có kéo/chất lỏng/sầu riêng -> Bị an ninh giữ lại lập biên bản, lục tung vali làm trễ giờ máy bay! |
| **2. Rời Khỏi Nhà Ở Hà Nội** | Mở cửa bước ra taxi đi luôn, hệ thống không nhắc nhở kiểm tra nhà cửa. | **Ngày Cuối Về Nhà:** Quên tắt bình nóng lạnh/điều hòa: Trừ thẳng 2.000.000đ tiền điện. Quên khóa vòi nước: Nhà ngập lênh láng. Quên mang CCCD/Bằng lái: Ra đến sân bay không bay được, hoặc đang đi phượt bị CSGT kiểm tra thu xe! |
| **3. Đặt Vé & Đặt Phòng Khách Sạn** | Tự do bấm chọn vé rẻ nhất, phòng giá hời nhất mà không thèm bấm vào tab đọc bình luận hay điều khoản. | **Khi Đến Nơi:** Vé máy bay giá rẻ hóa ra là vé không có hành lý và bay lúc 2h sáng. Khách sạn "View Biển" hóa ra là nhìn ra bức tranh vẽ biển dán trên tường của tòa nhà đối diện! |
| **4. Ăn Uống & Pha Chế Gia Vị** | Tự do đổ cả bát ớt, vắt 5 quả chanh, gọi 10 đĩa hải sản cùng lúc với sữa chua/nước lạnh. | **2 Tiếng Sau (Đang đi trên cáp treo hoặc đang tạo dáng chụp ảnh):** Cơn đau bụng ập đến bất ngờ giữa lúc đang ở trên đỉnh Cầu Vàng hoặc giữa đèo vắng không có nhà vệ sinh! |
| **5. Kiểm Tra & Lái Xe Đi Phượt** | Nhảy lên xe máy phóng đi luôn không thèm ngó bình xăng, lốp xe hay phanh; xuống dốc cứ bóp chặt phanh tay cho nhanh. | **Giữa Đèo Đá Trắng / Hải Vân:** Má phanh bốc khói khét lẹt rồi đứt phanh giữa dốc. Xe hết sạch xăng lúc 6h tối giữa rừng khi điện thoại vừa mất sóng! |
| **6. Dựng Lều Cắm Trại Trên Núi** | Thích đặt lều ở đâu thì đặt (đặt ngay lòng suối cạn cho đẹp, găm cọc lều hời hợt cho nhanh để đi chụp ảnh). | **1h Sáng Đêm Hôm Đó:** Gió lốc thổi bay mất lều khi cả nhóm đang ngủ, hoặc mưa rừng làm nước dâng ngập hết túi ngủ, cả đội phải chạy trối chết trong đêm. |
| **7. Mua Sắm & Mặc Cả Chợ Đêm** | Thích trả giá kiểu gì cũng được (trả giá xuống còn 10% giá gốc lúc mở hàng buổi sáng, hoặc cầm đồ lên sờ nắn làm rơi vỡ rồi định bỏ đi). | **Ngay Tại Chợ:** Chủ sạp cầm chổi đốt vía đuổi đánh dọc chợ, gọi hội tiểu thương xung quanh vây lại bắt đền gấp đôi! |
| **8. Sử Dụng Nguồn Tiền Nhóm** | Một người trong nhóm tự ý lấy tiền quỹ chung đi massage, mua đồ hiệu cá nhân hoặc bao người lạ. | **Lúc Thanh Toán Bàn Ăn / Trả Phòng:** Quẹt thẻ báo "Không đủ số dư" -> Cả nhóm ngơ ngác nhìn nhau, mở bảng Sao Kê phát hiện thủ phạm -> Cả đội lao vào "tác động vật lý" thủ phạm ngay tại quầy lễ tân! |
