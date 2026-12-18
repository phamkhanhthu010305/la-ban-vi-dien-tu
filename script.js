/**
 * ============================================================================
 * SCRIPT.JS — Logic tương tác cho trang du-an.html ("La Bàn Ví Điện Tử")
 * Website: https://kthuxinhiu.name.vn/
 * Bao gồm:
 *   1. Cấu hình giả định (Placeholder Config) cho Mini Calculator
 *   2. Điều hướng Mobile Menu
 *   3. Hệ thống Chẩn đoán Sức khỏe Ví (Thang điểm 100 — 5 câu hỏi)
 *   4. Mini Calculator — Thanh trượt mô phỏng chi phí thực tế
 * ============================================================================
 */

/* ============================================================================
   1. CẤU HÌNH BIỂU PHÍ TÁCH RIÊNG CHO TỪNG ỨNG DỤNG VÍ (WALLET_FEE_CONFIGS)
   ----------------------------------------------------------------------------
   QUAN TRỌNG: Toàn bộ con số bên dưới là SỐ LIỆU MÔ PHỎNG (Placeholder).
   Sau khi kiểm chứng trực tiếp bằng ảnh chụp màn hình từ biểu phí chính thức
   của MoMo / ShopeePay / ZaloPay, bạn chỉ cần thay thế trực tiếp các giá trị
   số trong từng khối ví bên dưới.

   MỞ RỘNG DỄ DÀNG: Để thêm ví thứ 4 (ví dụ: Viettel Money, VNPay...), bạn chỉ
   cần sao chép một khối đối tượng ví và thêm vào WALLET_FEE_CONFIGS — giao
   diện so sánh và logic đề xuất sẽ tự động nhận diện.
   ============================================================================ */
const WALLET_FEE_CONFIGS = {
  // 1) MoMo — Ví Trả Sau
  momo: {
    id: 'momo',
    name: 'MoMo',
    productName: 'Ví Trả Sau',
    color: '#A50064', // Màu nhận diện hồng đậm MoMo

    // [THAY SỐ THẬT] Phí duy trì/quản lý dịch vụ hàng tháng khi phát sinh dư nợ (VNĐ/tháng)
    monthlyMaintenanceFee: 20000,

    // [THAY SỐ THẬT] Tỷ lệ phí chuyển đổi trả góp tính trên giá trị món đồ (0.036 = 3,6%)
    conversionFeeRates: {
      3: 0.036,  // Kỳ hạn 3 tháng (mô phỏng)
      6: 0.068,  // Kỳ hạn 6 tháng (mô phỏng)
      12: 0.125, // Kỳ hạn 12 tháng (mô phỏng)
    },

    // [THAY SỐ THẬT] Phí phạt chậm trả cố định tối thiểu khi quá hạn > 0 ngày (VNĐ)
    latePaymentBaseFee: 50000,

    // [THAY SỐ THẬT] Tỷ lệ lãi/phí phạt quá hạn mỗi ngày trên kỳ đến hạn (0.0014 = 0,14%/ngày)
    latePaymentDailyRate: 0.0014,

    // [THAY SỐ THẬT] Thông tin hạn mức rút tiền miễn phí (ghi chú tham khảo từ biểu phí ví)
    freeWithdrawalLimit: '[Chờ điền hạn mức rút miễn phí đã kiểm chứng]',

    // Nhóm nhu cầu phù hợp nhất ('ecommerce' | 'daily' | 'transfer')
    primaryNeed: 'daily',

    // Điểm mạnh & điểm cần lưu ý hiển thị trong thẻ và khung đề xuất
    strength: 'Thanh toán hóa đơn, ăn uống, hệ sinh thái rộng',
    caution: 'Phí duy trì khi phát sinh dư nợ',
  },

  // 2) ShopeePay — SPayLater
  shopeepay: {
    id: 'shopeepay',
    name: 'ShopeePay',
    productName: 'SPayLater',
    color: '#EE4D2D', // Màu nhận diện cam ShopeePay

    // [THAY SỐ THẬT] Phí duy trì hàng tháng (VNĐ/tháng — mô phỏng 0đ, phí tập trung vào phí chuyển đổi)
    monthlyMaintenanceFee: 0,

    // [THAY SỐ THẬT] Tỷ lệ phí chuyển đổi trả góp theo từng kỳ hạn (0.045 = 4,5%)
    conversionFeeRates: {
      3: 0.045,  // Kỳ hạn 3 tháng (mô phỏng)
      6: 0.088,  // Kỳ hạn 6 tháng (mô phỏng)
      12: 0.165, // Kỳ hạn 12 tháng (mô phỏng)
    },

    // [THAY SỐ THẬT] Phí phạt chậm trả cố định khi quá hạn > 0 ngày (VNĐ)
    latePaymentBaseFee: 30000,

    // [THAY SỐ THẬT] Tỷ lệ lãi/phí phạt quá hạn mỗi ngày (0.0020 = 0,20%/ngày)
    latePaymentDailyRate: 0.002,

    // [THAY SỐ THẬT] Thông tin hạn mức rút tiền miễn phí
    freeWithdrawalLimit: '[Chờ điền hạn mức rút miễn phí đã kiểm chứng]',

    // Nhóm nhu cầu phù hợp nhất
    primaryNeed: 'ecommerce',

    strength: 'Mua sắm Shopee, nhiều voucher giảm giá',
    caution: 'Phí chuyển đổi trả góp theo từng kỳ hạn',
  },

  // 3) ZaloPay — Tài khoản Trả Sau
  zalopay: {
    id: 'zalopay',
    name: 'ZaloPay',
    productName: 'Tài khoản Trả Sau',
    color: '#0068FF', // Màu nhận diện xanh dương ZaloPay

    // [THAY SỐ THẬT] Phí duy trì hàng tháng khi phát sinh dư nợ (VNĐ/tháng)
    monthlyMaintenanceFee: 15000,

    // [THAY SỐ THẬT] Tỷ lệ phí chuyển đổi trả góp theo từng kỳ hạn (0.032 = 3,2%)
    conversionFeeRates: {
      3: 0.032,  // Kỳ hạn 3 tháng (mô phỏng)
      6: 0.062,  // Kỳ hạn 6 tháng (mô phỏng)
      12: 0.118, // Kỳ hạn 12 tháng (mô phỏng)
    },

    // [THAY SỐ THẬT] Phí phạt chậm trả cố định khi quá hạn > 0 ngày (VNĐ)
    latePaymentBaseFee: 40000,

    // [THAY SỐ THẬT] Tỷ lệ lãi/phí phạt quá hạn mỗi ngày (0.0016 = 0,16%/ngày)
    latePaymentDailyRate: 0.0016,

    // [THAY SỐ THẬT] Thông tin hạn mức rút tiền miễn phí
    freeWithdrawalLimit: '[Chờ điền hạn mức rút miễn phí đã kiểm chứng]',

    // Nhóm nhu cầu phù hợp nhất
    primaryNeed: 'transfer',

    strength: 'Tích hợp sẵn trong Zalo, tiện chuyển tiền & thanh toán nhanh',
    caution: 'Kiểm tra kỹ điều khoản phí chậm trả & hạn mức rút tiền',
  },
};

/* Nhãn hiển thị và ánh xạ 3 nhóm nhu cầu sử dụng chính */
const USAGE_NEED_META = {
  ecommerce: {
    label: 'Mua sắm TMĐT & săn ưu đãi',
    preferredWalletId: 'shopeepay',
    fitSummary:
      'phù hợp nhất nếu bạn thường mua sắm trực tuyến trên Shopee và tận dụng mã giảm giá/voucher đi kèm.',
  },
  daily: {
    label: 'Chi tiêu hằng ngày & đóng hóa đơn',
    preferredWalletId: 'momo',
    fitSummary:
      'phù hợp nhất cho thanh toán điện nước, ăn uống, quét QR hằng ngày nhờ hệ sinh thái điểm chấp nhận rộng.',
  },
  transfer: {
    label: 'Thường xuyên rút/chuyển tiền về ngân hàng',
    preferredWalletId: 'zalopay',
    fitSummary:
      'thuận tiện cho nhu cầu chuyển tiền nhanh trong hệ sinh thái Zalo và thao tác linh hoạt với tài khoản ngân hàng liên kết.',
  },
};

/* ============================================================================
   HÀM TIỆN ÍCH ĐỊNH DẠNG TIỀN TỆ VNĐ
   ============================================================================ */
function formatVND(amount) {
  return Math.round(amount).toLocaleString('vi-VN') + ' VNĐ';
}

/* ============================================================================
   KHỞI TẠO KHI TÀI LIỆU SẴN SÀNG
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  initMobileMenu();
  initWalletHealthQuiz();
  initCostCalculator();
});

/* ============================================================================
   2. MENU ĐIỀU HƯỚNG TRÊN ĐIỆN THOẠI (MOBILE MENU)
   ============================================================================ */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!menuBtn || !mobileMenu) return;

  menuBtn.addEventListener('click', function () {
    const isHidden = mobileMenu.classList.toggle('hidden');
    menuBtn.setAttribute('aria-expanded', String(!isHidden));
  });
}

/* ============================================================================
   3. HỆ THỐNG CHẨN ĐOÁN SỨC KHỎE VÍ — THANG ĐIỂM 100
   - Câu 1 (Thu nhập): 0 / 8 / 15
   - Câu 2 (Quỹ dự phòng): 0 / 10 / 20
   - Câu 3 (Ví trả sau / BNPL): 0 / 15 / 40
   - Câu 4 (Tần suất giao dịch ví): 0 / 5 / 10
   - Câu 5 (Mức độ nắm rõ biểu phí): 0 / 8 / 15
   Tổng tối đa: 100 điểm (35% Dòng tiền + 40% Ví trả sau + 25% Phí & Nhận thức)
   Ngưỡng phân loại:
     - 0–35 điểm: Người dùng kiểm soát tốt (Low Risk) — Xanh lá
     - 36–69 điểm: Người dùng nhạy cảm dòng tiền (Medium Risk) — Vàng cam
     - 70–100 điểm: Vùng cảnh báo bẫy phí & trễ hạn (High Risk) — Đỏ
   ============================================================================ */
function initWalletHealthQuiz() {
  const quizForm = document.getElementById('wallet-quiz-form');
  if (!quizForm) return;

  const errorBox = document.getElementById('quiz-error');
  const errorText = document.getElementById('quiz-error-text');
  const resultSection = document.getElementById('quiz-result');
  const resetBtn = document.getElementById('quiz-reset-btn');

  // Phần tử hiển thị kết quả
  const scoreValueEl = document.getElementById('result-score-value');
  const riskBadgeEl = document.getElementById('result-risk-badge');
  const progressBarEl = document.getElementById('result-progress-bar');
  const warningTitleEl = document.getElementById('result-warning-title');
  const warningDescEl = document.getElementById('result-warning-desc');
  const warningBoxEl = document.getElementById('result-warning-box');
  const actionListEl = document.getElementById('result-action-list');

  // Điểm thành phần theo 3 nhóm trọng số
  const subCashflowEl = document.getElementById('subscore-cashflow');
  const subBnplEl = document.getElementById('subscore-bnpl');
  const subFeeEl = document.getElementById('subscore-fee');

  const questionNames = ['q1', 'q2', 'q3', 'q4', 'q5'];

  // Ẩn thông báo lỗi khi người dùng chọn lại câu trả lời
  quizForm.addEventListener('change', function () {
    if (errorBox && !errorBox.classList.contains('hidden')) {
      errorBox.classList.add('hidden');
    }
  });

  // Xử lý chấm điểm khi gửi form
  quizForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const missingQuestions = [];
    const scores = {};

    questionNames.forEach(function (name, index) {
      const checked = quizForm.querySelector('input[name="' + name + '"]:checked');
      if (!checked) {
        missingQuestions.push(index + 1);
      } else {
        scores[name] = Number(checked.value);
      }
    });

    // Bắt buộc chọn đủ cả 5 câu hỏi
    if (missingQuestions.length > 0) {
      if (errorBox && errorText) {
        errorText.textContent =
          'Vui lòng chọn đáp án cho tất cả 5 câu hỏi trước khi chấm điểm (còn thiếu Câu ' +
          missingQuestions.join(', Câu ') +
          ').';
        errorBox.classList.remove('hidden');
      }
      const firstMissingCard = document.getElementById('question-card-' + missingQuestions[0]);
      if (firstMissingCard) {
        firstMissingCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (errorBox) errorBox.classList.add('hidden');

    // Tính tổng điểm và điểm theo 3 nhóm trọng số (35% - 40% - 25%)
    const cashflowScore = scores.q1 + scores.q2; // Tối đa 35đ
    const bnplScore = scores.q3;                 // Tối đa 40đ
    const feeAwarenessScore = scores.q4 + scores.q5; // Tối đa 25đ
    const totalScore = cashflowScore + bnplScore + feeAwarenessScore;

    // Xác định mức độ rủi ro theo ngưỡng chuẩn
    let profile;
    if (totalScore <= 35) {
      profile = {
        label: 'Người dùng kiểm soát tốt (Low Risk)',
        badgeClass: 'risk-badge-low',
        barClass: 'bg-emerald-500',
        scoreTextClass: 'text-emerald-700',
        warningBoxClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        warningTitle: 'Rủi ro trễ hạn & ảnh hưởng CIC ở mức thấp',
        warningDesc:
          'Dòng tiền và thói quen sử dụng ví điện tử của bạn đang trong vùng an toàn. Khả năng phát sinh phí phạt chậm trả hay ảnh hưởng lịch sử tín dụng CIC là thấp nếu bạn duy trì kỷ luật hiện tại.',
        actions: [
          'Tiếp tục ưu tiên ví thường (nguồn tiền thật) và chỉ dùng ví trả sau khi chắc chắn thanh toán 100% đúng hạn.',
          'Duy trì quỹ dự phòng tối thiểu bằng 1–2 tháng chi tiêu cơ bản để không bị động khi lương về chậm.',
          'Kiểm tra định kỳ thông báo thay đổi biểu phí rút tiền/chuyển khoản từ nhà cung cấp ví.',
        ],
      };
    } else if (totalScore <= 69) {
      profile = {
        label: 'Người dùng nhạy cảm dòng tiền (Medium Risk)',
        badgeClass: 'risk-badge-medium',
        barClass: 'bg-amber-500',
        scoreTextClass: 'text-amber-700',
        warningBoxClass: 'bg-amber-50 border-amber-200 text-amber-900',
        warningTitle: 'Cảnh báo nhạy cảm dòng tiền khi lương về trễ 3–5 ngày',
        warningDesc:
          'Bạn đang nằm trong nhóm dễ bị tổn thương bởi phí ẩn và biến động ngày nhận lương. Chỉ cần một kỳ lương trễ hoặc một khoản trả góp cộng dồn phí chuyển đổi, chi phí thực tế có thể đội lên đáng kể và tiềm ẩn rủi ro ghi nhận quá hạn lên CIC.',
        actions: [
          'Đọc lại bảng biểu phí chuyển đổi trả góp, phí duy trì và mức phí phạt trễ hạn của ví đang sử dụng trước khi mua trả góp.',
          'Cài lịch nhắc thanh toán trước ngày đến hạn ít nhất 3–5 ngày để phòng trường hợp lương về chậm.',
          'Xây dựng quỹ đệm khẩn cấp tối thiểu 2–3 triệu VNĐ dành riêng cho các khoản đến hạn cố định.',
          'Gom các giao dịch nhỏ lẻ hoặc tận dụng ngân hàng miễn phí chuyển khoản (NAPAS 247) thay vì rút/chuyển quá nhiều lần qua ví có thu phí.',
        ],
      };
    } else {
      profile = {
        label: 'Vùng cảnh báo bẫy phí & trễ hạn (High Risk)',
        badgeClass: 'risk-badge-high',
        barClass: 'bg-red-600',
        scoreTextClass: 'text-red-700',
        warningBoxClass: 'bg-red-50 border-red-200 text-red-900',
        warningTitle: 'CẢNH BÁO CAO: Nguy cơ bẫy phí chồng phí và ảnh hưởng điểm tín dụng CIC',
        warningDesc:
          'Hồ sơ của bạn cho thấy sự kết hợp rủi ro cao giữa thu nhập/quỹ dự phòng mỏng và việc phụ thuộc vào Ví trả sau/trả góp dài kỳ. Nếu trễ hạn thanh toán, lãi phạt và phí chậm trả sẽ cộng dồn rất nhanh, đồng thời khoản nợ trả sau (do đối tác tài chính/ngân hàng cấp hạn mức) có nguy cơ bị báo cáo nợ quá hạn lên CIC, gây khó khăn khi vay vốn hoặc mở thẻ tín dụng sau này.',
        actions: [
          'Tạm dừng ngay việc mở thêm giao dịch trả góp mới (3–12 tháng) cho đến khi tất toán dứt điểm các kỳ hiện tại.',
          'Lập danh sách toàn bộ dư nợ ví trả sau kèm ngày đến hạn chính xác và ưu tiên trích lương thanh toán đầu tiên.',
          'Kiểm tra ngay hợp đồng điện tử/biểu phí phạt chậm trả trên ứng dụng ví để tránh bất ngờ khi thiếu tiền.',
          'Sử dụng công cụ Mini Calculator ngay bên dưới để ước lượng phần chi phí đội thêm nếu lương về trễ.',
        ],
      };
    }

    // Cập nhật giao diện kết quả
    scoreValueEl.textContent = totalScore + ' / 100';
    scoreValueEl.className = 'text-3xl sm:text-4xl font-extrabold tracking-tight ' + profile.scoreTextClass;

    riskBadgeEl.textContent = profile.label;
    riskBadgeEl.className =
      'inline-flex items-center px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold ' +
      profile.badgeClass;

    progressBarEl.style.width = totalScore + '%';
    progressBarEl.className =
      'h-full rounded-full transition-all duration-500 ease-out ' + profile.barClass;
    progressBarEl.setAttribute('aria-valuenow', String(totalScore));

    if (subCashflowEl) subCashflowEl.textContent = cashflowScore + ' / 35đ';
    if (subBnplEl) subBnplEl.textContent = bnplScore + ' / 40đ';
    if (subFeeEl) subFeeEl.textContent = feeAwarenessScore + ' / 25đ';

    warningBoxEl.className = 'p-4 rounded-xl border ' + profile.warningBoxClass;
    warningTitleEl.textContent = profile.warningTitle;
    warningDescEl.textContent = profile.warningDesc;

    // Render danh sách gợi ý hành động
    actionListEl.innerHTML = '';
    profile.actions.forEach(function (item) {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed';
      li.innerHTML =
        '<span class="mt-1.5 w-1.5 h-1.5 rounded-full bg-navy-700 shrink-0" aria-hidden="true"></span>' +
        '<span>' +
        item +
        '</span>';
      actionListEl.appendChild(li);
    });

    // Hiển thị khung kết quả và cuộn mượt tới đó
    resultSection.classList.remove('hidden');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // Nút làm lại khảo sát
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      quizForm.reset();
      if (errorBox) errorBox.classList.add('hidden');
      if (resultSection) resultSection.classList.add('hidden');
      const sectionTop = document.getElementById('chan-doan');
      if (sectionTop) {
        sectionTop.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
}

/* ============================================================================
   4. MINI CALCULATOR — SO SÁNH PHÍ TỪNG VÍ & ĐỀ XUẤT PHÙ HỢP
   Điều khiển đầu vào:
     1) Giá trị món đồ: 1.000.000 – 20.000.000 VNĐ (mặc định 5.000.000 VNĐ)
     2) Kỳ hạn trả góp: 3, 6, 12 tháng (mặc định 6 tháng)
     3) Số ngày dự kiến lương về trễ: 0 – 10 ngày (mặc định 5 ngày)
     4) Nhu cầu sử dụng chính: ecommerce | daily (mặc định) | transfer
   ============================================================================ */
function calculateWalletCost(wallet, principal, termMonths, delayDays) {
  const conversionRate =
    (wallet.conversionFeeRates && wallet.conversionFeeRates[termMonths]) || 0.065;
  const conversionFee = principal * conversionRate;
  const maintenanceFee = (wallet.monthlyMaintenanceFee || 0) * termMonths;
  const totalConversionAndMaint = conversionFee + maintenanceFee;

  // Ước tính khoản góp mỗi tháng (chưa tính phạt trễ hạn)
  const monthlyPayment = (principal + totalConversionAndMaint) / termMonths;

  // Phí phạt trễ hạn ước tính khi số ngày lương về trễ > 0
  let lateFee = 0;
  if (delayDays > 0) {
    const installmentBase = (principal + conversionFee) / termMonths;
    const dailyPenalty =
      installmentBase * (wallet.latePaymentDailyRate || 0) * delayDays;
    lateFee = (wallet.latePaymentBaseFee || 0) + dailyPenalty;
  }

  const totalExtraCost = totalConversionAndMaint + lateFee;
  const extraPercent = principal > 0 ? (totalExtraCost / principal) * 100 : 0;
  const grandTotal = principal + totalExtraCost;

  return {
    wallet: wallet,
    principal: principal,
    termMonths: termMonths,
    delayDays: delayDays,
    conversionRate: conversionRate,
    conversionFee: conversionFee,
    maintenanceFee: maintenanceFee,
    totalConversionAndMaint: totalConversionAndMaint,
    monthlyPayment: monthlyPayment,
    lateFee: lateFee,
    totalExtraCost: totalExtraCost,
    extraPercent: extraPercent,
    grandTotal: grandTotal,
  };
}

function initCostCalculator() {
  const priceSlider = document.getElementById('calc-price-slider');
  const delaySlider = document.getElementById('calc-delay-slider');
  const termButtons = document.querySelectorAll('.calc-term-btn');
  const needButtons = document.querySelectorAll('.calc-need-btn');
  const comparisonGrid = document.getElementById('wallet-comparison-grid');

  if (!priceSlider || !delaySlider || termButtons.length === 0 || !comparisonGrid) {
    return;
  }

  // Giá trị mặc định chuẩn
  const DEFAULT_PRICE = 5000000;
  const DEFAULT_TERM = 6;
  const DEFAULT_DELAY_DAYS = 5;
  const DEFAULT_NEED = 'daily';

  // Nguồn trạng thái duy nhất cho nút chọn kỳ hạn & nhu cầu
  let selectedTerm = DEFAULT_TERM;
  let selectedNeed = DEFAULT_NEED;

  // Nhãn hiển thị đầu vào
  const priceDisplayEl = document.getElementById('calc-price-display');
  const delayDisplayEl = document.getElementById('calc-delay-display');
  const termDisplayEl = document.getElementById('calc-term-display');
  const scenarioSummaryEl = document.getElementById('calc-scenario-summary');

  // Phần tử khung Đề xuất thông minh (Smart Recommendation Box)
  const recHeadlineEl = document.getElementById('rec-headline');
  const recReasonEl = document.getElementById('rec-reason');
  const recFeeNoteEl = document.getElementById('rec-fee-note');
  const recDelayWarningEl = document.getElementById('rec-delay-warning');
  const recDelayWarningTextEl = document.getElementById('rec-delay-warning-text');

  // Phần tử khối Cảnh báo đỏ nổi bật khi quá hạn >= 5 ngày
  const overdueWarningBoxEl = document.getElementById('overdue-warning-box');
  const overdueAlarmBadgeEl = document.getElementById('overdue-alarm-badge');

  // Lớp CSS cho nút đang chọn (active) và chưa chọn (inactive)
  const ACTIVE_BTN_CLASSES = [
    'border-2',
    'border-navy-600',
    'bg-navy-50',
    'font-bold',
    'text-navy-900',
    'shadow-sm',
  ];
  const INACTIVE_BTN_CLASSES = [
    'border',
    'border-slate-200',
    'bg-white',
    'font-semibold',
    'text-slate-700',
    'hover:border-blue-300',
    'hover:bg-slate-50',
  ];

  // Đồng bộ giao diện viền xanh (active) cho nút kỳ hạn 3 / 6 / 12 tháng
  function syncTermButtonsUI() {
    termButtons.forEach(function (btn) {
      const btnTerm = Number(btn.getAttribute('data-term'));
      const isActive = btnTerm === selectedTerm;
      btn.setAttribute('aria-checked', String(isActive));

      if (isActive) {
        btn.classList.remove.apply(btn.classList, INACTIVE_BTN_CLASSES);
        btn.classList.add.apply(btn.classList, ACTIVE_BTN_CLASSES);
      } else {
        btn.classList.remove.apply(btn.classList, ACTIVE_BTN_CLASSES);
        btn.classList.add.apply(btn.classList, INACTIVE_BTN_CLASSES);
      }
    });
  }

  // Đồng bộ giao diện viền xanh (active) cho 3 nút nhu cầu sử dụng chính
  function syncNeedButtonsUI() {
    needButtons.forEach(function (btn) {
      const btnNeed = btn.getAttribute('data-need');
      const isActive = btnNeed === selectedNeed;
      btn.setAttribute('aria-checked', String(isActive));

      if (isActive) {
        btn.classList.remove.apply(btn.classList, INACTIVE_BTN_CLASSES);
        btn.classList.add.apply(btn.classList, ACTIVE_BTN_CLASSES);
      } else {
        btn.classList.remove.apply(btn.classList, ACTIVE_BTN_CLASSES);
        btn.classList.add.apply(btn.classList, INACTIVE_BTN_CLASSES);
      }
    });
  }

  // Tô màu phần đã kéo trên thanh trượt khớp chính xác với vị trí chấm tròn
  function updateSliderTrackFill(slider, fillColor) {
    const min = Number(slider.min) || 0;
    const max = Number(slider.max) || 100;
    const val = Number(slider.value);
    const percent = max > min ? ((val - min) / (max - min)) * 100 : 0;
    slider.style.background =
      'linear-gradient(to right, ' +
      fillColor +
      ' 0%, ' +
      fillColor +
      ' ' +
      percent +
      '%, #dbeafe ' +
      percent +
      '%, #dbeafe 100%)';
  }

  // Render 3 thẻ so sánh ngang hàng (tự mở rộng nếu thêm ví thứ 4 vào WALLET_FEE_CONFIGS)
  function renderWalletComparisonCards(results, minExtraCost) {
    comparisonGrid.innerHTML = '';

    results.forEach(function (item) {
      const w = item.wallet;
      const isCheapest = Math.abs(item.totalExtraCost - minExtraCost) < 1;

      const card = document.createElement('article');
      card.className =
        'rounded-2xl bg-white overflow-hidden flex flex-col justify-between transition-all ' +
        (isCheapest
          ? 'border-2 border-emerald-500 shadow-md'
          : 'border border-slate-200 shadow-sm hover:border-slate-300');

      const cheapestBadgeHtml = isCheapest
        ? '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap">✦ Tổng phí thấp nhất</span>'
        : '';

      const maintText =
        w.monthlyMaintenanceFee > 0
          ? formatVND(w.monthlyMaintenanceFee) + '/tháng × ' + item.termMonths + 'T'
          : '0 VNĐ/tháng (mô phỏng)';

      const lateFeeTextClass = item.delayDays > 0 ? 'text-red-600' : 'text-emerald-700';
      const lateFeeSubText =
        item.delayDays > 0
          ? 'Quá hạn ' + item.delayDays + ' ngày (phí cố định + lãi ngày)'
          : 'Không phát sinh phạt khi trả đúng hạn';

      card.innerHTML =
        // Vạch màu nhận diện ở đỉnh thẻ
        '<div class="h-2 w-full" style="background-color: ' +
        w.color +
        '"></div>' +
        '<div class="p-5 flex-1 flex flex-col justify-between">' +
        '<div>' +
        // Tiêu đề ví & huy hiệu tiết kiệm nhất
        '<div class="flex items-start justify-between gap-2 pb-4 border-b border-slate-100">' +
        '<div>' +
        '<h4 class="text-lg font-extrabold text-navy-900 leading-tight">' +
        w.name +
        '</h4>' +
        '<p class="text-xs font-medium text-slate-500 mt-0.5">' +
        w.productName +
        '</p>' +
        '</div>' +
        cheapestBadgeHtml +
        '</div>' +
        // Các chỉ số chi phí chi tiết
        '<div class="mt-4 space-y-3 text-sm">' +
        // 1. Ước tính trả góp mỗi tháng
        '<div class="flex items-baseline justify-between gap-2">' +
        '<span class="text-slate-600 text-xs">Ước tính trả góp/tháng</span>' +
        '<span class="font-bold text-navy-900 text-right">' +
        formatVND(item.monthlyPayment) +
        '</span>' +
        '</div>' +
        // 2. Phí chuyển đổi + Phí duy trì ước tính
        '<div class="p-3 rounded-xl bg-amber-50/60 border border-amber-100">' +
        '<div class="flex items-baseline justify-between gap-2">' +
        '<span class="text-xs font-semibold text-amber-900">Phí chuyển đổi + duy trì</span>' +
        '<span class="font-bold text-amber-800 text-right">' +
        formatVND(item.totalConversionAndMaint) +
        '</span>' +
        '</div>' +
        '<p class="mt-1 text-[11px] text-amber-900/75 leading-snug">' +
        'Chuyển đổi ~' +
        (item.conversionRate * 100).toFixed(1) +
        '% (' +
        formatVND(item.conversionFee) +
        ') • Duy trì: ' +
        maintText +
        '</p>' +
        '</div>' +
        // 3. Phí phạt trễ hạn ước tính
        '<div class="p-3 rounded-xl ' +
        (item.delayDays > 0
          ? 'bg-red-50/70 border border-red-100'
          : 'bg-emerald-50/60 border border-emerald-100') +
        '">' +
        '<div class="flex items-baseline justify-between gap-2">' +
        '<span class="text-xs font-semibold ' +
        (item.delayDays > 0 ? 'text-red-900' : 'text-emerald-900') +
        '">Phí phạt trễ hạn ước tính</span>' +
        '<span class="font-bold ' +
        lateFeeTextClass +
        ' text-right">' +
        formatVND(item.lateFee) +
        '</span>' +
        '</div>' +
        '<p class="mt-1 text-[11px] ' +
        (item.delayDays > 0 ? 'text-red-900/75' : 'text-emerald-900/75') +
        ' leading-snug">' +
        lateFeeSubText +
        '</p>' +
        '</div>' +
        '</div>' +
        // Điểm mạnh & Lưu ý ngắn gọn
        '<div class="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">' +
        '<p><strong class="text-navy-900">Điểm mạnh:</strong> ' +
        w.strength +
        '.</p>' +
        '<p><strong class="text-slate-700">Lưu ý:</strong> ' +
        w.caution +
        '.</p>' +
        '</div>' +
        '</div>' +
        // Tổng chi phí đội thêm ngoài giá gốc
        '<div class="mt-5 pt-4 border-t border-slate-200">' +
        '<p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Tổng chi phí đội thêm ngoài giá gốc</p>' +
        '<div class="mt-1 flex items-baseline justify-between gap-2">' +
        '<span class="text-xl font-extrabold" style="color: ' +
        (isCheapest ? '#047857' : '#0b1f3a') +
        '">+' +
        formatVND(item.totalExtraCost) +
        '</span>' +
        '<span class="text-xs font-bold px-2 py-0.5 rounded-md ' +
        (isCheapest
          ? 'bg-emerald-100 text-emerald-800'
          : 'bg-slate-100 text-slate-700') +
        '">+' +
        item.extraPercent.toFixed(1) +
        '%</span>' +
        '</div>' +
        '<p class="mt-1 text-[11px] text-slate-500">Tổng thực trả ước tính: <strong class="text-slate-700">' +
        formatVND(item.grandTotal) +
        '</strong></p>' +
        '</div>' +
        '</div>';

      comparisonGrid.appendChild(card);
    });
  }

  // Cập nhật khung "Đề xuất ví phù hợp nhất cho bạn" (Smart Recommendation Box)
  function updateSmartRecommendation(results, cheapestResult, delayDays) {
    const needInfo = USAGE_NEED_META[selectedNeed] || USAGE_NEED_META.daily;
    const preferredResult =
      results.find(function (r) {
        return r.wallet.id === needInfo.preferredWalletId;
      }) || cheapestResult;

    const prefWallet = preferredResult.wallet;
    const cheapWallet = cheapestResult.wallet;

    if (prefWallet.id === cheapWallet.id) {
      if (recHeadlineEl) {
        recHeadlineEl.textContent =
          'Ưu tiên ' +
          prefWallet.name +
          ' (' +
          prefWallet.productName +
          ') — Vừa khớp nhu cầu vừa có tổng phí ước tính thấp nhất';
      }
      if (recReasonEl) {
        recReasonEl.innerHTML =
          'Với nhu cầu <strong>“' +
          needInfo.label +
          '”</strong>, <strong>' +
          prefWallet.name +
          '</strong> ' +
          needInfo.fitSummary +
          ' Trong kịch bản trả góp hiện tại, ví này cũng tiết kiệm chi phí nhất với tổng phí đội thêm ước tính là <strong>+' +
          formatVND(preferredResult.totalExtraCost) +
          ' (+' +
          preferredResult.extraPercent.toFixed(1) +
          '%)</strong>.';
      }
    } else {
      const feeDiff = preferredResult.totalExtraCost - cheapestResult.totalExtraCost;
      if (recHeadlineEl) {
        recHeadlineEl.textContent =
          'Ưu tiên tiện ích: ' +
          prefWallet.name +
          ' (' +
          prefWallet.productName +
          ') • Tối ưu chi phí: ' +
          cheapWallet.name +
          ' (' +
          cheapWallet.productName +
          ')';
      }
      if (recReasonEl) {
        recReasonEl.innerHTML =
          'Với nhu cầu <strong>“' +
          needInfo.label +
          '”</strong>, bạn nên ưu tiên <strong>' +
          prefWallet.name +
          '</strong> — ứng dụng này ' +
          needInfo.fitSummary +
          ' Tuy nhiên, nếu mục tiêu hàng đầu là giảm tổng phí trả góp, <strong>' +
          cheapWallet.name +
          '</strong> đang có tổng chi phí mô phỏng thấp hơn khoảng <strong>' +
          formatVND(feeDiff) +
          '</strong> trong kịch bản này.';
      }
    }

    if (recFeeNoteEl) {
      recFeeNoteEl.innerHTML =
        '<strong>Điểm cần lưu ý về biểu phí:</strong> Với ' +
        prefWallet.name +
        ', hãy kiểm tra kỹ <em>“' +
        prefWallet.caution +
        '”</em> trước khi xác nhận giao dịch (và đối chiếu thêm hạn mức rút tiền miễn phí của ví thường nếu hay rút tiền về ngân hàng).';
    }

    // Cảnh báo đỏ nhạt khi số ngày dự kiến lương về trễ > 0
    if (recDelayWarningEl && recDelayWarningTextEl) {
      if (delayDays > 0) {
        recDelayWarningTextEl.innerHTML =
          '<strong>Cảnh báo trễ hạn (' +
          delayDays +
          ' ngày) &amp; rủi ro CIC:</strong> Cả 3 ví (MoMo, ShopeePay, ZaloPay) đều áp dụng phí/lãi phạt quá hạn và khoản dư nợ trả sau có nguy cơ bị ghi nhận chậm trả lên hệ thống thông tin tín dụng <strong>CIC</strong>. Nếu ngày nhận lương chưa ổn định hoặc chưa có quỹ dự phòng, bạn nên dùng <strong>ví thường (tiền có sẵn)</strong> thay vì kích hoạt tính năng trả sau.';
        recDelayWarningEl.classList.remove('hidden');
      } else {
        recDelayWarningEl.classList.add('hidden');
      }
    }
  }

  // Tính toán tổng hợp & cập nhật toàn bộ giao diện Phần 2.3
  function updateCalculation() {
    const principal = Number(priceSlider.value);
    const termMonths = selectedTerm;
    const delayDays = Number(delaySlider.value);

    // Đồng bộ màu thanh trượt theo vị trí chấm tròn
    updateSliderTrackFill(priceSlider, '#132f57');
    updateSliderTrackFill(delaySlider, delayDays > 0 ? '#dc2626' : '#10b981');

    // Cập nhật nhãn hiển thị các điều khiển
    if (priceDisplayEl) priceDisplayEl.textContent = formatVND(principal);
    if (termDisplayEl) termDisplayEl.textContent = termMonths + ' tháng';
    if (delayDisplayEl) {
      delayDisplayEl.textContent =
        delayDays === 0 ? '0 ngày (Trả đúng hạn)' : delayDays + ' ngày';
      delayDisplayEl.className =
        'text-base font-extrabold bg-white px-3 py-1 rounded-lg border ' +
        (delayDays > 0
          ? 'text-red-600 border-red-100'
          : 'text-emerald-700 border-emerald-200');
    }
    if (scenarioSummaryEl) {
      scenarioSummaryEl.textContent =
        'Giá gốc: ' +
        formatVND(principal) +
        ' • Kỳ hạn: ' +
        termMonths +
        ' tháng • ' +
        (delayDays === 0 ? 'Trả đúng hạn' : 'Trễ: ' + delayDays + ' ngày');
    }

    // Tính toán độc lập cho từng ví trong WALLET_FEE_CONFIGS
    const walletList = Object.values(WALLET_FEE_CONFIGS);
    const results = walletList.map(function (wallet) {
      return calculateWalletCost(wallet, principal, termMonths, delayDays);
    });

    // Tìm ví có tổng chi phí đội thêm thấp nhất
    let cheapestResult = results[0];
    results.forEach(function (res) {
      if (res.totalExtraCost < cheapestResult.totalExtraCost) {
        cheapestResult = res;
      }
    });

    renderWalletComparisonCards(results, cheapestResult.totalExtraCost);
    updateSmartRecommendation(results, cheapestResult, delayDays);
    updateOverdueWarningState(delayDays);
  }

  // Làm nổi bật khối cảnh báo đỏ và bật nhãn báo động khi số ngày trễ >= 5 ngày
  function updateOverdueWarningState(delayDays) {
    if (!overdueWarningBoxEl || !overdueAlarmBadgeEl) return;

    if (delayDays >= 5) {
      overdueAlarmBadgeEl.classList.remove('hidden');
      overdueWarningBoxEl.className =
        'mt-6 rounded-2xl border-2 border-red-500 bg-[#FEF2F2] p-6 shadow-md ring-4 ring-red-100 transition-all';
    } else {
      overdueAlarmBadgeEl.classList.add('hidden');
      overdueWarningBoxEl.className =
        'mt-6 rounded-2xl border border-red-300 bg-[#FEF2F2] p-6 shadow-sm transition-all';
    }
  }

  // Khôi phục đúng trạng thái mặc định (5.000.000 VNĐ | 6 tháng | 5 ngày | Chi tiêu hằng ngày)
  function applyDefaultState() {
    priceSlider.min = '1000000';
    priceSlider.max = '20000000';
    priceSlider.step = '500000';
    priceSlider.value = String(DEFAULT_PRICE);

    delaySlider.min = '0';
    delaySlider.max = '10';
    delaySlider.step = '1';
    delaySlider.value = String(DEFAULT_DELAY_DAYS);

    selectedTerm = DEFAULT_TERM;
    selectedNeed = DEFAULT_NEED;

    syncTermButtonsUI();
    syncNeedButtonsUI();
    updateCalculation();
  }

  // Lắng nghe sự kiện trên 2 thanh trượt
  priceSlider.addEventListener('input', updateCalculation);
  priceSlider.addEventListener('change', updateCalculation);
  delaySlider.addEventListener('input', updateCalculation);
  delaySlider.addEventListener('change', updateCalculation);

  // Lắng nghe nút chọn kỳ hạn 3 / 6 / 12 tháng
  termButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedTerm = Number(btn.getAttribute('data-term')) || DEFAULT_TERM;
      syncTermButtonsUI();
      updateCalculation();
    });
  });

  // Lắng nghe nút chọn nhu cầu sử dụng chính
  needButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedNeed = btn.getAttribute('data-need') || DEFAULT_NEED;
      syncNeedButtonsUI();
      updateCalculation();
    });
  });

  // Khởi tạo trạng thái mặc định ngay khi tải trang và khi khôi phục bfcache
  applyDefaultState();
  window.addEventListener('pageshow', function () {
    applyDefaultState();
  });
}
