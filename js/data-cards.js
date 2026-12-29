/*
 * CONTENT: which explanations may appear alone on the place card.
 *
 * The card reuses the explanations (`why`) of the questions, already sourced and recorded.
 * One that matches a line below needs its question to be understood ("Ông là...": who?), so it is skipped.
 */
const NEEDS_QUESTION = [
  /(^|\s)(đó|ấy|nó|họ|như thế|lên đây|coi đây|về đây|món ăn quan trọng)(?=[\s.,:;!?]|$)/iu,
  /[^c] này(?=[\s.,:;!?]|$)|(việc|chiếc|khúc|đất) này/iu,      // "nước này" is fine: the card is about that country
  /(tên|nhớ|tượng) ông(?=[\s.]|$)|, đây là|vô địch cấp|^Trong thành phố|^Mùa đông ở đây/u,
  /^(Vì|Nên|Đây|Nhờ|Còn|Cả|Tới|Ông|Bà là|Chúng|Đội|Từ đây|Từ xưa|Thật ra|Chưa|Phải|Mỗi giờ|Nghe gọi|Bên|Hai nước|Hai anh|Hai miền|Ba tỉnh)\s/u,
  /^(Trong (động|lễ hội|lều|đền|vườn)|Trên (đảo|hồ)|Đi (cáp|trên|cùng)|Đứng|Đất nước bị|Đá nung|Mặt đất|Miệng núi|Mọi người (gọi|còn|ra)|Tập võ|Người ta (gọi|cố|còn|treo|dùng|chơi)|Người (tìm|dẫn|thợ)|Nhà (máy|thờ được|thơ)|Trận|Lá cờ|Bộ lông của chú)\s/u,
  /^(Lễ hội (được|năm|còn|có nhiều|có hoa)|Lễ hội|Ở lễ hội|Cuộc|Các (đôi|chú|cô|anh|nhà|đảo)|Thuyền (đưa|ghe)|Khách đi|Tàu|Tượng (dài|bà)|Cây me|Cầu (dài)|Gió|Đàn|Có (hàng|khoảng|tới|lần|dịp|hình|bạn|nơi|ngọn|thời|trường))\s/u,
  /^(Dòng sông tạo|Chiếc|Tiếng khèn|Ngôi đền|Đền có|Tên đền|Buổi|Tảng đá|Thác cao|Nước (này được|nằm)|Toà tháp|Tháp (giữ|được|nghiêng)|Thành phố (có|nay|ngày|còn)|Bức|Bánh (làm|được)|Quả chuông|Vòng|Cổng|Đoạn|Chợ (có|mở)|Cà chua đỏ|Mỗi quả|Váy|Con (nhỏ|lớn)|Cơm|Hoa có|Kim tự tháp nhỏ|Ngày (lễ|kỷ|nghỉ)|Món quà|Chín cây|Rừng được|Khu (rừng|phố được|căn|di tích của|hang)|Cá còn|Phần lớn các|Bản vẽ|Ngôn ngữ|Lều|Cửa|Sách|Ruộng|Người dân (trồng|kéo|đánh)|UNESCO (công nhận ngày|ghi vào|công nhận nghệ)|Hoá thạch|Mùa lễ|Dịp|Nơi đây từng|Nhiều (chiếc|nơi)|Hơn (400|70)|Sáng sớm|Trẻ em|Trường học|Mỗi năm có (tới|hàng)|Hết mùa|Ngày xưa ở)/u,
];
