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
   1. THÔNG TIN 3 ỨNG DỤNG VÍ ĐỂ HIỂN THỊ GỢI Ý KẾT QUẢ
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
      'Phù hợp cho nhu cầu đóng hóa đơn, ăn uống và chi tiêu đa nền tảng khi cần linh hoạt nguồn thanh toán.',
    normalCaution:
      'Lưu ý theo dõi hạn mức rút tiền miễn phí về ngân hàng mỗi tháng để tránh bị trừ phí giao dịch nhỏ lẻ.',
    bnplCaution:
      'Cần kiểm tra kỹ phí duy trì hàng tháng khi phát sinh dư nợ và phí chuyển đổi nếu chia trả góp nhiều kỳ.',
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
      'Phù hợp nhất khi mua sắm trên Shopee có voucher giảm giá bù chi phí và bạn chủ động thanh toán đúng hạn.',
    normalCaution:
      'Kiểm tra số lần rút tiền miễn phí về ngân hàng trong tháng và hạn chế nạp dư quá nhiều nếu ít mua sắm.',
    bnplCaution:
      'Lưu ý kỹ mức phí chuyển đổi trả góp theo từng kỳ hạn (3/6/12 tháng) — tránh trả góp dài hạn khi không có voucher bù phí.',
  },
  zalopay: {
    id: 'zalopay',
    name: 'ZaloPay',
    normalLabel: 'Ví điện tử ZaloPay',
    bnplLabel: 'ZaloPay (Tài khoản Trả Sau)',
    color: '#0068FF',
    normalReason:
      'Tích hợp trực tiếp ngay trong ứng dụng Zalo, cực kỳ tiện chuyển tiền nhanh cho bạn bè, đồng nghiệp và thanh toán gọn nhẹ ít phí lặt vặt.',
    bnplReason:
      'Thuận tiện cho người dùng quen thao tác nhanh gọn ngay trong hệ sinh thái Zalo mà không cần chuyển đổi nhiều ứng dụng.',
    normalCaution:
      'Nên nắm rõ hạn mức rút/chuyển tiền miễn phí hàng tháng và tận dụng chuyển khoản trực tiếp qua tài khoản ngân hàng liên kết khi cần.',
    bnplCaution:
      'Đọc kỹ điều khoản phí phạt chậm trả, đối tác tài chính cấp hạn mức và hạn mức rút tiền trước khi kích hoạt trả sau.',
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
}
