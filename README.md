# Good Meet Frontend

Frontend React cho **good-meet-be** (Spring Boot, giai đoạn 1: shared, identity, participant, meeting, chat, presence; giai đoạn 2: breakout, transcript, summary, assistant; giai đoạn 3: recording). Giao diện, kiến trúc và công nghệ giữ theo repo `good-meet-fe` ban đầu; phần nghiệp vụ được đơn giản hóa cho khớp backend hiện tại.

Công nghệ: React 19, Vite, TypeScript, Tailwind + SCSS, Redux Toolkit (state client), TanStack Query (state server), Axios, STOMP (`@stomp/stompjs`), LiveKit, i18next (vi/en), React Hook Form + Zod, Vitest.

## Chạy

```bash
# backend: docker compose up -d && mvn spring-boot:run   (cổng 8080)
yarn install
yarn dev
```

Biến môi trường (`.env.development`):

```
VITE_API_HOST_URL=http://localhost:8080     # không có tiền tố /api/v1
VITE_SOCKET_URL=ws://localhost:8080/ws
```

Bản production (`.env.production`) trỏ tới backend trên Railway, bắt buộc dùng `https` và `wss`:

```
VITE_API_HOST_URL=https://good-meet-be-production.up.railway.app
VITE_SOCKET_URL=wss://good-meet-be-production.up.railway.app/ws
```

FE không cần khóa LiveKit: địa chỉ media server và token do backend trả về khi vào phòng. Khóa LiveKit và khóa R2 chỉ đặt ở biến môi trường của backend.

Lệnh khác: `yarn lint`, `yarn typecheck`, `yarn test:ci`, `yarn build`, `yarn test:e2e`.

## Xác định người gọi (không JWT)

- Đăng ký trả 201 không có body, nên FE đăng nhập ngay sau khi đăng ký để lấy `userId`.
- Đăng nhập chỉ trả `{ userId }`. FE lưu `{ userId, email, displayName }` ở localStorage (`good-meet.auth`). Tên hiển thị được nhớ theo email lúc đăng ký; đổi được ở trang Cài đặt.
- Sau khi vào phòng, `participantId` được giữ trong Redux và gửi ở header `X-Participant-Id` cho mọi thao tác trong phòng. Riêng `participantId` của host được nhớ thêm theo từng mã cuộc họp trong localStorage (`good-meet.host-participants.{userId}`) để nút kết thúc cuộc họp ở trang chi tiết dùng được sau khi tải lại trang.
- Token duy nhất là token LiveKit (`mediaToken`), chỉ nằm trong bộ nhớ.

## Luồng chính

| Màn hình | Route | API |
|---|---|---|
| Sảnh (tạo nhanh, vào bằng mã, cuộc họp của tôi) | `/` | `POST /meetings`, `POST /meetings/{code}/join` |
| Vào bằng mã / liên kết mời | `/join?code=` | `POST /meetings/{code}/join` |
| Chờ chủ phòng duyệt | `/waiting` | STOMP `/topic/join-requests/{requestId}` |
| Phòng họp | `/meetings/:code` | LiveKit, chat, phòng chờ, kick/mute, kết thúc |
| Đặt lịch | `/meetings/schedule` | `POST /meetings/scheduled` |
| Cuộc họp của tôi | `/meetings` | `GET /meetings` (`X-User-Id`) |
| Chi tiết cuộc họp | `/meeting-details/:code` | `GET /meetings/{code}`, `GET /meetings`; host: `PUT .../schedule`, `POST .../cancel`, `POST .../end`, lời mời, biên bản |
| Đăng nhập / đăng ký | `/login`, `/register` | `POST /auth/login`, `/auth/register` |
| Ghi hình (trong phòng) | panel "Ghi hình" của `/meetings/:code` | `POST .../recordings`, `POST .../recordings/stop`, `GET .../recordings` |
| Ghi chú & AI (trong phòng) | panel "AI" của `/meetings/:code` | `PUT .../notes`, `PUT .../assistant`, `GET .../transcripts` |

- `join`: 200 là host vào thẳng; 202 là phải chờ duyệt (phòng chờ luôn bật), FE subscribe `/topic/join-requests/{requestId}` và nhận `{ approved, result }` kèm token LiveKit.
- Host nhận người xin vào ở `/topic/meetings/{meetingId}/waiting-room` (`REQUESTED` / `RESOLVED`) và duyệt bằng `POST /join-requests/{id}/decision`.
- Chat: lịch sử `GET /meetings/{code}/chat/messages`, gửi STOMP `/app/meetings/{code}/chat`, nhận `/topic/meetings/{meetingId}/chat`.
- Host kick / mute mic qua `/meetings/{code}/room-participants/{identity}/kick|mute`. Kết thúc phiên: `end-session`; kết thúc hẳn: `end`.

## Ghi hình

Nút **Ghi hình** trên thanh trên của phòng họp mở panel `features/recording`.

- Host bấm "Bắt đầu ghi hình" (`POST /meetings/{code}/recordings`) và "Dừng ghi hình" (`POST /meetings/{code}/recordings/stop`). Lỗi 409 (phòng chưa live, đang ghi sẵn hoặc chưa ghi) báo chung là trạng thái đã thay đổi. Lỗi 503 nghĩa là backend chưa cấu hình bucket lưu bản ghi.
- Mọi participant xem được danh sách bản ghi (`GET /meetings/{code}/recordings`, gồm cả các phiên trước), mỗi bản có trạng thái `RECORDING` / `COMPLETED` / `FAILED`, giờ bắt đầu và thời lượng. Danh sách tự làm mới mỗi 5 giây.
- Khi có bản ghi đang chạy, thanh trên hiện chấm **REC** cho tất cả mọi người (ẩn trên màn hình nhỏ cùng với khối trạng thái phiên).
- Backend để LiveKit egress tải file `.mp4` thẳng lên bucket Cloudflare R2. API trả `fileLocation` (khóa object trong bucket) và `fileUrl` (liên kết xem hoặc tải, là `null` nếu backend chưa đặt `R2_PUBLIC_BASE_URL`). FE hiện nút "Mở bản ghi" khi bản ghi `COMPLETED` và có `fileUrl`; ngoài ra luôn hiện `fileLocation` kèm nút sao chép (sao chép `fileUrl` nếu có).
- Backend báo `COMPLETED` ngay khi dừng nhưng file có thể còn đang tải lên R2, nên liên kết mở ngay sau khi dừng có thể chưa dùng được trong vài giây.

## Ghi chú, biên bản và trợ lý AI

Nút **AI** trên thanh trên của phòng họp mở panel "Ghi chú & AI" (`widgets/meeting-ai-panel`): host có hai công tắc, mọi người xem được bản ghi lời thoại.

- **Ghi chú (transcript)**: host bật/tắt bằng `PUT /meetings/{code}/notes` (`{ enabled }`). Danh sách bản ghi lấy `GET /meetings/{code}/transcripts` (mọi participant, gồm cả các phiên trước, có vạch ngăn theo phiên) và tự làm mới mỗi 5 giây. Chỉ những câu đã chốt mới có trong danh sách (backend gom theo debounce 2 giây).
- **Biên bản (summary)**: backend tự tạo biên bản khi phiên kết thúc và có transcript, mỗi phiên họp đúng một biên bản (không có phiên bản, không tạo lại). Biên bản chỉ xem ở thẻ "Biên bản cuộc họp" trong trang chi tiết (host), không có trong phòng. Thẻ gọi `GET /meetings/{code}/minutes` với `X-User-Id`, mới nhất trước; có nhiều phiên thì chọn theo thời điểm tạo. Hiển thị tóm tắt, nội dung trao đổi chính, quyết định, phân công công việc, trạng thái `GENERATING` / `COMPLETED` / `FAILED`, tự làm mới mỗi 5 giây. Biên bản `FAILED` hiện thông báo lỗi và không thể tạo lại.
- **Trợ lý AI (assistant)**: host bật/tắt bằng `PUT /meetings/{code}/assistant` (`{ enabled }`). Việc trả lời nằm ở LiveKit Agent phía backend, FE chỉ giữ công tắc.

Giới hạn do backend hiện tại:

1. Cờ `notesEnabled` / `assistantEnabled` lấy từ `GET /meetings/{code}` khi vào phòng và cập nhật ngay sau mỗi lần host bật/tắt. Backend không phát sự kiện khi cờ đổi nên công tắc chỉ hiện cho host.
2. Biên bản chỉ host xem được, xác định bằng `X-User-Id`. Mỗi phiên chỉ có một biên bản nên `POST /meetings/{code}/minutes` trả 409 khi đã có; FE không dùng endpoint này và không có nút tạo biên bản.
3. Transcript và biên bản chỉ cập nhật bằng polling vì backend không đẩy sự kiện qua WebSocket cho hai module này.

## Danh sách và chi tiết cuộc họp

- **Cuộc họp của tôi** (`/meetings`, và 3 cuộc họp sắp tới ở sảnh): `GET /meetings` với `X-User-Id`, gồm cuộc họp mình chủ trì (`relation: HOST`) và cuộc họp mình được mời theo email tài khoản (`relation: INVITED`). Mỗi dòng có nhãn Chủ trì / Được mời. Bộ lọc Sắp tới / Đã qua chạy phía FE trên danh sách này.
- **Chi tiết** (`/meeting-details/:code`): `GET /meetings/{code}` không cần header nên khách cũng xem được thông tin. Quyền host (đổi lịch, hủy, lời mời, biên bản, kết thúc) chỉ hiện khi cuộc họp có `relation: HOST` trong danh sách của người dùng.
- Dữ liệu cuộc họp do TanStack Query giữ; tạo, đặt lịch, đổi lịch, hủy, kết thúc và vào phòng đều làm mới lại các truy vấn `meetings`.
- Slice Redux `hostParticipants` chỉ giữ `participantId` của host theo mã cuộc họp vì backend vẫn đòi `X-Participant-Id` ở `end` và `end-session`.

## Giới hạn do backend hiện tại

1. **`end` và `end-session` đòi `X-Participant-Id` của host**, mà backend không có API trả lại giá trị này. FE chỉ có sau khi host gọi `/join` trên trình duyệt đó, nên đăng nhập ở máy khác thì nút "Kết thúc cuộc họp" ở trang chi tiết bị ẩn.
2. Danh sách phòng chờ của host chỉ gồm các yêu cầu nhận được khi host đang ở trong phòng (backend chỉ đẩy sự kiện, không có API liệt kê).
3. Gửi chat qua STOMP không có phản hồi lỗi: tin nhắn không được broadcast lại sau 4 giây sẽ báo "có thể chưa được gửi".
4. Token LiveKit sống 10 phút và chỉ giữ trong bộ nhớ, nên tải lại trang trong phòng sẽ quay về màn hình vào phòng.

## Cấu trúc

```text
src/
├── app/       # providers, store (+ lưu localStorage), router, styles
├── pages/     # ghép màn hình theo route
├── widgets/   # app-header, meeting-list, meeting-ai-panel
├── features/  # authentication, join-meeting, create-meeting, schedule-meeting,
│              # manage-invitations, manage-participant, meeting-chat, meeting-room,
│              # presence, breakout, transcript, summary, assistant, recording
├── entities/  # meeting (API, kiểu, session phòng, danh sách cục bộ), participant
└── shared/    # api (axios), realtime (STOMP), config, lib, hooks, ui
```

Phụ thuộc đi vào trong: `app/pages -> widgets/features/entities/shared`, `features -> entities/shared`, `entities -> shared`.

Phần chưa có (captions, poll/Q&A, livestream, lịch Google...) chưa có giao diện.
