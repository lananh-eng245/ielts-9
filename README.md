# Sky Nine · IELTS Speaking và Writing

Web luyện IELTS cho người Việt, mục tiêu 8.0 đến 9.0. Đã có Speaking và Writing; Listening, Reading sẽ thêm sau.

Trang web: https://lananh-eng245.github.io/ielts-9/

- `data/units-*.js`: 36 unit, 432 cụm từ, bài sửa lỗi, nói lại ý, họ từ, câu hỏi
- `data/advanced.js`: câu ví dụ mức band 8 đến 9 cho 33 unit đầu
- `data/upgrade.js`: 40 cặp câu band 6 và band 9
- `data/coach.js`: lời khuyên của người chấm, tóm từ video
- `speak.js`, `speech/`: đọc to và chấm từng âm, chạy ngay trên máy người học
- `data/topics.js`, `topics.js`: 23 chủ đề, 386 cụm, mẫu câu và script theo chủ đề
- `voice.js`, `audio/`: giọng đọc nữ tạo sẵn
- `data/ideas.js`: 12 bài phát triển ý
- `data/scripts.js`: script chạy màn hình, 4 mức
- `data/bank.js`: ngân hàng câu hỏi Part 1, 2, 3
- `data/program.js`: lộ trình 18 tháng
- `data/writing-1.js`: lộ trình Writing (9 chapter), 60 bài kỹ năng (13 bài cuối ở writing-10.js đến writing-12.js)
- `data/writing-2.js`: 200 cụm học thuật, 20 cặp câu band 6 và band 8, 12 ví dụ có thật kèm nguồn
- `data/writing-3.js`: 17 bài mẫu, 57 đề Task 2, 11 đề Task 1 (số liệu minh họa)
- `data/writing-4.js`: khung bài từng câu cho 17 kiểu bài
- `data/writing-5.js`: đề và cơ sở chọn đáp án cho từng mẹo, từng câu hỏi (cùng thứ tự với `WLESSON`)
- `data/writing-6.js`: hình cho mọi đề Task 1 trong bài kỹ năng, gợi ý tiếng Việt cho phần Viết thử
- `data/writing-7.js`: từ cần chú ý (in đậm, đổi màu) trong từng câu mẫu
- `data/writing-8.js`: 9 bài band 6 được nâng từng câu lên band 8, kèm lý do
- `data/writing-9.js`: công thức câu, mỗi cách một khung, tô màu theo loại từ
- `data/writing-10.js`: unit trong Chapter 4 (sống ở nước ngoài, có bài khoảng 5.5 kèm nhận xét), nối thêm vào các mảng của writing-1 đến writing-9
- `data/writing-11.js`: unit trong Chapter 6 (bản đồ trước và sau), nối thêm như writing-10
- `data/writing-12.js`: unit trong Chapter 4 (nguyên nhân và giải pháp, giáo dục)
- `writing.js`: các trang Writing, biểu đồ, phòng viết và bộ soát lỗi chạy trên máy người học
- `app.js`, `app.css`: giao diện, không cần build

Bài học được viết mới. Tiến độ học lưu trong trình duyệt của từng máy.

Bộ chấm giọng dùng mô hình âm vị zipformer 3M và từ điển phiên âm của dự án [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (Apache 2.0), chạy bằng [onnxruntime-web](https://github.com/microsoft/onnxruntime) 1.17.3 (MIT). Điểm là ước lượng độ rõ, không phải band IELTS.

Giọng đọc trong `audio/` là giọng AI có sẵn (af_heart) của mô hình [Kokoro-82M](https://github.com/hexgrad/kokoro) (Apache 2.0).
