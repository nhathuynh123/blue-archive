# Đặc tả: Kỳ nghỉ của JTF

## Mục tiêu

Màn `#cards` là game xây bộ bài một người, lấy cảm hứng từ mini game sự kiện *Summer Sky's Promise* trong [video tham chiếu](https://www.youtube.com/watch?v=66TDonluFAI). Người chơi đi qua ba vòng, mỗi vòng bảy chặng, chọn xây đội và bộ bài để vượt boss cuối.

## Luồng chơi

1. Bắt đầu với Ichika và mười thẻ; chọn chặng khả dụng trên bản đồ. Điểm gặp gỡ thêm học sinh, điểm nghỉ cho hồi máu, hồi sinh hoặc loại thẻ.
2. Vào trận, rút bốn thẻ và có thể đổi tay bài một lần. Dùng Cost để chơi thẻ, đổi Striker trước (1 Cost) hoặc dùng SP. EX của Striker trước tấn công địch đầu hàng và kết thúc lượt. Khi đến lượt địch, các địch còn lại tấn công Striker trước; HP theo học sinh sang trận tiếp theo.
3. Sau trận thường, ba lần liên tiếp chọn một trong ba thẻ hoặc bỏ qua; sau boss chọn một lần. Hết bộ rút thì xáo chồng bỏ. Tay bài tối đa mười thẻ; thẻ một lần biến mất sau khi dùng, trang bị có độ bền, mỗi trận chỉ có một địa điểm.
4. Hết HP thì Striker rút lui; hết Striker sẽ thua và có thể đánh lại với đội cùng HP trước trận. Thắng boss ở chặng 3–7 hoàn thành chuyến đi.

## Giới hạn và dữ liệu

- Bộ ảnh thẻ, nền bàn cát và bản đồ trong `assets/card-game/` được chọn từ [bộ tài nguyên sự kiện công khai](https://drive.google.com/file/d/17mtldmM14H7UDK0nqzUDbzDR-8-FjB9f/view), chỉ bổ sung các hình sự kiện chưa có trong kho. Các icon và Spine Hoshino tái sử dụng các thư mục có sẵn. Website phục vụ tất cả ảnh từ máy chủ của chính dự án.
- Hiệu ứng một số thẻ và học sinh dựa trên [hướng dẫn thẻ](https://note.com/glad_flea9922/n/nb6f5da6ed2db?hl=en) và [hướng dẫn học sinh](https://note.com/glad_flea9922/n/n8cff141999dd?hl=en); luồng chung đối chiếu với [mô tả sự kiện](https://www.reddit.com/r/BlueArchive/comments/1pnvfzr/event_thread_summer_skys_promise/). Thành phần bộ bài ban đầu, đội địch và độ khó được điều chỉnh cho bản web, không phải bản sao dữ liệu gốc.
- Đây là tập con có thể chơi được: không có đầy đủ học sinh, thẻ, hiệu ứng, câu chuyện, hệ thống perk và phần thưởng của sự kiện gốc. Bản đồ cho chọn giữa các điểm của từng chặng, không tái tạo đầy đủ bố cục nhánh trong game.
- Toàn bộ trạng thái dùng `localStorage.ba_summer_card_run_v1`; không đọc hoặc thay đổi roster. Không cần máy chủ trò chơi; web server chỉ phục vụ các tệp tĩnh.

## Tiêu chí kiểm tra

- Đi hết bản đồ, nhận/bỏ thưởng, tuyển, nghỉ, hồi sinh, đánh lại và thắng boss cuối; Cost, HP, bài rút/bỏ và trạng thái thẻ nhất quán sau mỗi hành động.
- Tải lại trang tiếp tục đúng màn đang chơi; làm mới chuyến đi yêu cầu xác nhận, không ảnh hưởng roster.
- Dùng được ở desktop, điện thoại, sáng/tối và chế độ giảm chuyển động; ảnh nội bộ tải thành công, bàn phím có focus và không có cuộn ngang toàn trang.
