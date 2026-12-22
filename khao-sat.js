/**
 * ============================================================================
 * KHAO-SAT.JS — Logic Trắc Nghiệm Lá Bài Tài Chính (Phân nhánh thông minh)
 * Phong cách: Thủ Lĩnh Thẻ Bài (Cardcaptor Sakura — Tinh tế, Dễ đọc)
 * Website: https://kthuxinhiu.name.vn/
 *
 * Cấu trúc dữ liệu rõ ràng gồm:
 *   1. Thông tin nhận diện 3 ứng dụng ví (MoMo, ShopeePay, ZaloPay)
 *   2. Câu 1 — Câu lọc phân nhánh (Nhánh A: Ví thường | Nhánh B: Ví Trả Sau)
 *   3. Bộ 5 câu hỏi Nhánh A (Tối ưu phí lặt vặt + gợi ý ví từ A1 & A5)
 *   4. Bộ 7 câu hỏi Nhánh B (Thang điểm rủi ro tối đa 100đ + gợi ý ví từ B7)
 *   5. Bộ máy điều phối màn hình (Intro -> Câu lọc -> Nhánh -> Lá bài úp -> Lật 3D)
 * ============================================================================
 */

/* ============================================================================
   1. THÔNG TIN 3 ỨNG DỤNG VÍ ĐỂ HIỂN THỊ GỢI Ý KẾT QUẢ (ĐỒNG BỘ SỐ LIỆU 2026 TỪ du-an.html)
   ============================================================================ */
const WALLET_PROFILES = {
  momo: {
    id: 'momo',
    name: 'MoMo',
    normalLabel: 'Ví điện tử MoMo',
    bnplLabel: 'MoMo (Ví Trả Sau)',
    color: '#A50064',
    normalReason:
      'Hệ sinh thái điểm chấp nhận thanh toán cực rộng (ăn uống, siêu thị, điện nước, quét QR ngoài đời) và thường xuyên có hoàn tiền/ưu đãi hóa đơn.',
    bnplReason:
      'Phù hợp cho nhu cầu đóng hóa đơn, ăn uống và chi tiêu đa nền tảng (đối tác cấp hạn mức TPBank / MBV).',
    normalCaution:
      'Hạn mức rút tiền miễn phí về ngân hàng liên kết: tối đa 10 lần/tháng VÀ 30.000.000 VNĐ/tháng (hết 1 trong 2 ngưỡng trước sẽ tính phí 0,5%/giao dịch).',
    bnplCaution:
      'Phí duy trì 33.000 VNĐ/tháng khi phát sinh giao dịch (áp dụng từ 01/05/2026; miễn 5 GD đầu TK mới), phí chuyển đổi 3% × số tiền × số kỳ và phí chậm trả 5,25%–21%.',
  },
  shopeepay: {
    id: 'shopeepay',
    name: 'ShopeePay',
    normalLabel: 'Ví điện tử ShopeePay',
    bnplLabel: 'ShopeePay (SPayLater)',
    color: '#EE4D2D',
    normalReason:
      'Tối ưu nhất khi mua sắm trên sàn TMĐT Shopee với nhiều mã freeship, mã giảm giá độc quyền và thao tác thanh toán 1 chạm.',
    bnplReason:
      'Phù hợp nhất khi mua sắm trên Shopee với 0 VNĐ phí duy trì hàng tháng, trả sau 1 kỳ 0% (đơn đủ điều kiện) và có voucher bù chi phí.',
    normalCaution:
      'Miễn phí rút tiền từ ví ShopeePay về ngân hàng liên kết (tối thiểu 50.000đ/lần, tối đa 10 triệu/lần); riêng chuyển tiền VietQR/ngân hàng bất kỳ áp dụng hạn mức miễn phí tháng riêng trên app.',
    bnplCaution:
      'Phí duy trì 0 VNĐ nhưng trả góp nhiều kỳ từ 2,95%/kỳ (đã gồm VAT); trễ hạn từ ngày thứ 1 bị phạt cố định 30.000 VNĐ/kỳ và tạm đóng băng tài khoản SPayLater.',
  },
  zalopay: {
    id: 'zalopay',
    name: 'ZaloPay',
    normalLabel: 'Ví điện tử ZaloPay',
    bnplLabel: 'ZaloPay (Tài khoản Trả Sau)',
    color: '#0068FF',
    normalReason:
      'Tích hợp trực tiếp ngay trong ứng dụng Zalo, cực kỳ tiện chuyển tiền nhanh cho bạn bè, đồng nghiệp và thanh toán gọn nhẹ.',
    bnplReason:
      'Thuận tiện cho người dùng quen thao tác nhanh gọn trong hệ sinh thái Zalo (đối tác cấp hạn mức Ngân hàng CIMB Việt Nam).',
    normalCaution:
      'Miễn phí 5 giao dịch rút tiền đầu tiên/tháng về ngân hàng liên kết (từ lần thứ 6 thu 0,5%/giao dịch); chuyển nhanh ngoài NH liên kết có hạn mức miễn phí riêng ~5 triệu/tháng.',
    bnplCaution:
      'Phí quản lý 20.000 VNĐ/kỳ sao kê khi có giao dịch/dư nợ; phí chậm trả 30.000–129.000 VNĐ theo bậc dư nợ + lãi quá hạn ~0,17%/ngày; lãi trả góp CIMB tham khảo ~3%/tháng dư nợ giảm dần (xem cụ thể trên app).',
  },
};

/* ============================================================================
   2. CÂU 1 — CÂU LỌC PHÂN NHÁNH (GATEWAY QUESTION)
   ============================================================================ */
const GATEWAY_QUESTION = {
  id: 'gate',
  eyebrow: 'Lá bài khởi đầu • Phân nhánh thông minh',
  text: 'Hiện tại bạn có đang kích hoạt hoặc dự định sử dụng Ví Trả Sau / Mua trước trả sau (MoMo Ví Trả Sau, SPayLater, ZaloPay Trả Sau) không?',
  hint: 'Câu trả lời này giúp hệ thống rút đúng bộ lá bài phù hợp với thói quen dùng ví của bạn.',
  options: [
    {
      label: 'Chỉ dùng ví thường (nạp tiền bao nhiêu tiêu bấy nhiêu)',
      sublabel: 'Rẽ sang Nhánh A (5 câu hỏi — Tối ưu phí lặt vặt & chọn ví phù hợp)',
      branch: 'A',
    },
    {
      label: 'Có đang dùng hoặc dự định dùng Ví Trả Sau / Trả góp',
      sublabel: 'Rẽ sang Nhánh B (7 câu hỏi — Chấm điểm rủi ro thang 100 & cảnh báo CIC)',
      branch: 'B',
    },
  ],
};

/* ============================================================================
   3. BỘ CÂU HỎI NHÁNH A — NGƯỜI DÙNG VÍ THƯỜNG (5 CÂU)
   - Điểm hao hụt phí lặt vặt: A2 (0/15/30) + A3 (0/10/20) + A4 (0/15/30) = tối đa 80đ
   - Gợi ý ví phù hợp: tổng điểm ví từ A1 & A5
   ============================================================================ */
const BRANCH_A_QUESTIONS = [
  {
    id: 'A1',
    eyebrow: 'Nhánh A • Lá bài 1 / 5 • Kênh chi tiêu chính',
    text: 'Kênh chi tiêu chính hằng ngày của bạn khi dùng ví điện tử là gì?',
    hint: 'Dùng để xác định hệ sinh thái ví mang lại nhiều tiện ích nhất cho bạn.',
    options: [
      {
        label: 'Mua sắm sàn TMĐT (Shopee) & săn mã giảm giá',
        lossPoints: 0,
        walletBonus: { shopeepay: 1 },
      },
      {
        label: 'Ăn uống, quét QR ngoài đời & đóng hóa đơn điện/nước',
        lossPoints: 0,
        walletBonus: { momo: 1 },
      },
      {
        label: 'Chuyển tiền nhanh cho bạn bè, đồng nghiệp qua Zalo',
        lossPoints: 0,
        walletBonus: { zalopay: 1 },
      },
    ],
  },
  {
    id: 'A2',
    eyebrow: 'Nhánh A • Lá bài 2 / 5 • Tần suất rút tiền',
    text: 'Tần suất bạn rút tiền từ ví điện tử về tài khoản ngân hàng mỗi tháng?',
    hint: 'Rút tiền vượt hạn mức miễn phí hàng tháng là nguồn gây hao hụt phí phổ biến nhất ở ví thường.',
    options: [
      { label: 'Dưới 5 lần/tháng', lossPoints: 0 },
      { label: '5 – 15 lần/tháng', lossPoints: 15 },
      { label: 'Trên 15 lần/tháng', lossPoints: 30 },
    ],
  },
  {
    id: 'A3',
    eyebrow: 'Nhánh A • Lá bài 3 / 5 • Tần suất giao dịch',
    text: 'Tần suất bạn đóng hóa đơn hoặc chuyển khoản qua ví điện tử?',
    hint: 'Tần suất cao giúp tiện lợi nhưng cũng dễ cộng dồn phí dịch vụ nếu không để ý biểu phí.',
    options: [
      { label: 'Ít khi dùng', lossPoints: 0 },
      { label: 'Vài lần mỗi tháng', lossPoints: 10 },
      { label: 'Hầu như ngày nào cũng dùng', lossPoints: 20 },
    ],
  },
  {
    id: 'A4',
    eyebrow: 'Nhánh A • Lá bài 4 / 5 • Kiểm soát hạn mức miễn phí',
    text: 'Mức độ bạn theo dõi hạn mức rút/chuyển tiền miễn phí của ví đang dùng?',
    hint: 'Nhiều ví chỉ miễn phí theo số lượt hoặc tổng giá trị rút nhất định trong tháng.',
    options: [
      { label: 'Luôn biết rõ hạn mức rút/chuyển miễn phí', lossPoints: 0 },
      { label: 'Thỉnh thoảng mới để ý', lossPoints: 15 },
      { label: 'Không quan tâm, trừ bao nhiêu chịu bấy nhiêu', lossPoints: 30 },
    ],
  },
  {
    id: 'A5',
    eyebrow: 'Nhánh A • Lá bài 5 / 5 • Ưu tiên số 1',
    text: 'Ưu tiên số 1 của bạn khi lựa chọn một ứng dụng ví điện tử là gì?',
    hint: 'Kết hợp với kênh chi tiêu chính ở câu A1 để gợi ý ứng dụng phù hợp nhất.',
    options: [
      {
        label: 'Nhiều voucher / hoàn tiền khi thanh toán',
        lossPoints: 0,
        walletBonus: { shopeepay: 1, momo: 1 },
      },
      {
        label: 'Ít phí lặt vặt, rút và chuyển tiền dễ dàng',
        lossPoints: 0,
        walletBonus: { zalopay: 1 },
      },
      {
        label: 'Hệ sinh thái rộng, đi đâu cũng quét mã được',
        lossPoints: 0,
        walletBonus: { momo: 1 },
      },
    ],
  },
];

/* ============================================================================
   4. BỘ CÂU HỎI NHÁNH B — NGƯỜI DÙNG VÍ TRẢ SAU / TRẢ GÓP (7 CÂU)
   - Tổng điểm rủi ro tối đa: 15 + 20 + 25 + 15 + 15 + 10 + 0 = 100 điểm
   - Ngưỡng: 0–35 (Low Risk) | 36–69 (Medium Risk) | 70–100 (High Risk)
   ============================================================================ */
const BRANCH_B_QUESTIONS = [
  {
    id: 'B1',
    eyebrow: 'Nhánh B • Lá bài 1 / 7 • Thu nhập ròng',
    text: 'Thu nhập ròng hàng tháng hiện tại của bạn đang ở mức nào?',
    hint: 'Thu nhập càng sát chi phí sinh hoạt, biên độ an toàn khi gánh thêm kỳ trả góp càng mỏng.',
    options: [
      { label: 'Trên 10 triệu VNĐ', riskPoints: 0 },
      { label: 'Từ 7 – 10 triệu VNĐ', riskPoints: 10 },
      { label: 'Dưới 7 triệu VNĐ', riskPoints: 15 },
    ],
  },
  {
    id: 'B2',
    eyebrow: 'Nhánh B • Lá bài 2 / 7 • Quỹ dự phòng',
    text: 'Quỹ dự phòng của bạn khi lương về trễ hoặc có việc đột xuất?',
    hint: 'Quỹ dự phòng là “lá chắn” giúp bạn không bị trễ hạn sao kê Ví Trả Sau.',
    options: [
      { label: 'Đủ sống trên 1 tháng', riskPoints: 0 },
      { label: 'Chỉ đủ xoay xở 1 – 2 tuần', riskPoints: 10 },
      { label: 'Không có quỹ dự phòng', riskPoints: 20 },
    ],
  },
  {
    id: 'B3',
    eyebrow: 'Nhánh B • Lá bài 3 / 7 • Mức độ dùng Ví Trả Sau',
    text: 'Mức độ bạn đang sử dụng Ví Trả Sau / Mua trước trả sau (BNPL)?',
    hint: 'Trả góp dài kỳ hoặc từng trễ hạn làm tăng mạnh nguy cơ phí chồng phí.',
    options: [
      {
        label: 'Thỉnh thoảng dùng, luôn trả đủ 100% đúng hạn trong 1 kỳ',
        riskPoints: 5,
      },
      {
        label: 'Hay mua món đồ lớn chia trả góp 3 – 6 tháng',
        riskPoints: 15,
      },
      {
        label: 'Thường xuyên trả góp 6 – 12 tháng hoặc từng trễ hạn thanh toán',
        riskPoints: 25,
      },
    ],
  },
  {
    id: 'B4',
    eyebrow: 'Nhánh B • Lá bài 4 / 7 • Giá trị đơn trả góp',
    text: 'Giá trị trung bình mỗi món đồ bạn thường mua bằng Ví Trả Sau / Trả góp?',
    hint: 'Giá trị món đồ càng lớn, số tiền phí chuyển đổi trả góp tính theo % càng cao.',
    options: [
      { label: 'Dưới 2 triệu VNĐ', riskPoints: 5 },
      { label: 'Từ 2 – 5 triệu VNĐ', riskPoints: 10 },
      { label: 'Trên 5 triệu VNĐ', riskPoints: 15 },
    ],
  },
  {
    id: 'B5',
    eyebrow: 'Nhánh B • Lá bài 5 / 7 • Kịch bản lương về trễ 5 ngày',
    text: 'Nếu công ty trả lương trễ 5 ngày đúng dịp đến hạn sao kê, bạn sẽ xoay xở thế nào?',
    hint: 'Quá hạn trên 5 ngày bắt đầu phát sinh áp lực phạt ngày, khóa hạn mức và nguy cơ CIC.',
    options: [
      { label: 'Vẫn có tiền dự phòng đóng đúng hạn', riskPoints: 0 },
      { label: 'Phải vay tạm người thân / bạn bè', riskPoints: 8 },
      { label: 'Rất dễ bị trễ hạn quá 5 ngày', riskPoints: 15 },
    ],
  },
  {
    id: 'B6',
    eyebrow: 'Nhánh B • Lá bài 6 / 7 • Nhận thức biểu phí',
    text: 'Mức độ bạn nắm rõ biểu phí chuyển đổi trả góp & phí phạt quá hạn của ví đang dùng?',
    hint: 'Chỉ nhìn số tiền góp hàng tháng dễ khiến bạn bỏ qua tổng chi phí thực tế đội thêm.',
    options: [
      { label: 'Đọc kỹ hợp đồng & biết rõ mức phạt', riskPoints: 0 },
      { label: 'Chỉ nhìn số tiền góp mỗi tháng', riskPoints: 5 },
      { label: 'Không biết phí phạt là bao nhiêu', riskPoints: 10 },
    ],
  },
  {
    id: 'B7',
    eyebrow: 'Nhánh B • Lá bài 7 / 7 • Kênh chi tiêu trả sau chính',
    text: 'Kênh chi tiêu trả sau chính của bạn là gì? (Dùng để gợi ý ví phù hợp)',
    hint: 'Câu hỏi này không cộng điểm rủi ro (0đ), chỉ dùng để đề xuất ứng dụng sát nhu cầu nhất.',
    options: [
      {
        label: 'Mua sắm trên Shopee',
        riskPoints: 0,
        suggestWallet: 'shopeepay',
      },
      {
        label: 'Đóng hóa đơn, ăn uống, mua sắm đa nền tảng',
        riskPoints: 0,
        suggestWallet: 'momo',
      },
      {
        label: 'Thanh toán nhanh gọn tích hợp trong Zalo',
        riskPoints: 0,
        suggestWallet: 'zalopay',
      },
    ],
  },
];

/* ============================================================================
   5. BIỂU TƯỢNG SVG THUẦN HÌNH HỌC CHO TỪNG LÁ BÀI KẾT QUẢ (KHÔNG ẢNH BẢN QUYỀN)
   ============================================================================ */
function getCardEmblemSVG(type) {
  if (type === 'jade') {
    // Biểu tượng Sao Ngọc & Lá chắn cân bằng
    return (
      '<svg class="w-36 h-36" viewBox="0 0 160 160" fill="none" aria-hidden="true">' +
      '<circle cx="80" cy="80" r="68" stroke="#0F9D76" stroke-width="1.6" stroke-dasharray="5 4" />' +
      '<circle cx="80" cy="80" r="54" fill="rgba(15, 157, 118, 0.08)" stroke="#C89B3C" stroke-width="1.5" />' +
      '<polygon points="80,22 92,68 138,80 92,92 80,138 68,92 22,80 68,68" fill="rgba(200, 155, 60, 0.16)" stroke="#0F9D76" stroke-width="2" />' +
      '<circle cx="80" cy="80" r="14" fill="#0F9D76" stroke="#F3E3B8" stroke-width="2" />' +
      '<path d="M74 80.5L78 84.5L86.5 75.5" stroke="#FFFDF9" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />' +
      '</svg>'
    );
  }
  if (type === 'amber') {
    // Biểu tượng Đồng hồ cát & Vòng tròn dòng tiền
    return (
      '<svg class="w-36 h-36" viewBox="0 0 160 160" fill="none" aria-hidden="true">' +
      '<circle cx="80" cy="80" r="68" stroke="#D97706" stroke-width="1.6" stroke-dasharray="5 4" />' +
      '<circle cx="80" cy="80" r="54" fill="rgba(217, 119, 6, 0.08)" stroke="#C89B3C" stroke-width="1.5" />' +
      '<polygon points="80,26 128,80 80,134 32,80" fill="rgba(217, 119, 6, 0.12)" stroke="#D97706" stroke-width="2" />' +
      '<circle cx="80" cy="80" r="15" fill="#D97706" stroke="#F3E3B8" stroke-width="2" />' +
      '<path d="M80 73V81M80 86H80.01" stroke="#FFFDF9" stroke-width="2.6" stroke-linecap="round" />' +
      '</svg>'
    );
  }
  // Biểu tượng Cảnh báo Đỏ Rượu Vang
  return (
    '<svg class="w-36 h-36" viewBox="0 0 160 160" fill="none" aria-hidden="true">' +
    '<circle cx="80" cy="80" r="68" stroke="#9E2A4B" stroke-width="1.8" stroke-dasharray="6 4" />' +
    '<circle cx="80" cy="80" r="54" fill="rgba(158, 42, 75, 0.09)" stroke="#C89B3C" stroke-width="1.5" />' +
    '<polygon points="80,24 130,114 30,114" fill="rgba(158, 42, 75, 0.14)" stroke="#9E2A4B" stroke-width="2.2" stroke-linejoin="round" />' +
    '<path d="M80 58V84M80 96H80.02" stroke="#9E2A4B" stroke-width="4" stroke-linecap="round" />' +
    '</svg>'
  );
}

/* ============================================================================
   6. KHỞI TẠO & ĐIỀU PHỐI GAME TRẮC NGHIỆM PHÂN NHÁNH
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  initSakuraMobileMenu();
  initSakuraCardGame();
});

function initSakuraMobileMenu() {
  const btn = document.getElementById('sakura-mobile-btn');
  const menu = document.getElementById('sakura-mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', function () {
    const isHidden = menu.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(!isHidden));
  });
}

function initSakuraCardGame() {
  // Các màn hình chính
  const screenIntro = document.getElementById('screen-intro');
  const screenQuiz = document.getElementById('screen-quiz');
  const screenReveal = document.getElementById('screen-reveal');

  // Phần tử điều khiển màn hình câu hỏi
  const progressLabelEl = document.getElementById('quiz-progress-label');
  const branchBadgeEl = document.getElementById('quiz-branch-badge');
  const progressBarEl = document.getElementById('quiz-progress-bar');
  const questionContentEl = document.getElementById('quiz-question-content');
  const stepEyebrowEl = document.getElementById('quiz-step-eyebrow');
  const questionTextEl = document.getElementById('quiz-question-text');
  const questionHintEl = document.getElementById('quiz-question-hint');
  const optionsListEl = document.getElementById('quiz-options-list');
  const btnPrev = document.getElementById('btn-prev-question');
  const btnStart = document.getElementById('btn-start-game');

  // Phần tử màn hình Lật Lá Bài 3D
  const revealBranchPillEl = document.getElementById('reveal-branch-pill');
  const revealTitleEl = document.getElementById('reveal-title');
  const revealSubtitleEl = document.getElementById('reveal-subtitle');
  const tarotStageEl = document.getElementById('tarot-stage');
  const tarotFlipperEl = document.getElementById('tarot-flipper');
  const tarotBackFaceEl = document.getElementById('tarot-back-face');
  const tarotFrontFaceEl = document.getElementById('tarot-front-face');
  const cardFrontCodeEl = document.getElementById('card-front-code');
  const cardFrontEmblemEl = document.getElementById('card-front-emblem');
  const cardFrontScorePillEl = document.getElementById('card-front-score-pill');
  const cardFrontNameEl = document.getElementById('card-front-name');
  const cardFrontTaglineEl = document.getElementById('card-front-tagline');
  const cardFrontWalletEl = document.getElementById('card-front-wallet');
  const flipBtnWrapperEl = document.getElementById('flip-btn-wrapper');
  const btnFlipCard = document.getElementById('btn-flip-card');
  const btnBackFromReveal = document.getElementById('btn-back-from-reveal');

  // Phần tử bảng giải mã chi tiết
  const resultDetailsPanel = document.getElementById('result-details-panel');
  const detailBranchLabelEl = document.getElementById('detail-branch-label');
  const detailCardTitleEl = document.getElementById('detail-card-title');
  const detailScoreCaptionEl = document.getElementById('detail-score-caption');
  const detailScoreNumberEl = document.getElementById('detail-score-number');
  const detailScoreBarEl = document.getElementById('detail-score-bar');
  const detailScoreScaleEl = document.getElementById('detail-score-scale');
  const detailSummaryTextEl = document.getElementById('detail-summary-text');
  const detailWalletDotEl = document.getElementById('detail-wallet-dot');
  const detailWalletNameEl = document.getElementById('detail-wallet-name');
  const detailWalletBadgeEl = document.getElementById('detail-wallet-badge');
  const detailWalletReasonEl = document.getElementById('detail-wallet-reason');
  const detailWalletCautionEl = document.getElementById('detail-wallet-caution');
  const detailHighRiskBoxEl = document.getElementById('detail-high-risk-box');
  const detailTipsListEl = document.getElementById('detail-tips-list');
  const btnRestart = document.getElementById('btn-restart-game');

  if (!screenIntro || !screenQuiz || !screenReveal) return;

  // Trạng thái trò chơi
  const state = {
    // 'intro' | 'gate' | 'branch' | 'reveal'
    phase: 'intro',
    // 'A' hoặc 'B' sau khi qua câu lọc
    branch: null,
    // Chỉ số câu hiện tại trong nhánh (0..4 cho Nhánh A, 0..6 cho Nhánh B)
    stepIndex: 0,
    // Lưu chỉ số đáp án đã chọn theo ID câu hỏi (vd: { gate: 0, A1: 1, ... })
    answers: {},
    isTransitioning: false,
    isFlipped: false,
  };

  function getActiveQuestions() {
    return state.branch === 'A' ? BRANCH_A_QUESTIONS : BRANCH_B_QUESTIONS;
  }

  function showOnlyScreen(targetScreen) {
    screenIntro.classList.add('hidden');
    screenQuiz.classList.add('hidden');
    screenReveal.classList.add('hidden');
    targetScreen.classList.remove('hidden');
  }

  // Kích hoạt lại animation fade/slide mượt mỗi khi đổi câu hỏi
  function replayCardAnimation() {
    if (!questionContentEl) return;
    questionContentEl.classList.remove('card-enter');
    void questionContentEl.offsetWidth;
    questionContentEl.classList.add('card-enter');
  }

  // Render câu hỏi hiện tại (Câu lọc hoặc câu trong Nhánh A/B)
  function renderCurrentQuestion() {
    showOnlyScreen(screenQuiz);
    replayCardAnimation();

    let currentQuestion;
    if (state.phase === 'gate') {
      currentQuestion = GATEWAY_QUESTION;
      progressLabelEl.textContent = 'Lá bài khởi đầu • Chọn nhánh khảo sát';
      branchBadgeEl.textContent = '✦ Phân nhánh thông minh';
      progressBarEl.style.width = '12%';
    } else {
      const list = getActiveQuestions();
      currentQuestion = list[state.stepIndex];
      const total = list.length;
      const currentNum = state.stepIndex + 1;
      progressLabelEl.textContent = 'Lá bài ' + currentNum + ' / ' + total;
      branchBadgeEl.textContent =
        state.branch === 'A'
          ? '✦ Nhánh A • Ví Thường (5 câu)'
          : '✦ Nhánh B • Ví Trả Sau (7 câu)';
      const pct = Math.round(((currentNum) / (total + 1)) * 100);
      progressBarEl.style.width = Math.max(18, pct) + '%';
    }

    stepEyebrowEl.textContent = currentQuestion.eyebrow;
    questionTextEl.textContent = currentQuestion.text;
    questionHintEl.textContent = currentQuestion.hint || '';

    // Render các nút đáp án
    optionsListEl.innerHTML = '';
    const savedIndex = state.answers[currentQuestion.id];

    currentQuestion.options.forEach(function (option, optIdx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = savedIndex === optIdx;
      btn.className = 'sakura-option-btn' + (isSelected ? ' is-selected' : '');

      const letter = String.fromCharCode(65 + optIdx); // A, B, C
      const sublabelHtml = option.sublabel
        ? '<span class="block mt-1 text-xs text-[#4A2535]/70 font-normal">' +
          option.sublabel +
          '</span>'
        : '';

      btn.innerHTML =
        '<div class="flex items-start gap-3.5">' +
        '<span class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ' +
        (isSelected
          ? 'bg-[#9E2A4B] text-white'
          : 'bg-[#FDE8EE] text-[#9E2A4B] border border-[#C89B3C]/40') +
        '">' +
        (isSelected ? '✦' : letter) +
        '</span>' +
        '<div class="flex-1">' +
        '<span class="block text-sm sm:text-base font-semibold text-[#4A2535] leading-snug">' +
        option.label +
        '</span>' +
        sublabelHtml +
        '</div>' +
        '</div>';

      btn.addEventListener('click', function () {
        handleSelectOption(currentQuestion, optIdx, btn);
      });

      optionsListEl.appendChild(btn);
    });
  }

  // Xử lý khi người dùng bấm chọn 1 đáp án
  function handleSelectOption(question, optionIndex, clickedBtn) {
    if (state.isTransitioning) return;
    state.isTransitioning = true;

    // Highlight ngay nút vừa chọn để phản hồi mượt
    optionsListEl.querySelectorAll('.sakura-option-btn').forEach(function (el) {
      el.classList.remove('is-selected');
    });
    clickedBtn.classList.add('is-selected');

    state.answers[question.id] = optionIndex;

    // Nếu là câu lọc, xác định nhánh A hoặc B
    if (state.phase === 'gate') {
      const chosenBranch = question.options[optionIndex].branch;
      if (state.branch && state.branch !== chosenBranch) {
        // Nếu đổi nhánh, giữ nguyên lựa chọn gate và bắt đầu lại bước 0 của nhánh mới
        state.stepIndex = 0;
      }
      state.branch = chosenBranch;
    }

    setTimeout(function () {
      state.isTransitioning = false;
      if (state.phase === 'gate') {
        state.phase = 'branch';
        state.stepIndex = 0;
        renderCurrentQuestion();
      } else {
        const list = getActiveQuestions();
        if (state.stepIndex < list.length - 1) {
          state.stepIndex += 1;
          renderCurrentQuestion();
        } else {
          state.phase = 'reveal';
          prepareRevealScreen();
        }
      }
    }, 230);
  }

  // Xử lý nút "← Quay lại"
  function handleGoBack() {
    if (state.isTransitioning) return;

    if (state.phase === 'gate') {
      state.phase = 'intro';
      showOnlyScreen(screenIntro);
    } else if (state.phase === 'branch') {
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        renderCurrentQuestion();
      } else {
        state.phase = 'gate';
        renderCurrentQuestion();
      }
    }
  }

  /* ==========================================================================
     TÍNH TOÁN KẾT QUẢ NHÁNH A (VÍ THƯỜNG — 5 CÂU)
     ========================================================================== */
  function evaluateBranchA() {
    let lossScore = 0; // Tối đa 80đ (A2: 30 + A3: 20 + A4: 30)
    const walletVotes = { momo: 0, shopeepay: 0, zalopay: 0 };
    let a1WalletId = null;

    BRANCH_A_QUESTIONS.forEach(function (q) {
      const idx = state.answers[q.id];
      const opt = q.options[idx] || q.options[0];
      lossScore += opt.lossPoints || 0;

      if (opt.walletBonus) {
        Object.keys(opt.walletBonus).forEach(function (wId) {
          walletVotes[wId] = (walletVotes[wId] || 0) + opt.walletBonus[wId];
          if (q.id === 'A1') a1WalletId = wId;
        });
      }
    });

    // Tìm ví có điểm phù hợp cao nhất (nếu hòa điểm ưu tiên theo kênh chi tiêu chính A1)
    let bestWalletId = a1WalletId || 'momo';
    let maxVotes = -1;
    ['momo', 'shopeepay', 'zalopay'].forEach(function (wId) {
      const v = walletVotes[wId];
      if (v > maxVotes || (v === maxVotes && wId === a1WalletId)) {
        maxVotes = v;
        bestWalletId = wId;
      }
    });

    const wallet = WALLET_PROFILES[bestWalletId];
    const isGoodControl = lossScore <= 30;

    if (isGoodControl) {
      return {
        branchLabel: 'Nhánh A • Người dùng Ví Thường (5 lá bài)',
        cardCode: 'NHÁNH A • LÁ BÀI TINH ANH',
        themeClass: 'card-theme-jade',
        emblemType: 'jade',
        cardName: '✦ Lá bài Tinh Anh (Kiểm soát phí tốt)',
        tagline: 'Bạn sử dụng ví thường rất tỉnh táo, hạn chế tốt các khoản phí lặt vặt.',
        scoreCaption: 'Điểm hao hụt phí lặt vặt',
        scoreText: lossScore + ' / 80đ',
        scorePillText: 'Hao hụt thấp: ' + lossScore + ' điểm',
        scorePillClass: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
        barPercent: Math.round((lossScore / 80) * 100),
        barColor: '#0F9D76',
        scaleLabels: ['0đ (Tối ưu)', '30đ (Ranh giới hao hụt)', '80đ (Hao hụt cao)'],
        summary:
          'Chúc mừng! Với mức điểm hao hụt chỉ ' +
          lossScore +
          ' điểm (≤ 30đ), bạn đang tận dụng rất tốt sự tiện lợi của ví điện tử mà không rơi vào bẫy phí giao dịch lặt vặt hay áp lực nợ trả sau.',
        wallet: wallet,
        walletDisplayName: wallet.normalLabel,
        walletReason: wallet.normalReason,
        walletCaution: 'Lưu ý hạn mức miễn phí: ' + wallet.normalCaution,
        showHighRiskBox: false,
        tips: [
          'Tiếp tục theo dõi hạn mức rút tiền miễn phí hàng tháng trên ứng dụng ví (mỗi ví quy định số lần hoặc tổng hạn mức rút miễn phí khác nhau).',
          'Khi cần chuyển tiền nhiều lần cho người thân/đồng nghiệp, ưu tiên dùng chuyển khoản ngân hàng miễn phí (NAPAS 247) thay vì rút nhiều lần nhỏ lẻ từ ví.',
          'Nếu sau này có ý định kích hoạt Ví Trả Sau, hãy đọc trước bảng phí duy trì và thử mô phỏng tại trang Trình bày Dự án.',
        ],
      };
    }

    return {
      branchLabel: 'Nhánh A • Người dùng Ví Thường (5 lá bài)',
      cardCode: 'NHÁNH A • LÁ BÀI HAO HỤT',
      themeClass: 'card-theme-amber',
      emblemType: 'amber',
      cardName: '✦ Lá bài Hao Hụt Âm Thầm (Cần tối ưu phí lặt vặt)',
      tagline: 'Các khoản phí rút tiền và giao dịch nhỏ lẻ đang âm thầm bào mòn thu nhập của bạn.',
      scoreCaption: 'Điểm hao hụt phí lặt vặt',
      scoreText: lossScore + ' / 80đ',
      scorePillText: 'Cần tối ưu: ' + lossScore + ' điểm',
      scorePillClass: 'bg-amber-50 text-amber-800 border border-amber-300',
      barPercent: Math.round((lossScore / 80) * 100),
      barColor: '#D97706',
      scaleLabels: ['0đ (Tối ưu)', '30đ (Ranh giới hao hụt)', '80đ (Hao hụt cao)'],
      summary:
        'Điểm hao hụt của bạn đạt ' +
        lossScore +
        ' điểm (> 30đ). Dù không dùng Ví Trả Sau, thói quen rút tiền về ngân hàng nhiều lần và ít để ý hạn mức miễn phí có thể khiến bạn mất một khoản phí đáng kể mỗi tháng mà không nhận ra.',
      wallet: wallet,
      walletDisplayName: wallet.normalLabel,
      walletReason: wallet.normalReason,
      walletCaution: 'Cần kiểm tra ngay: ' + wallet.normalCaution,
      showHighRiskBox: false,
      tips: [
        'Gom tiền trong ví và rút về ngân hàng thành 1–2 lần/tháng thay vì rút lặt vặt trên 5–15 lần.',
        'Kiểm tra ngay mục “Biểu phí & Hạn mức rút tiền miễn phí” trên ứng dụng ví bạn đang dùng.',
        'Sử dụng nguồn tiền trực tiếp từ tài khoản ngân hàng liên kết khi thanh toán hóa đơn để tránh vòng lặp nạp – rút tốn phí.',
      ],
    };
  }

  /* ==========================================================================
     TÍNH TOÁN KẾT QUẢ NHÁNH B (VÍ TRẢ SAU / TRẢ GÓP — 7 CÂU, TỐI ĐA 100 ĐIỂM)
     ========================================================================== */
  function evaluateBranchB() {
    let riskScore = 0;
    let suggestedWalletId = 'momo';

    BRANCH_B_QUESTIONS.forEach(function (q) {
      const idx = state.answers[q.id];
      const opt = q.options[idx] || q.options[0];
      riskScore += opt.riskPoints || 0;
      if (opt.suggestWallet) {
        suggestedWalletId = opt.suggestWallet;
      }
    });

    const wallet = WALLET_PROFILES[suggestedWalletId] || WALLET_PROFILES.momo;

    // 0 – 35 điểm: Low Risk
    if (riskScore <= 35) {
      return {
        branchLabel: 'Nhánh B • Người dùng Ví Trả Sau / Trả Góp (7 lá bài)',
        cardCode: 'NHÁNH B • LOW RISK (0–35Đ)',
        themeClass: 'card-theme-jade',
        emblemType: 'jade',
        cardName: '✦ Lá bài Cân Bằng (Low Risk)',
        tagline: 'Dòng tiền ổn định và kỷ luật thanh toán tốt giúp bạn kiểm soát rủi ro trả sau.',
        scoreCaption: 'Điểm rủi ro Ví Trả Sau',
        scoreText: riskScore + ' / 100đ',
        scorePillText: 'Low Risk • ' + riskScore + ' / 100đ',
        scorePillClass: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
        barPercent: riskScore,
        barColor: '#0F9D76',
        scaleLabels: ['0đ (An toàn)', '35đ (Cân bằng)', '69đ (Nhạy cảm)', '100đ (Báo động)'],
        summary:
          'Bạn đạt ' +
          riskScore +
          '/100 điểm — thuộc vùng kiểm soát an toàn. Bạn có nền tảng dòng tiền hoặc kỷ luật thanh toán đúng hạn đủ vững để tận dụng tiện ích Ví Trả Sau mà vẫn tránh được bẫy phí phạt.',
        wallet: wallet,
        walletDisplayName: wallet.bnplLabel,
        walletReason: wallet.bnplReason,
        walletCaution: 'Lưu ý duy trì an toàn: ' + wallet.bnplCaution,
        showHighRiskBox: false,
        tips: [
          'Duy trì nguyên tắc thanh toán 100% sao kê đúng hạn trong 1 kỳ miễn lãi; hạn chế chia trả góp dài hạn nếu không có ưu đãi 0% phí chuyển đổi.',
          'Giữ vững quỹ dự phòng tối thiểu 1 tháng chi tiêu cơ bản để không bị động khi lịch trả lương thay đổi.',
          'Định kỳ kiểm tra thông báo cập nhật biểu phí duy trì và điều khoản từ đối tác cấp hạn mức.',
        ],
      };
    }

    // 36 – 69 điểm: Medium Risk
    if (riskScore <= 69) {
      return {
        branchLabel: 'Nhánh B • Người dùng Ví Trả Sau / Trả Góp (7 lá bài)',
        cardCode: 'NHÁNH B • MEDIUM RISK (36–69Đ)',
        themeClass: 'card-theme-amber',
        emblemType: 'amber',
        cardName: '✦ Lá bài Nhạy Cảm Dòng Tiền (Medium Risk)',
        tagline: 'Cẩn trọng phí chuyển đổi trả góp, phí duy trì hàng tháng và biến động ngày nhận lương.',
        scoreCaption: 'Điểm rủi ro Ví Trả Sau',
        scoreText: riskScore + ' / 100đ',
        scorePillText: 'Medium Risk • ' + riskScore + ' / 100đ',
        scorePillClass: 'bg-amber-50 text-amber-800 border border-amber-300',
        barPercent: riskScore,
        barColor: '#D97706',
        scaleLabels: ['0đ (An toàn)', '35đ (Cân bằng)', '69đ (Nhạy cảm)', '100đ (Báo động)'],
        summary:
          'Bạn đạt ' +
          riskScore +
          '/100 điểm — thuộc nhóm Nhạy Cảm Dòng Tiền. Việc kết hợp giữa quỹ dự phòng còn mỏng và thói quen trả góp khiến tổng chi phí thực tế dễ đội lên đáng kể bởi phí chuyển đổi trả góp và phí duy trì hàng tháng.',
        wallet: wallet,
        walletDisplayName: wallet.bnplLabel,
        walletReason: wallet.bnplReason,
        walletCaution: 'Cảnh báo biểu phí: ' + wallet.bnplCaution,
        showHighRiskBox: false,
        tips: [
          'Cảnh giác với phí chuyển đổi trả góp (3/6/12 tháng) và phí duy trì hàng tháng: luôn tính tổng tiền thực trả trước khi bấm xác nhận.',
          'Đặt lịch nhắc thanh toán sao kê sớm hơn 3–5 ngày để phòng rủi ro công ty chuyển lương chậm.',
          'Trích lập quỹ đệm tối thiểu 2–3 triệu VNĐ dành riêng cho nghĩa vụ trả góp cố định và thử mô phỏng chi phí 3 ví ở nút bên dưới.',
        ],
      };
    }

    // 70 – 100 điểm: High Risk
    return {
      branchLabel: 'Nhánh B • Người dùng Ví Trả Sau / Trả Góp (7 lá bài)',
      cardCode: 'NHÁNH B • HIGH RISK (70–100Đ)',
      themeClass: 'card-theme-wine',
      emblemType: 'wine',
      cardName: '✦ Lá bài Cảnh Báo Đỏ (High Risk)',
      tagline: 'Nguy cơ cao rơi vào bẫy phí chồng phí, trễ hạn trên 5 ngày và ảnh hưởng CIC.',
      scoreCaption: 'Điểm rủi ro Ví Trả Sau',
      scoreText: riskScore + ' / 100đ',
      scorePillText: 'High Risk • ' + riskScore + ' / 100đ',
      scorePillClass: 'bg-red-50 text-[#9E2A4B] border border-[#9E2A4B]/50',
      barPercent: riskScore,
      barColor: '#9E2A4B',
      scaleLabels: ['0đ (An toàn)', '35đ (Cân bằng)', '69đ (Nhạy cảm)', '100đ (Báo động)'],
      summary:
        'Bạn đạt ' +
        riskScore +
        '/100 điểm — nằm trong vùng Cảnh Báo Đỏ. Hồ sơ cho thấy áp lực dòng tiền lớn kết hợp tần suất trả góp cao hoặc nguy cơ trễ hạn trên 5 ngày khi lương về chậm. Bạn cần ưu tiên ổn định dòng tiền và tránh phát sinh thêm dư nợ mới.',
      wallet: wallet,
      walletDisplayName: wallet.bnplLabel + ' (Khuyến nghị ưu tiên ví thường trước)',
      walletReason:
        'Nếu xét theo kênh chi tiêu B7, ' +
        wallet.name +
        ' gần với thói quen của bạn nhất. Tuy nhiên ở mức rủi ro hiện tại, bạn nên ưu tiên sử dụng ví thường (nguồn tiền thật) cho đến khi có quỹ dự phòng ổn định.',
      walletCaution: 'Lưu ý khẩn cấp: ' + wallet.bnplCaution,
      showHighRiskBox: true,
      tips: [
        'Tạm dừng mở thêm giao dịch trả góp mới (3–12 tháng) cho đến khi tất toán gọn các khoản dư nợ hiện tại.',
        'Kiểm tra ngay ngày sao kê chính xác và biểu phí phạt quá hạn trên ứng dụng ví đang sử dụng.',
        'Ưu tiên trích thu nhập thanh toán khoản đến hạn trước tiên để tuyệt đối không rơi vào ngưỡng quá hạn trên 5–10 ngày ảnh hưởng CIC.',
      ],
    };
  }

  /* ==========================================================================
     CHUẨN BỊ MÀN HÌNH LÁ BÀI ÚP & XỬ LÝ LẬT LÁ BÀI 3D
     ========================================================================== */
  function prepareRevealScreen() {
    const result = state.branch === 'A' ? evaluateBranchA() : evaluateBranchB();

    // Đặt lại trạng thái lá bài úp mặt trước khi lật
    state.isFlipped = false;
    tarotFlipperEl.classList.remove('is-flipped');
    tarotStageEl.classList.remove('has-flipped');
    flipBtnWrapperEl.classList.remove('hidden');
    resultDetailsPanel.classList.add('hidden');

    revealBranchPillEl.textContent = '✦ ' + result.branchLabel;
    revealTitleEl.textContent = 'Lá Bài Tài Chính Của Bạn Đã Sẵn Sàng';
    revealSubtitleEl.textContent =
      'Chạm vào lá bài úp mặt hoặc nhấn nút bên dưới để lật mở kết quả chi tiết.';

    // Điền trước dữ liệu vào mặt trước lá bài 3D
    tarotFrontFaceEl.className = 'tarot-face tarot-front ' + result.themeClass;
    cardFrontCodeEl.textContent = result.cardCode;
    cardFrontEmblemEl.innerHTML = getCardEmblemSVG(result.emblemType);
    cardFrontScorePillEl.textContent = result.scorePillText;
    cardFrontScorePillEl.className =
      'inline-block px-3.5 py-1 rounded-full text-xs font-bold mb-2 ' + result.scorePillClass;
    cardFrontNameEl.textContent = result.cardName;
    cardFrontTaglineEl.textContent = result.tagline;
    cardFrontWalletEl.textContent = result.wallet.name;

    // Điền dữ liệu vào bảng giải mã chi tiết bên dưới
    detailBranchLabelEl.textContent = result.branchLabel;
    detailCardTitleEl.textContent = result.cardName;
    detailScoreCaptionEl.textContent = result.scoreCaption;
    detailScoreNumberEl.textContent = result.scoreText;
    detailScoreBarEl.style.width = result.barPercent + '%';
    detailScoreBarEl.style.backgroundColor = result.barColor;

    detailScoreScaleEl.innerHTML = '';
    result.scaleLabels.forEach(function (label) {
      const span = document.createElement('span');
      span.textContent = label;
      detailScoreScaleEl.appendChild(span);
    });

    detailSummaryTextEl.textContent = result.summary;

    detailWalletDotEl.style.backgroundColor = result.wallet.color;
    detailWalletNameEl.textContent = result.walletDisplayName;
    detailWalletBadgeEl.textContent =
      state.branch === 'A' ? 'Gợi ý theo A1 & A5' : 'Gợi ý theo B7';
    detailWalletReasonEl.textContent = result.walletReason;
    detailWalletCautionEl.textContent = result.walletCaution;

    // Bật/tắt khung cảnh báo quá hạn trên 5 ngày (chỉ nổi bật ở Nhánh B High Risk 70–100đ)
    if (result.showHighRiskBox) {
      detailHighRiskBoxEl.classList.remove('hidden');
    } else {
      detailHighRiskBoxEl.classList.add('hidden');
    }

    // Render danh sách lời khuyên hành động
    detailTipsListEl.innerHTML = '';
    result.tips.forEach(function (tip) {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2.5 leading-relaxed';
      li.innerHTML =
        '<span class="text-[#C89B3C] font-bold shrink-0 mt-0.5" aria-hidden="true">✦</span>' +
        '<span>' +
        tip +
        '</span>';
      detailTipsListEl.appendChild(li);
    });

    // Điền Phiếu Kết Quả PDF 1 trang A4 đồng bộ với kết quả vừa tính
    state.lastResult = result;
    state.hasSubmittedResult = false;
    populatePrintResultSheet(result);
    document.body.classList.add('has-print-result');

    showOnlyScreen(screenReveal);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Kích hoạt hiệu ứng lật thẻ 3D và hiển thị giải mã chi tiết
  function triggerCardFlip() {
    if (state.isFlipped) return;
    state.isFlipped = true;

    tarotStageEl.classList.add('has-flipped');
    tarotFlipperEl.classList.add('is-flipped');
    flipBtnWrapperEl.classList.add('hidden');

    revealTitleEl.textContent = 'Lá Bài Của Bạn Đã Được Giải Mã!';
    revealSubtitleEl.textContent =
      'Xem chi tiết phân tích rủi ro phí ẩn và ứng dụng ví phù hợp ngay bên dưới.';

    // Đợi lá bài lật gần xong rồi hiện bảng giải mã chi tiết thật mượt
    setTimeout(function () {
      resultDetailsPanel.classList.remove('hidden');
      resultDetailsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 520);

    // Gửi kết quả ẩn danh về Google Sheets (nếu đã cấu hình GOOGLE_SHEETS_WEBAPP_URL)
    if (state.lastResult && !state.hasSubmittedResult) {
      state.hasSubmittedResult = true;
      submitAnonymousResultToSheet(state.lastResult);
    }
  }

  // Reset toàn bộ trò chơi về màn hình chào (Intro)
  function resetGame() {
    state.phase = 'intro';
    state.branch = null;
    state.stepIndex = 0;
    state.answers = {};
    state.isTransitioning = false;
    state.isFlipped = false;

    tarotFlipperEl.classList.remove('is-flipped');
    tarotStageEl.classList.remove('has-flipped');
    resultDetailsPanel.classList.add('hidden');
    document.body.classList.remove('has-print-result');
    state.lastResult = null;
    state.hasSubmittedResult = false;
    showOnlyScreen(screenIntro);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ==========================================================================
     GẮN SỰ KIỆN NÚT BẤM
     ========================================================================== */
  if (btnStart) {
    btnStart.addEventListener('click', function () {
      state.phase = 'gate';
      renderCurrentQuestion();
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', handleGoBack);
  }

  if (btnFlipCard) {
    btnFlipCard.addEventListener('click', triggerCardFlip);
  }

  if (tarotBackFaceEl) {
    tarotBackFaceEl.addEventListener('click', triggerCardFlip);
    tarotBackFaceEl.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        triggerCardFlip();
      }
    });
  }

  if (btnBackFromReveal) {
    btnBackFromReveal.addEventListener('click', function () {
      const list = getActiveQuestions();
      state.phase = 'branch';
      state.stepIndex = list.length - 1;
      renderCurrentQuestion();
    });
  }

  if (btnRestart) {
    btnRestart.addEventListener('click', resetGame);
  }

  /* ==========================================================================
     PHẦN BỔ SUNG: MÃ QR CÔNG KHAI (180x180 + TẢI PNG) & XUẤT PHIẾU PDF 1 TRANG A4
     (Không thay đổi thang điểm 80đ/100đ và logic phân nhánh ở trên)
     ========================================================================== */
  const QUIZ_PUBLIC_URL = 'https://www.kthuxinhiu.name.vn/khao-sat.html';

  function formatVietnamTimestamp(dateObj) {
    const pad = function (n) {
      return n < 10 ? '0' + n : String(n);
    };
    return (
      pad(dateObj.getHours()) +
      ':' +
      pad(dateObj.getMinutes()) +
      ' — ' +
      pad(dateObj.getDate()) +
      '/' +
      pad(dateObj.getMonth() + 1) +
      '/' +
      dateObj.getFullYear()
    );
  }

  // Tạo mã QR sắc nét vào khung đích (#qrcode-khao-sat giữ trực tiếp canvas/img để taiAnhQR() đọc được)
  function renderQrIntoContainer(containerEl, sizePx, keepDirectNodes) {
    if (!containerEl) return;
    containerEl.innerHTML = '';

    if (typeof window.QRCode === 'undefined') {
      containerEl.innerHTML =
        '<div style="font-size:11px;color:#475569;text-align:center;padding:8px;line-height:1.4;">' +
        'Chế độ ngoại tuyến:<br />dùng link chữ bên dưới' +
        '</div>';
      return;
    }

    if (keepDirectNodes) {
      // eslint-disable-next-line no-new
      new window.QRCode(containerEl, {
        text: QUIZ_PUBLIC_URL,
        width: sizePx,
        height: sizePx,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: window.QRCode.CorrectLevel.H,
      });
      return;
    }

    const tempHolder = document.createElement('div');
    tempHolder.style.position = 'fixed';
    tempHolder.style.left = '-9999px';
    tempHolder.style.top = '-9999px';
    document.body.appendChild(tempHolder);

    try {
      // eslint-disable-next-line no-new
      new window.QRCode(tempHolder, {
        text: QUIZ_PUBLIC_URL,
        width: sizePx,
        height: sizePx,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: window.QRCode.CorrectLevel.H,
      });

      const canvas = tempHolder.querySelector('canvas');
      if (canvas) {
        const img = document.createElement('img');
        img.src = canvas.toDataURL('image/png');
        img.alt = 'Mã QR chơi thử Trắc Nghiệm Lá Bài Ví Điện Tử';
        img.width = sizePx;
        img.height = sizePx;
        img.style.width = sizePx + 'px';
        img.style.height = sizePx + 'px';
        img.style.display = 'block';
        containerEl.appendChild(img);
      } else {
        const fallbackImg = tempHolder.querySelector('img');
        if (fallbackImg) {
          fallbackImg.alt = 'Mã QR chơi thử Trắc Nghiệm Lá Bài Ví Điện Tử';
          fallbackImg.style.width = sizePx + 'px';
          fallbackImg.style.height = sizePx + 'px';
          fallbackImg.style.display = 'block';
          containerEl.appendChild(fallbackImg);
        }
      }
    } finally {
      document.body.removeChild(tempHolder);
    }
  }

  // Hàm toàn cục taiAnhQR(): lấy dữ liệu từ canvas/img trong #qrcode-khao-sat và tải xuống PNG có lề trắng sắc nét
  function taiAnhQR() {
    const qrBox = document.getElementById('qrcode-khao-sat');
    const sourceCanvas = qrBox ? qrBox.querySelector('canvas') : null;
    const sourceImg = qrBox ? qrBox.querySelector('img') : null;

    if (!sourceCanvas && !sourceImg) {
      window.alert(
        'Chưa có mã QR để tải (trình duyệt có thể đang ngoại tuyến). Hãy kết nối mạng rồi tải lại trang.'
      );
      return;
    }

    const fileName = 'QR-Khao-Sat-La-Ban-Vi-Dien-Tu.png';
    const exportSize = 560;
    const quietZone = 40;
    const drawSize = exportSize - quietZone * 2;

    const triggerDownload = function (dataUrl) {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = exportSize;
      exportCanvas.height = exportSize;
      const ctx = exportCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, exportSize, exportSize);
      ctx.imageSmoothingEnabled = false;

      if (sourceCanvas) {
        ctx.drawImage(sourceCanvas, quietZone, quietZone, drawSize, drawSize);
        triggerDownload(exportCanvas.toDataURL('image/png'));
        return;
      }

      if (sourceImg && sourceImg.src) {
        if (sourceImg.complete && sourceImg.naturalWidth > 0) {
          ctx.drawImage(sourceImg, quietZone, quietZone, drawSize, drawSize);
          triggerDownload(exportCanvas.toDataURL('image/png'));
        } else {
          triggerDownload(sourceImg.src);
        }
      }
    } catch (err) {
      if (sourceCanvas) {
        triggerDownload(sourceCanvas.toDataURL('image/png'));
      } else if (sourceImg && sourceImg.src) {
        triggerDownload(sourceImg.src);
      }
    }
  }

  window.taiAnhQR = taiAnhQR;

  // Điền đầy đủ nội dung vào Phiếu Kết Quả 1 trang A4 trước khi in/xuất PDF
  function populatePrintResultSheet(result) {
    const pdfBranchEl = document.getElementById('pdf-branch-text');
    const pdfScoreRiskEl = document.getElementById('pdf-score-risk');
    const pdfCardNameEl = document.getElementById('pdf-card-name');
    const pdfSummaryEl = document.getElementById('pdf-summary-text');
    const pdfWalletLineEl = document.getElementById('pdf-wallet-line');
    const pdfHighRiskNoteEl = document.getElementById('pdf-high-risk-note');
    const pdfTipsListEl = document.getElementById('pdf-tips-list');
    const pdfCompletedAtEl = document.getElementById('pdf-completed-at');

    if (pdfBranchEl) pdfBranchEl.textContent = result.branchLabel;
    if (pdfScoreRiskEl) pdfScoreRiskEl.textContent = result.scorePillText;
    if (pdfCardNameEl) pdfCardNameEl.textContent = result.cardName;
    if (pdfSummaryEl) pdfSummaryEl.textContent = result.summary;
    if (pdfWalletLineEl) {
      pdfWalletLineEl.textContent =
        'Ứng dụng ví đề xuất: ' +
        result.walletDisplayName +
        ' — ' +
        result.walletCaution;
    }

    if (pdfHighRiskNoteEl) {
      if (result.showHighRiskBox) {
        pdfHighRiskNoteEl.classList.remove('hidden');
      } else {
        pdfHighRiskNoteEl.classList.add('hidden');
      }
    }

    if (pdfTipsListEl) {
      pdfTipsListEl.innerHTML = '';
      result.tips.slice(0, 3).forEach(function (tip) {
        const li = document.createElement('li');
        li.textContent = tip;
        pdfTipsListEl.appendChild(li);
      });
    }

    const completedAtStr = formatVietnamTimestamp(new Date());
    if (pdfCompletedAtEl) {
      pdfCompletedAtEl.textContent = completedAtStr;
    }
    const detailCompletedAtEl = document.getElementById('detail-completed-at');
    if (detailCompletedAtEl) {
      detailCompletedAtEl.textContent = completedAtStr;
    }

    // Cập nhật Biểu đồ 1 trên Phiếu PDF (tự động nhận diện Nhánh A thang 80đ hoặc Nhánh B thang 100đ)
    const chart1TitleEl = document.getElementById('pdf-chart1-title');
    const chart1BadgeEl = document.getElementById('pdf-chart1-badge');
    const chart1ZonesEl = document.getElementById('pdf-chart1-zones');
    const chart1TicksEl = document.getElementById('pdf-chart1-ticks');
    const chart1LegendEl = document.getElementById('pdf-chart1-legend');
    const scoreFillEl = document.getElementById('pdf-score-fill');
    const scoreMarkerEl = document.getElementById('pdf-score-marker');
    const scoreMarkerLabelEl = document.getElementById('pdf-score-marker-label');

    const isBranchA = state.branch === 'A';
    const rawPct = Math.max(0, Math.min(100, Number(result.barPercent) || 0));
    const markerLeftPct = Math.max(4, Math.min(96, rawPct));
    const shortScoreLabel = String(result.scoreText || '0').split('/')[0].trim() + 'đ';

    if (chart1TitleEl) {
      chart1TitleEl.textContent = isBranchA
        ? '1. Vị trí điểm hao hụt của bạn (Thang 0–80đ)'
        : '1. Vị trí điểm rủi ro của bạn (Thang 0–100đ)';
    }
    if (chart1BadgeEl) {
      chart1BadgeEl.textContent = result.scoreText;
    }
    if (scoreFillEl) {
      scoreFillEl.style.width = rawPct + '%';
      scoreFillEl.style.backgroundColor = result.barColor || '#0F172A';
    }
    if (scoreMarkerEl) {
      scoreMarkerEl.style.left = markerLeftPct + '%';
    }
    if (scoreMarkerLabelEl) {
      scoreMarkerLabelEl.textContent = shortScoreLabel;
    }

    if (chart1ZonesEl) {
      if (isBranchA) {
        chart1ZonesEl.innerHTML =
          '<span class="print-zone-safe" style="width: 37.5%;"></span>' +
          '<span class="print-zone-med" style="width: 62.5%;"></span>';
      } else {
        chart1ZonesEl.innerHTML =
          '<span class="print-zone-safe" style="width: 35%;"></span>' +
          '<span class="print-zone-med" style="width: 34%;"></span>' +
          '<span class="print-zone-high" style="width: 31%;"></span>';
      }
    }

    if (chart1TicksEl) {
      chart1TicksEl.innerHTML = isBranchA
        ? '<span>0đ</span><span>30đ (Ranh giới)</span><span>80đ</span>'
        : '<span>0đ</span><span>35đ</span><span>69đ</span><span>100đ</span>';
    }

    if (chart1LegendEl) {
      chart1LegendEl.innerHTML = isBranchA
        ? '<span><i class="dot-safe"></i>Kiểm soát tốt (0–30đ)</span><span><i class="dot-med"></i>Cần tối ưu phí (31–80đ)</span>'
        : '<span><i class="dot-safe"></i>An toàn (0–35)</span><span><i class="dot-med"></i>Trung bình (36–69)</span><span><i class="dot-high"></i>Rủi ro cao (70–100)</span>';
    }
  }

  // Khởi tạo 3 vị trí mã QR (Màn hình chào 180px nét đen mức H, Màn hình kết quả 84px, Phiếu in PDF 84px)
  renderQrIntoContainer(document.getElementById('qrcode-khao-sat'), 180, true);
  renderQrIntoContainer(document.getElementById('qr-result-mini'), 84, false);
  renderQrIntoContainer(document.getElementById('pdf-sheet-qr'), 84, false);

  // Gắn sự kiện nút "Lưu kết quả thành PDF"
  const btnExportPdf = document.getElementById('btn-export-pdf');
  if (btnExportPdf) {
    btnExportPdf.addEventListener('click', function () {
      const nowStr = formatVietnamTimestamp(new Date());
      const pdfCompletedAtEl = document.getElementById('pdf-completed-at');
      if (pdfCompletedAtEl) pdfCompletedAtEl.textContent = nowStr;
      const detailCompletedAtEl = document.getElementById('detail-completed-at');
      if (detailCompletedAtEl) detailCompletedAtEl.textContent = nowStr;
      window.print();
    });
  }

  /* ==========================================================================
     PHẦN BỔ SUNG: KẾT NỐI GOOGLE SHEETS (GỬI ẨN DANH + BIỂU ĐỒ REALTIME)
     Hướng dẫn: Triển khai scripts/google-apps-script.gs rồi dán 2 đường dẫn
     vào 2 hằng số ngay bên dưới.
     ========================================================================== */
  const GOOGLE_SHEETS_WEBAPP_URL =
    'https://script.google.com/a/macros/ntu.edu.vn/s/AKfycbzs_vvGDedLAE10t2Dbqo_h0e-icmSXHjQQFd8a36i1hp63KyMh-ux30ltS2ML2RMQFTg/exec'; // URL Web App Apps Script chính thức
  const GOOGLE_SHEETS_VIEW_URL =
    'https://docs.google.com/spreadsheets/d/1PzfGRaFHJEYMSNyHMEEMlElMIj79QRZeJ1goZcwIW98/edit?usp=sharing'; // Link xem công khai Google Sheet gốc

  function buildAnonymousPayload(result) {
    const isBranchA = state.branch === 'A';
    const numericScore = Number(String(result.scoreText || '0').split('/')[0].trim()) || 0;
    let riskCategory = 'Low Risk (0-35đ)';
    if (isBranchA) {
      riskCategory =
        numericScore <= 30 ? 'Ví thường - Kiểm soát tốt (<=30đ)' : 'Ví thường - Cần tối ưu (>30đ)';
    } else if (numericScore >= 70) {
      riskCategory = 'High Risk (70-100đ)';
    } else if (numericScore >= 36) {
      riskCategory = 'Medium Risk (36-69đ)';
    }

    return {
      branch: isBranchA ? 'Nhánh A (Ví thường)' : 'Nhánh B (Ví trả sau)',
      score: numericScore,
      maxScore: isBranchA ? 80 : 100,
      riskLevel: riskCategory,
      cardName: result.cardName,
      walletName: result.wallet ? result.wallet.name : '',
    };
  }

  function submitAnonymousResultToSheet(result) {
    if (!GOOGLE_SHEETS_WEBAPP_URL || GOOGLE_SHEETS_WEBAPP_URL.indexOf('https://script.google.com/') !== 0) {
      return;
    }
    const payload = buildAnonymousPayload(result);
    try {
      fetch(GOOGLE_SHEETS_WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      })
        .then(function () {
          setTimeout(loadLiveSurveyStats, 1200);
        })
        .catch(function () {
          // Không làm gián đoạn trải nghiệm người chơi nếu mạng lỗi
        });
    } catch (err) {
      // Bỏ qua lỗi ngoại tuyến
    }
  }

  function renderHorizontalBarRows(containerEl, items, total) {
    if (!containerEl) return;
    const safeTotal = total > 0 ? total : 1;
    containerEl.innerHTML = items
      .map(function (item) {
        const pct = total > 0 ? Math.round((item.count / safeTotal) * 100) : 0;
        const barWidth = item.count > 0 ? Math.max(4, pct) : 0;
        return (
          '<div>' +
          '<div class="flex items-center justify-between gap-2 mb-1">' +
          '<span class="font-semibold text-slate-700">' +
          item.label +
          '</span>' +
          '<span class="font-bold text-[#0F172A] shrink-0">' +
          item.count +
          ' lượt (' +
          pct +
          '%)</span>' +
          '</div>' +
          '<div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">' +
          '<div class="h-full rounded-full transition-all duration-500" style="width:' +
          barWidth +
          '%; background-color:' +
          item.color +
          ';"></div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function loadLiveSurveyStats() {
    const statusEl = document.getElementById('live-stats-status');
    const dashboardEl = document.getElementById('live-stats-dashboard');
    const sheetBtn = document.getElementById('btn-open-google-sheet');
    if (!statusEl || !dashboardEl) return;

    if (sheetBtn && GOOGLE_SHEETS_VIEW_URL && GOOGLE_SHEETS_VIEW_URL.indexOf('https://') === 0) {
      sheetBtn.href = GOOGLE_SHEETS_VIEW_URL;
      sheetBtn.classList.remove('hidden');
    }

    if (!GOOGLE_SHEETS_WEBAPP_URL || GOOGLE_SHEETS_WEBAPP_URL.indexOf('https://script.google.com/') !== 0) {
      dashboardEl.classList.add('hidden');
      statusEl.classList.remove('hidden');
      statusEl.innerHTML =
        '<strong>Chưa kích hoạt liên kết Google Sheets:</strong> Để tự động lưu lượt khảo sát ẩn danh và hiển thị biểu đồ realtime tại đây, hãy triển khai tệp <code>scripts/google-apps-script.gs</code> trên Google Sheet của bạn rồi dán đường link Web App vào biến <code>GOOGLE_SHEETS_WEBAPP_URL</code> trong <code>khao-sat.js</code>.';
      return;
    }

    statusEl.classList.remove('hidden');
    statusEl.textContent = 'Đang tải số liệu thống kê mới nhất từ Google Sheets...';

    fetch(GOOGLE_SHEETS_WEBAPP_URL)
      .then(function (resp) {
        return resp.json();
      })
      .then(function (data) {
        if (!data || !data.ok) {
          throw new Error('Dữ liệu phản hồi không hợp lệ');
        }
        statusEl.classList.add('hidden');
        dashboardEl.classList.remove('hidden');

        const total = Number(data.total || 0);
        const branchA = Number(data.branchA || 0);
        const branchB = Number(data.branchB || 0);
        const avgB = Number(data.avgBranchBScore || 0);

        const totalEl = document.getElementById('stat-total-count');
        const ratioEl = document.getElementById('stat-branch-ratio');
        const avgEl = document.getElementById('stat-avg-b-score');
        const updatedEl = document.getElementById('live-stats-updated-at');

        if (totalEl) totalEl.textContent = total + ' lượt';
        if (ratioEl) ratioEl.textContent = 'A: ' + branchA + ' • B: ' + branchB;
        if (avgEl) avgEl.textContent = branchB > 0 ? avgB + ' / 100đ' : 'Chưa có';
        if (updatedEl) {
          updatedEl.textContent = data.lastUpdated
            ? 'Cập nhật gần nhất: ' + data.lastUpdated + ' (UTC+7)'
            : 'Đã kết nối Google Sheets — chờ lượt khảo sát đầu tiên.';
        }

        const r = data.riskLevels || {};
        renderHorizontalBarRows(
          document.getElementById('live-chart-risk'),
          [
            { label: 'Ví thường — Kiểm soát tốt (≤30đ)', count: Number(r.normalGood || 0), color: '#10B981' },
            { label: 'Ví thường — Cần tối ưu (>30đ)', count: Number(r.normalLoss || 0), color: '#F59E0B' },
            { label: 'Trả sau — Low Risk (0–35đ)', count: Number(r.low || 0), color: '#059669' },
            { label: 'Trả sau — Medium Risk (36–69đ)', count: Number(r.medium || 0), color: '#D97706' },
            { label: 'Trả sau — High Risk (70–100đ)', count: Number(r.high || 0), color: '#9E2A4B' },
          ],
          total
        );

        const w = data.wallets || {};
        renderHorizontalBarRows(
          document.getElementById('live-chart-wallets'),
          [
            { label: 'MoMo', count: Number(w.MoMo || 0), color: '#A50064' },
            { label: 'ShopeePay', count: Number(w.ShopeePay || 0), color: '#EE4D2D' },
            { label: 'ZaloPay', count: Number(w.ZaloPay || 0), color: '#0068FF' },
          ],
          total
        );
      })
      .catch(function () {
        dashboardEl.classList.add('hidden');
        statusEl.classList.remove('hidden');
        statusEl.innerHTML =
          '<strong>Không thể tải số liệu trực tiếp lúc này.</strong> Hãy kiểm tra lại quyền truy cập Web App Google Apps Script đã đặt là <em>Bất kỳ ai (Anyone)</em> và bấm nút <strong>Làm mới số liệu</strong>.';
      });
  }

  const btnRefreshStats = document.getElementById('btn-refresh-live-stats');
  if (btnRefreshStats) {
    btnRefreshStats.addEventListener('click', loadLiveSurveyStats);
  }
  loadLiveSurveyStats();
}
