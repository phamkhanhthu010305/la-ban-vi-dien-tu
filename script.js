/**
 * ============================================================================
 * SCRIPT.JS — Logic tương tác cho trang du-an.html ("La Bàn Ví Điện Tử")
 * Website: https://kthuxinhiu.name.vn/
 * Bao gồm:
 *   1. Cấu hình biểu phí thực tế năm 2026 cho từng ví (WALLET_FEE_CONFIGS)
 *   2. Điều hướng Mobile Menu & Chuyển đổi giao diện Sakura / Học thuật tối giản
 *   3. Hệ thống Chẩn đoán Sức khỏe Ví (Thang điểm 100 — 5 câu hỏi)
 *   4. Mini Calculator — So sánh chi phí thực tế 3 ví & Đề xuất phù hợp
 *   5. Khảo sát nhanh trễ hạn — Đối chiếu theo bảng biểu phí Phần 2.4
 *   6. Tiện ích Canh ngày lương & Tải lịch nhắc thanh toán (.ics chuẩn RFC 5545)
 * ============================================================================
 */

/* ============================================================================
   1. CẤU HÌNH BIỂU PHÍ TÁCH RIÊNG CHO TỪNG ỨNG DỤNG VÍ (WALLET_FEE_CONFIGS)
   ----------------------------------------------------------------------------
   Số liệu cập nhật năm 2026 từ nguồn công bố chính thức (kiểm tra 18/12/2026):
   - MoMo (momo.vn, tpb.vn): Phí dịch vụ 33.000đ/tháng (từ 01/05/2026),
     phí chuyển đổi trả góp 3% × số tiền × số kỳ, phí chậm trả 5,25%–21%.
   - ShopeePay SPayLater (help.shopee.vn, shopeepay.vn): Phí duy trì 0đ,
     phí chuyển đổi từ 2,95%/kỳ (đã gồm VAT), phí chậm trả cố định 30.000đ/kỳ.
   - ZaloPay Tài khoản Trả Sau / Trả Góp CIMB (zalopay.vn, cimbbank.com.vn):
     Phí quản lý 20.000đ/kỳ sao kê, lãi trả góp tham khảo ~3%/tháng trên dư nợ
     giảm dần (chưa có % chuyển đổi cố định cho từng mốc), phí chậm trả phân bậc
     30.000–129.000đ + lãi quá hạn ~0,17%/ngày.

   MỞ RỘNG DỄ DÀNG: Để thêm ví thứ 4 (Viettel Money, VNPay...), chỉ cần thêm
   một khối đối tượng tương tự vào WALLET_FEE_CONFIGS.
   ============================================================================ */
const WALLET_FEE_CONFIGS = {
  // 1) MoMo — Ví Trả Sau (TPBank / MBV)
  momo: {
    id: 'momo',
    name: 'MoMo',
    productName: 'Ví Trả Sau',
    color: '#A50064', // Màu nhận diện hồng đậm MoMo

    // Phí dịch vụ 33.000 VNĐ/tháng khi phát sinh giao dịch (áp dụng từ 01/05/2026)
    monthlyMaintenanceFee: 33000,

    // Công thức chính thức: 3% × Số tiền chuyển đổi × Số kỳ
    conversionModel: 'flat_rate',
    conversionFeeRates: {
      3: 0.09,  // 3% × 3 kỳ = 9%
      6: 0.18,  // 3% × 6 kỳ = 18%
      12: 0.36, // 3% × 12 kỳ = 36%
    },
    conversionLabelNote: '3%/kỳ × số kỳ (công thức công bố)',

    // Cơ chế phạt chậm trả theo bậc % trên khoản quá hạn: 1-4 ngày (5,25%), 5-9 ngày (10,5%), 10-14 ngày (15,75%), >=15 ngày (21%)
    lateFeeMode: 'momo_tiered_percent',
    latePaymentBaseFee: 0,
    latePaymentDailyRate: 0,

    // Hạn mức rút tiền miễn phí về ngân hàng liên kết
    freeWithdrawalLimit: 'Miễn phí tối đa 10 lần & 30 triệu/tháng (vượt mức 0,5%)',

    primaryNeed: 'daily',
    strength: 'Thanh toán hóa đơn, ăn uống, hệ sinh thái rộng',
    caution: 'Phí dịch vụ 33.000đ/tháng (từ 01/05/2026) & phí chậm trả bậc 5,25%–21%',
  },

  // 2) ShopeePay — SPayLater (TPBank / VPBank)
  shopeepay: {
    id: 'shopeepay',
    name: 'ShopeePay',
    productName: 'SPayLater',
    color: '#EE4D2D', // Màu nhận diện cam ShopeePay

    // Miễn phí duy trì hàng tháng (0 VNĐ)
    monthlyMaintenanceFee: 0,

    // Phí chuyển đổi từ 2,95%/kỳ (đã gồm VAT) cho các kỳ hạn trả góp nhiều kỳ
    conversionModel: 'flat_rate',
    conversionFeeRates: {
      3: 0.0885, // Từ 2,95% × 3 kỳ = 8,85%
      6: 0.177,  // Từ 2,95% × 6 kỳ = 17,7%
      12: 0.354, // Từ 2,95% × 12 kỳ = 35,4%
    },
    conversionLabelNote: 'Từ 2,95%/kỳ (đã gồm VAT)',

    // Phí chậm thanh toán cố định 30.000 VNĐ/kỳ (từ ngày trễ thứ 1 + đóng băng tài khoản)
    lateFeeMode: 'fixed_per_period',
    latePaymentBaseFee: 30000,
    latePaymentDailyRate: 0,

    freeWithdrawalLimit: 'Miễn phí rút về ngân hàng liên kết (tối đa 10 triệu/lần)',

    primaryNeed: 'ecommerce',
    strength: 'Mua sắm Shopee, nhiều voucher giảm giá, 0đ phí duy trì',
    caution: 'Phí chuyển đổi từ 2,95%/kỳ & đóng băng tài khoản ngay khi trễ hạn',
  },

  // 3) ZaloPay — Tài khoản Trả Sau / Trả Góp (CIMB Bank)
  zalopay: {
    id: 'zalopay',
    name: 'ZaloPay',
    productName: 'Tài khoản Trả Sau',
    color: '#0068FF', // Màu nhận diện xanh dương ZaloPay

    // Phí quản lý/dịch vụ 20.000 VNĐ/kỳ sao kê khi có phát sinh giao dịch hoặc dư nợ
    monthlyMaintenanceFee: 20000,

    // Chưa có % chuyển đổi cố định cho từng mốc; tính tham khảo theo lãi trả góp CIMB ~3%/tháng dư nợ giảm dần
    conversionModel: 'reducing_balance',
    monthlyReducingRate: 0.03,
    conversionFeeRates: {
      3: 0.06,  // ~3%/tháng dư nợ giảm dần × (3+1)/2 ≈ 6,0%
      6: 0.105, // ~3%/tháng dư nợ giảm dần × (6+1)/2 ≈ 10,5%
      12: 0.195, // ~3%/tháng dư nợ giảm dần × (12+1)/2 ≈ 19,5%
    },
    conversionLabelNote: 'Lãi tham khảo ~3%/tháng dư nợ giảm dần (xem app)',

    // Phí chậm trả bậc theo dư nợ (30k / 60k / 99k / 129k) + lãi quá hạn ~0,17%/ngày
    lateFeeMode: 'zalopay_tiered_plus_daily',
    latePaymentBaseFee: 30000,
    latePaymentDailyRate: 0.0017,

    freeWithdrawalLimit: 'Miễn phí 5 lần đầu/tháng (từ lần thứ 6: 0,5%)',

    primaryNeed: 'transfer',
    strength: 'Tích hợp sẵn trong Zalo, tiện chuyển tiền & thanh toán nhanh',
    caution: 'Phí quản lý 20.000đ/kỳ, phí trễ 30k–129k + lãi ~0,17%/ngày & miễn phí 5 lần rút/tháng',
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
  initThemeToggle();
  initMobileMenu();
  initWalletHealthQuiz();
  initCostCalculator();
  initLateFeeQuickSurvey();
  initSalaryCalendarTool();
});

/* ============================================================================
   2A. CÔNG TẮC CHUYỂN ĐỔI GIAO DIỆN SAKURA ↔ HỌC THUẬT TỐI GIẢN (data-theme)
   ============================================================================ */
function initThemeToggle() {
  if (window.__labanThemeInit) return;
  window.__labanThemeInit = true;

  var STORAGE_KEY = 'laban_theme';
  var root = document.documentElement;
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-toggle]'));

  function syncThemeUI(isAcademic) {
    if (isAcademic) {
      root.setAttribute('data-theme', 'academic');
    } else {
      root.removeAttribute('data-theme');
    }
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isAcademic));
      btn.setAttribute(
        'title',
        isAcademic
          ? 'Đang ở chế độ Học thuật tối giản — Bấm để quay về Sakura'
          : 'Đang ở chế độ Sakura — Bấm để chuyển sang Học thuật tối giản'
      );
      var iconEl = btn.querySelector('.theme-toggle-icon');
      var textEl = btn.querySelector('.theme-toggle-text');
      if (iconEl) iconEl.textContent = isAcademic ? '☀️' : '🌸';
      if (textEl) textEl.textContent = isAcademic ? 'Tối giản' : 'Sakura';
    });
  }

  var saved = '';
  try {
    saved = localStorage.getItem(STORAGE_KEY) || '';
  } catch (err) {
    saved = '';
  }
  syncThemeUI(saved === 'academic');

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var nextAcademic = root.getAttribute('data-theme') !== 'academic';
      try {
        localStorage.setItem(STORAGE_KEY, nextAcademic ? 'academic' : 'sakura');
      } catch (err) {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
      syncThemeUI(nextAcademic);
    });
  });
}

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
  let conversionRate;
  if (wallet.conversionModel === 'reducing_balance' && wallet.monthlyReducingRate) {
    // Lãi suất trả góp tính trên dư nợ giảm dần: tổng tỷ lệ ≈ r × (n + 1) / 2
    conversionRate = (wallet.monthlyReducingRate * (termMonths + 1)) / 2;
  } else {
    conversionRate =
      (wallet.conversionFeeRates && wallet.conversionFeeRates[termMonths]) || 0.09;
  }

  const conversionFee = Math.round(principal * conversionRate);
  const maintenanceFee = Math.round((wallet.monthlyMaintenanceFee || 0) * termMonths);
  const totalConversionAndMaint = conversionFee + maintenanceFee;

  // Ước tính khoản góp mỗi tháng (chưa tính phạt trễ hạn)
  const monthlyPayment = Math.round((principal + totalConversionAndMaint) / termMonths);
  // Tách riêng dư nợ gốc bình quân mỗi kỳ (không tính phạt chậm trả chồng lên phí chuyển đổi trả góp)
  const principalPerMonth = principal / termMonths;

  // Tính phí phạt trễ hạn theo đúng cơ chế công bố của từng ứng dụng
  let lateFee = 0;
  let lateFeeExplain = 'Không phát sinh phạt khi trả đúng hạn';

  if (delayDays > 0) {
    if (wallet.lateFeeMode === 'momo_tiered_percent') {
      let tierRate = 0.0525;
      let tierLabel = '1–4 ngày (5,25%)';
      if (delayDays >= 15) {
        tierRate = 0.21;
        tierLabel = '≥15 ngày (21%)';
      } else if (delayDays >= 10) {
        tierRate = 0.1575;
        tierLabel = '10–14 ngày (15,75%)';
      } else if (delayDays >= 5) {
        tierRate = 0.105;
        tierLabel = '5–9 ngày (10,5%)';
      }
      // Tính trên phần dư nợ gốc của kỳ đến hạn (không tính chồng lên phí chuyển đổi trả góp)
      lateFee = Math.round(principalPerMonth * tierRate);
      lateFeeExplain = 'Bậc trễ ' + tierLabel + ' tính trên dư nợ gốc kỳ đến hạn';
    } else if (wallet.lateFeeMode === 'fixed_per_period') {
      lateFee = Math.round(wallet.latePaymentBaseFee || 30000);
      lateFeeExplain = 'Phí cố định 30.000đ/kỳ (gồm VAT) + tạm đóng băng ví';
    } else if (wallet.lateFeeMode === 'zalopay_tiered_plus_daily') {
      let tierFixed = 30000;
      if (principalPerMonth >= 2500000) {
        tierFixed = 129000;
      } else if (principalPerMonth >= 1500000) {
        tierFixed = 99000;
      } else if (principalPerMonth >= 500000) {
        tierFixed = 60000;
      }
      // Lãi quá hạn ~0,17%/ngày tính trên dư nợ gốc kỳ đến hạn chưa thanh toán
      const dailyInterest = Math.round(
        principalPerMonth * (wallet.latePaymentDailyRate || 0.0017) * delayDays
      );
      lateFee = tierFixed + dailyInterest;
      lateFeeExplain =
        'Phí bậc ' +
        formatVND(tierFixed) +
        ' + lãi quá hạn ~0,17%/ngày trên gốc kỳ đến hạn (' +
        delayDays +
        ' ngày)';
    } else {
      const dailyPenalty = Math.round(
        principalPerMonth * (wallet.latePaymentDailyRate || 0) * delayDays
      );
      lateFee = Math.round(wallet.latePaymentBaseFee || 0) + dailyPenalty;
      lateFeeExplain = 'Quá hạn ' + delayDays + ' ngày (phí cố định + lãi ngày)';
    }
  }

  const totalExtraCost = totalConversionAndMaint + lateFee;
  const extraPercent = principal > 0 ? (totalExtraCost / principal) * 100 : 0;
  const grandTotal = Math.round(principal) + totalExtraCost;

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
    lateFeeExplain: lateFeeExplain,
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
          : '0 VNĐ/tháng (Miễn phí)';

      const lateFeeTextClass = item.delayDays > 0 ? 'text-red-600' : 'text-emerald-700';
      const lateFeeSubText = item.lateFeeExplain;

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
        (w.id === 'momo'
          ? '<p class="mt-1 text-[10.5px] italic text-amber-900/70 leading-snug">Giả định có phát sinh giao dịch Ví Trả Sau mỗi tháng trong suốt kỳ hạn (0 VNĐ nếu tháng đó không giao dịch).</p>'
          : '') +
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

/* ============================================================================
   5. KHẢO SÁT NHANH: NẾU TRỄ HẠN THÌ TỐN BAO NHIÊU? (BÊN DƯỚI BẢNG PHẦN 2.4)
   Áp dụng chính xác biểu phí đã đối chiếu trong bảng Phần 2.4 (du-an.html):
     - MoMo: 1–4 ngày (5,25%), 5–9 ngày (10,5%), 10–14 ngày (15,75%), ≥15 ngày (21%);
       phí duy trì 33.000đ/tháng nếu phát sinh giao dịch mới.
     - ShopeePay (SPayLater): cố định 30.000đ/kỳ (từ ngày trễ 1 + tạm đóng băng);
       chưa có % lãi quá hạn cố định công bố ngoài 30.000đ/kỳ; phí duy trì 0đ.
     - ZaloPay (CIMB): phí bậc theo dư nợ (<500k: 30k | <1,5tr: 60k | <2,5tr: 99k | ≥2,5tr: 129k)
       + lãi quá hạn ~0,17%/ngày; phí duy trì 20.000đ/kỳ khi còn dư nợ.
   ============================================================================ */
function initLateFeeQuickSurvey() {
  const section = document.getElementById('khao-sat-tre-han');
  if (!section) return;

  const walletBtns = section.querySelectorAll('.late-wallet-btn');
  const daysBtns = section.querySelectorAll('.late-days-btn');
  const amountSlider = document.getElementById('late-amount-slider');
  const amountInput = document.getElementById('late-amount-input');
  const customTypeEl = document.getElementById('late-custom-type');
  const customValueEl = document.getElementById('late-custom-value');
  const customClearBtn = document.getElementById('late-custom-clear');
  const momoTxWrapEl = document.getElementById('late-momo-tx-wrap');
  const momoTxCheckboxEl = document.getElementById('late-momo-new-tx');

  // Phần tử hiển thị kết quả
  const outPenaltyEl = document.getElementById('late-out-penalty');
  const outPenaltyNoteEl = document.getElementById('late-out-penalty-note');
  const outMaintEl = document.getElementById('late-out-maint');
  const outMaintNoteEl = document.getElementById('late-out-maint-note');
  const outTotalEl = document.getElementById('late-out-total');
  const outPercentEl = document.getElementById('late-out-percent');

  // Thanh cảnh báo CIC
  const cicBannerEl = document.getElementById('late-cic-banner');
  const cicIconEl = document.getElementById('late-cic-icon');
  const cicTitleEl = document.getElementById('late-cic-title');
  const cicDescEl = document.getElementById('late-cic-desc');

  // Biểu đồ thanh ngang 3 mốc
  const barLabel0 = document.getElementById('late-bar-label-0');
  const barFill0 = document.getElementById('late-bar-fill-0');
  const barLabel5 = document.getElementById('late-bar-label-5');
  const barFill5 = document.getElementById('late-bar-fill-5');
  const barLabel15 = document.getElementById('late-bar-label-15');
  const barFill15 = document.getElementById('late-bar-fill-15');

  const ACTIVE_CLASSES = [
    'border-2',
    'border-navy-600',
    'bg-navy-50',
    'font-bold',
    'text-[#0F172A]',
    'shadow-sm',
  ];
  const INACTIVE_CLASSES = [
    'border',
    'border-slate-200',
    'bg-white',
    'font-semibold',
    'text-slate-700',
    'hover:border-blue-300',
    'hover:bg-slate-50',
  ];

  // Trạng thái mặc định: MoMo | 3.000.000 VNĐ | 5 ngày
  let selectedWallet = 'momo';
  let selectedBucket = '5';

  function setButtonGroupState(buttons, attrName, activeValue) {
    buttons.forEach(function (btn) {
      const isActive = btn.getAttribute(attrName) === activeValue;
      btn.setAttribute('aria-checked', String(isActive));
      if (isActive) {
        btn.classList.remove.apply(btn.classList, INACTIVE_CLASSES);
        btn.classList.add.apply(btn.classList, ACTIVE_CLASSES);
      } else {
        btn.classList.remove.apply(btn.classList, ACTIVE_CLASSES);
        btn.classList.add.apply(btn.classList, INACTIVE_CLASSES);
      }
    });
  }

  function updateAmountSliderFill() {
    if (!amountSlider) return;
    const min = Number(amountSlider.min) || 500000;
    const max = Number(amountSlider.max) || 10000000;
    const val = Number(amountSlider.value);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    amountSlider.style.background =
      'linear-gradient(to right, #132f57 0%, #132f57 ' +
      pct +
      '%, #dbeafe ' +
      pct +
      '%, #dbeafe 100%)';
  }

  function getZaloPayTierFee(amount) {
    if (amount >= 2500000) return 129000;
    if (amount >= 1500000) return 99000;
    if (amount >= 500000) return 60000;
    return 30000;
  }

  function formatRangeVND(minVal, maxVal, isPrefixPlus, isFromMinOnly) {
    const prefix = isPrefixPlus ? '+' : '';
    if (isFromMinOnly) {
      return 'Từ ' + prefix + formatVND(minVal) + ' trở lên';
    }
    if (Math.round(minVal) === Math.round(maxVal)) {
      return prefix + formatVND(minVal);
    }
    return prefix + formatVND(minVal) + ' – ' + formatVND(maxVal);
  }

  function getMaintenanceInfo(walletId, hasMomoNewTx) {
    if (walletId === 'momo') {
      if (hasMomoNewTx) {
        return {
          fee: 33000,
          onTimeFee: 33000,
          note: '33.000 VNĐ/tháng (từ 01/05/2026) do bạn đang chọn có phát sinh giao dịch Ví Trả Sau mới trong kỳ sao kê này (bỏ tick ở bên trái sẽ là 0 VNĐ).',
        };
      }
      return {
        fee: 0,
        onTimeFee: 0,
        note: '0 VNĐ do không phát sinh giao dịch Ví Trả Sau mới trong kỳ sao kê này (tick tùy chọn bên trái nếu có giao dịch mới để cộng 33.000 VNĐ/tháng).',
      };
    }
    if (walletId === 'shopeepay') {
      return {
        fee: 0,
        onTimeFee: 0,
        note: '0 VNĐ — SPayLater miễn phí duy trì/quản lý hàng tháng theo biểu phí công bố.',
      };
    }
    return {
      fee: 20000,
      onTimeFee: 0,
      note: '20.000 VNĐ/kỳ sao kê (CIMB) do vẫn còn dư nợ chuyển sang kỳ sao kê mới (0 VNĐ nếu trả hết đúng hạn và không giao dịch kỳ mới).',
    };
  }

  // Tính phí/lãi phạt chậm trả theo đúng từng ví và mốc ngày (làm tròn từng khoản trước khi cộng tổng)
  function computePenaltyForBucket(walletId, amount, bucket, customOverride) {
    // Nếu người dùng nhập mức tự chỉnh trong ô nâng cao
    if (customOverride && customOverride.active) {
      const val = Math.round(
        customOverride.type === 'percent'
          ? (amount * customOverride.value) / 100
          : customOverride.value
      );
      const unitLabel =
        customOverride.type === 'percent'
          ? customOverride.value + '% × ' + formatVND(amount)
          : formatVND(customOverride.value);

      if (walletId === 'shopeepay') {
        const base = bucket === '30+' ? 60000 : 30000;
        return {
          min: base + val,
          max: base + val,
          fromMinOnly: false,
          note:
            'Gồm phí trả chậm cố định ' +
            formatVND(base) +
            ' + phần bạn tự nhập theo hợp đồng (' +
            unitLabel +
            ').',
        };
      }
      return {
        min: val,
        max: val,
        fromMinOnly: false,
        note: 'Tính theo mức bạn tự nhập từ hợp đồng trên app (' + unitLabel + ').',
      };
    }

    // 1. MoMo (Ví Trả Sau) — nguồn: momo.vn/hoi-dap, tpb.vn
    if (walletId === 'momo') {
      if (bucket === '1-3') {
        const fee = Math.round(amount * 0.0525);
        return {
          min: fee,
          max: fee,
          fromMinOnly: false,
          note: 'Bậc 1–4 ngày: 5,25% × số tiền chậm trả (nguồn: momo.vn/hoi-dap).',
        };
      }
      if (bucket === '5' || bucket === '7') {
        const fee = Math.round(amount * 0.105);
        return {
          min: fee,
          max: fee,
          fromMinOnly: false,
          note: 'Bậc 5–9 ngày: 10,5% × số tiền chậm trả; từ ngày thứ 5 thường tạm khóa thanh toán (nguồn: momo.vn/hoi-dap).',
        };
      }
      if (bucket === '10-30') {
        return {
          min: Math.round(amount * 0.1575),
          max: Math.round(amount * 0.21),
          fromMinOnly: false,
          note: 'Biên độ theo bậc 10–14 ngày (15,75%) đến từ ngày 15 trở lên (21%) trên tổng dư nợ chậm trả (nguồn: momo.vn/hoi-dap).',
        };
      }
      // 30+
      const fee30 = Math.round(amount * 0.21);
      return {
        min: fee30,
        max: fee30,
        fromMinOnly: true,
        note: 'Bậc từ 15 ngày trở lên: 21% dư nợ chậm trả; nếu kéo dài nhiều kỳ có thể phát sinh thêm chi phí theo hợp đồng đối tác (TPBank/MBV).',
      };
    }

    // 2. ShopeePay (SPayLater) — nguồn: help.shopee.vn, shopeepay.vn
    if (walletId === 'shopeepay') {
      if (bucket === '30+') {
        return {
          min: 30000,
          max: 60000,
          fromMinOnly: false,
          note: 'Phí trả chậm cố định 30.000 VNĐ/kỳ (tối thiểu 1–2 kỳ quá hạn) + tạm đóng băng tài khoản. Lãi quá hạn bổ sung chưa có số công bố cố định — dùng ô nâng cao nếu hợp đồng trên app quy định thêm.',
        };
      }
      return {
        min: 30000,
        max: 30000,
        fromMinOnly: false,
        note: 'Phí trả chậm cố định 30.000 VNĐ/kỳ (đã gồm VAT, từ ngày trễ thứ 1) + tạm đóng băng SPayLater. Lãi bổ sung (nếu có) chưa công bố số cố định — xem trên hợp đồng app.',
      };
    }

    // 3. ZaloPay (Tài khoản Trả Sau — CIMB) — nguồn: zalopay.vn, cimbbank.com.vn
    const tierFee = getZaloPayTierFee(amount);
    const dailyRate = 0.0017; // ~0,17%/ngày trên dư nợ gốc chưa thanh toán
    if (bucket === '1-3') {
      return {
        min: tierFee + Math.round(amount * dailyRate * 1),
        max: tierFee + Math.round(amount * dailyRate * 3),
        fromMinOnly: false,
        note:
          'Phí bậc ' +
          formatVND(tierFee) +
          ' + lãi quá hạn ~0,17%/ngày trong 1–3 ngày (nguồn: zalopay.vn, CIMB).',
      };
    }
    if (bucket === '5') {
      const fee = tierFee + Math.round(amount * dailyRate * 5);
      return {
        min: fee,
        max: fee,
        fromMinOnly: false,
        note:
          'Phí bậc ' +
          formatVND(tierFee) +
          ' + lãi quá hạn ~0,17%/ngày × 5 ngày (nguồn: zalopay.vn, CIMB).',
      };
    }
    if (bucket === '7') {
      const fee = tierFee + Math.round(amount * dailyRate * 7);
      return {
        min: fee,
        max: fee,
        fromMinOnly: false,
        note:
          'Phí bậc ' +
          formatVND(tierFee) +
          ' + lãi quá hạn ~0,17%/ngày × 7 ngày (nguồn: zalopay.vn, CIMB).',
      };
    }
    if (bucket === '10-30') {
      return {
        min: tierFee + Math.round(amount * dailyRate * 10),
        max: tierFee + Math.round(amount * dailyRate * 30),
        fromMinOnly: false,
        note:
          'Phí bậc ' +
          formatVND(tierFee) +
          ' + lãi quá hạn ~0,17%/ngày trong 10–30 ngày (nguồn: zalopay.vn, CIMB).',
      };
    }
    // 30+
    const fee31 = tierFee + Math.round(amount * dailyRate * 31);
    return {
      min: fee31,
      max: fee31,
      fromMinOnly: true,
      note:
        'Phí bậc ' +
        formatVND(tierFee) +
        ' + lãi quá hạn ~0,17%/ngày cộng dồn từ ngày thứ 31 trở đi đến khi tất toán (nguồn: zalopay.vn, CIMB).',
    };
  }

  // Tính mốc 15–30 ngày cho biểu đồ thanh ngang so sánh 3 mốc
  function computeChartMilestone15to30(walletId, amount, customOverride, maintFee) {
    if (customOverride && customOverride.active) {
      const p = computePenaltyForBucket(walletId, amount, '10-30', customOverride);
      return { min: p.min + maintFee, max: p.max + maintFee };
    }
    if (walletId === 'momo') {
      const fee = Math.round(amount * 0.21) + maintFee;
      return { min: fee, max: fee };
    }
    if (walletId === 'shopeepay') {
      return { min: 30000 + maintFee, max: 30000 + maintFee };
    }
    const tierFee = getZaloPayTierFee(amount);
    return {
      min: tierFee + Math.round(amount * 0.0017 * 15) + maintFee,
      max: tierFee + Math.round(amount * 0.0017 * 30) + maintFee,
    };
  }

  function updateLateSurvey() {
    const rawAmount = Number(amountSlider.value);
    const amount = Math.min(10000000, Math.max(500000, rawAmount || 3000000));
    updateAmountSliderFill();

    // Chỉ hiện checkbox giao dịch Ví Trả Sau mới khi đang chọn MoMo
    if (momoTxWrapEl) {
      momoTxWrapEl.classList.toggle('hidden', selectedWallet !== 'momo');
    }
    const hasMomoNewTx = Boolean(momoTxCheckboxEl && momoTxCheckboxEl.checked);

    const customRaw = customValueEl ? customValueEl.value.trim() : '';
    const customNum = Number(customRaw);
    const customOverride = {
      active: customRaw !== '' && !Number.isNaN(customNum) && customNum >= 0,
      type: customTypeEl ? customTypeEl.value : 'percent',
      value: customNum,
    };

    const penalty = computePenaltyForBucket(selectedWallet, amount, selectedBucket, customOverride);
    const maint = getMaintenanceInfo(selectedWallet, hasMomoNewTx);

    const totalMin = penalty.min + maint.fee;
    const totalMax = penalty.max + maint.fee;
    const pctMin = (totalMin / amount) * 100;
    const pctMax = (totalMax / amount) * 100;

    // 1. Dòng Phí/Lãi phạt chậm trả
    if (outPenaltyEl) {
      outPenaltyEl.textContent = formatRangeVND(penalty.min, penalty.max, false, penalty.fromMinOnly);
    }
    if (outPenaltyNoteEl) {
      outPenaltyNoteEl.textContent = penalty.note;
    }

    // 2. Dòng Phí duy trì sang kỳ mới
    if (outMaintEl) {
      outMaintEl.textContent = formatVND(maint.fee);
    }
    if (outMaintNoteEl) {
      outMaintNoteEl.textContent = maint.note;
    }

    // 3. Dòng Tổng chi phí phát sinh thêm + % tăng thêm
    if (outTotalEl) {
      outTotalEl.textContent = formatRangeVND(totalMin, totalMax, true, penalty.fromMinOnly);
    }
    if (outPercentEl) {
      if (penalty.fromMinOnly) {
        outPercentEl.textContent =
          'Tăng thêm từ +' + pctMin.toFixed(1) + '% trở lên so với số tiền sao kê ban đầu';
      } else if (Math.round(totalMin) === Math.round(totalMax)) {
        outPercentEl.textContent =
          'Tăng thêm +' + pctMin.toFixed(1) + '% so với số tiền sao kê ban đầu';
      } else {
        outPercentEl.textContent =
          'Tăng thêm khoảng +' +
          pctMin.toFixed(1) +
          '% – +' +
          pctMax.toFixed(1) +
          '% so với số tiền sao kê ban đầu';
      }
    }

    // 4. Thanh cảnh báo rủi ro CIC theo Thông tư 31/2024/TT-NHNN
    const isHighCicRisk = selectedBucket === '10-30' || selectedBucket === '30+';
    if (cicBannerEl && cicIconEl && cicTitleEl && cicDescEl) {
      if (isHighCicRisk) {
        cicBannerEl.className =
          'p-4 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 bg-red-50 border-red-300 text-red-950';
        cicIconEl.className = 'w-5 h-5 shrink-0 mt-0.5 text-red-600';
        cicTitleEl.textContent =
          selectedBucket === '30+'
            ? 'Cảnh báo Đỏ CIC (Trên 30 ngày quá hạn — Thông tư 31/2024/TT-NHNN)'
            : 'Cảnh báo Đỏ CIC (10–30 ngày quá hạn — Thông tư 31/2024/TT-NHNN)';
        cicDescEl.textContent =
          'Nguy cơ chuyển Nhóm 2 (nợ cần chú ý) trên CIC, ảnh hưởng hồ sơ vay/mở thẻ sau này. Nếu kéo dài từ 91 ngày trở lên sẽ rơi vào Nợ xấu (Nhóm 3–5).';
      } else {
        cicBannerEl.className =
          'p-4 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 bg-amber-50 border-amber-300 text-amber-950';
        cicIconEl.className = 'w-5 h-5 shrink-0 mt-0.5 text-amber-600';
        cicTitleEl.textContent =
          selectedBucket === '5'
            ? 'Cảnh báo Vàng Cam (Mốc 5 ngày — Thông tư 31/2024/TT-NHNN)'
            : 'Cảnh báo Vàng Cam (1–9 ngày quá hạn — Thông tư 31/2024/TT-NHNN)';
        cicDescEl.textContent =
          'Vẫn có thể bị thu phí phạt/lãi quá hạn và tạm khóa ví dù thường chưa nhảy sang Nhóm 2 CIC (đặc biệt từ mốc 5 ngày nhiều ví bắt đầu tăng bậc phạt hoặc tạm khóa tính năng thanh toán).';
      }
    }

    // 5. Biểu đồ thanh ngang 3 mốc nhất quán điều kiện phí duy trì: Đúng hạn (0 ngày) vs Trễ 5 ngày vs Trễ 15–30 ngày
    const totalDay0 = maint.onTimeFee;
    const day5Penalty = computePenaltyForBucket(selectedWallet, amount, '5', customOverride);
    const totalDay5 = day5Penalty.max + maint.fee;
    const day15to30 = computeChartMilestone15to30(selectedWallet, amount, customOverride, maint.fee);
    const maxChartVal = Math.max(totalDay0, totalDay5, day15to30.max, 1);

    if (barLabel0 && barFill0) {
      barLabel0.textContent =
        totalDay0 > 0
          ? '+' + formatVND(totalDay0) + ' (+' + ((totalDay0 / amount) * 100).toFixed(1) + '%)'
          : '0 VNĐ (0%)';
      barFill0.style.width =
        totalDay0 > 0 ? Math.max(4, Math.round((totalDay0 / maxChartVal) * 100)) + '%' : '2%';
    }
    if (barLabel5 && barFill5) {
      barLabel5.textContent =
        '+' + formatVND(totalDay5) + ' (+' + ((totalDay5 / amount) * 100).toFixed(1) + '%)';
      barFill5.style.width = Math.max(6, Math.round((totalDay5 / maxChartVal) * 100)) + '%';
    }
    if (barLabel15 && barFill15) {
      const pct15Min = ((day15to30.min / amount) * 100).toFixed(1);
      const pct15Max = ((day15to30.max / amount) * 100).toFixed(1);
      barLabel15.textContent =
        Math.round(day15to30.min) === Math.round(day15to30.max)
          ? '+' + formatVND(day15to30.max) + ' (+' + pct15Max + '%)'
          : '+' +
            formatVND(day15to30.min) +
            ' – ' +
            formatVND(day15to30.max) +
            ' (+' +
            pct15Min +
            '%–' +
            pct15Max +
            '%)';
      barFill15.style.width = Math.max(8, Math.round((day15to30.max / maxChartVal) * 100)) + '%';
    }
  }

  function applyDefaultLateSurveyState() {
    selectedWallet = 'momo';
    selectedBucket = '5';
    if (amountSlider) amountSlider.value = '3000000';
    if (amountInput) amountInput.value = '3000000';
    if (customValueEl) customValueEl.value = '';
    if (momoTxCheckboxEl) momoTxCheckboxEl.checked = false;
    setButtonGroupState(walletBtns, 'data-late-wallet', selectedWallet);
    setButtonGroupState(daysBtns, 'data-late-bucket', selectedBucket);
    updateLateSurvey();
  }

  // Gắn sự kiện cho 3 nút ví
  walletBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedWallet = btn.getAttribute('data-late-wallet') || 'momo';
      setButtonGroupState(walletBtns, 'data-late-wallet', selectedWallet);
      updateLateSurvey();
    });
  });

  // Gắn sự kiện cho 5 nút mốc ngày trễ
  daysBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedBucket = btn.getAttribute('data-late-bucket') || '5';
      setButtonGroupState(daysBtns, 'data-late-bucket', selectedBucket);
      updateLateSurvey();
    });
  });

  // Đồng bộ 2 chiều giữa thanh trượt và ô nhập số tiền sao kê
  if (amountSlider && amountInput) {
    amountSlider.addEventListener('input', function () {
      amountInput.value = amountSlider.value;
      updateLateSurvey();
    });
    amountInput.addEventListener('input', function () {
      const val = Number(amountInput.value);
      if (!Number.isNaN(val) && val >= 500000 && val <= 10000000) {
        amountSlider.value = String(val);
        updateLateSurvey();
      }
    });
    amountInput.addEventListener('blur', function () {
      let val = Number(amountInput.value);
      if (Number.isNaN(val) || val < 500000) val = 500000;
      if (val > 10000000) val = 10000000;
      amountInput.value = String(val);
      amountSlider.value = String(val);
      updateLateSurvey();
    });
  }

  // Gắn sự kiện cho checkbox điều kiện phí duy trì MoMo & tùy chọn nâng cao
  if (momoTxCheckboxEl) momoTxCheckboxEl.addEventListener('change', updateLateSurvey);
  if (customTypeEl) customTypeEl.addEventListener('change', updateLateSurvey);
  if (customValueEl) customValueEl.addEventListener('input', updateLateSurvey);
  if (customClearBtn) {
    customClearBtn.addEventListener('click', function () {
      if (customValueEl) customValueEl.value = '';
      updateLateSurvey();
    });
  }

  applyDefaultLateSurveyState();
  window.addEventListener('pageshow', function () {
    applyDefaultLateSurveyState();
  });
}

/* ============================================================================
   6. CÔNG CỤ CANH NGÀY LƯƠNG & TẢI LỊCH NHẮC THANH TOÁN (.ics — RFC 5545)
   Hoạt động hoàn toàn phía trình duyệt (Vanilla JS), không cần máy chủ.
   ============================================================================ */
function initSalaryCalendarTool() {
  var container = document.getElementById('canh-ngay-luong');
  if (!container) return;

  var walletSelect = document.getElementById('ics-wallet');
  var salarySelect = document.getElementById('ics-salary-day');
  var dueSelect = document.getElementById('ics-due-day');
  var remindBtns = Array.prototype.slice.call(container.querySelectorAll('.ics-remind-btn'));
  var downloadBtn = document.getElementById('ics-download-btn');
  var feedbackEl = document.getElementById('ics-download-feedback');

  var summaryBadgeEl = document.getElementById('ics-summary-badge');
  var zonePrimaryEl = document.getElementById('ics-zone-primary');
  var zoneWrapEl = document.getElementById('ics-zone-wrap');
  var markerSalaryEl = document.getElementById('ics-marker-salary');
  var labelSalaryEl = document.getElementById('ics-label-salary');
  var markerDueEl = document.getElementById('ics-marker-due');
  var labelDueEl = document.getElementById('ics-label-due');

  var alertBoxEl = document.getElementById('ics-alert-box');
  var alertTitleEl = document.getElementById('ics-alert-title');
  var alertDescEl = document.getElementById('ics-alert-desc');

  if (!walletSelect || !salarySelect || !dueSelect || !downloadBtn) return;

  var WALLET_LABELS = {
    momo: 'MoMo (Ví Trả Sau)',
    shopeepay: 'ShopeePay (SPayLater)',
    zalopay: 'ZaloPay (Tài khoản Trả Sau)',
  };

  // Khởi tạo danh sách ngày 1–28 cho 2 dropdown (tương thích cả tháng 2)
  function populateDaySelect(selectEl, defaultDay) {
    selectEl.innerHTML = '';
    for (var d = 1; d <= 28; d += 1) {
      var opt = document.createElement('option');
      opt.value = String(d);
      opt.textContent = 'Ngày ' + d;
      if (d === defaultDay) opt.selected = true;
      selectEl.appendChild(opt);
    }
  }

  populateDaySelect(salarySelect, 5);
  populateDaySelect(dueSelect, 10);

  var remindBefore = 3; // Mặc định nhắc trước 3 ngày

  function updateRemindButtons() {
    remindBtns.forEach(function (btn) {
      var val = Number(btn.getAttribute('data-ics-remind'));
      var isActive = val === remindBefore;
      btn.setAttribute('aria-pressed', String(isActive));
      if (isActive) {
        btn.className =
          'ics-remind-btn px-3 py-2 rounded-xl border-2 border-navy-700 bg-navy-50 text-xs sm:text-sm font-bold text-navy-900 transition-colors cursor-pointer';
      } else {
        btn.className =
          'ics-remind-btn px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:border-navy-600 transition-colors cursor-pointer';
      }
    });
  }

  // Tính ngày nhắc hằng tháng (luôn nằm trong 1..28 để lặp chuẩn hàng tháng kể cả tháng 2)
  function getReminderDay(dueDay, beforeDays) {
    var diff = dueDay - beforeDays;
    return diff >= 1 ? diff : 28 + diff;
  }

  function dayToPercent(day) {
    var clamped = Math.min(28, Math.max(1, day));
    return ((clamped - 1) / 27) * 100;
  }

  function renderSalaryTimeline() {
    var salaryDay = Number(salarySelect.value) || 5;
    var dueDay = Number(dueSelect.value) || 10;
    var remindDay = getReminderDay(dueDay, remindBefore);

    // Cập nhật nhãn ngày nhắc
    if (summaryBadgeEl) {
      summaryBadgeEl.textContent =
        'Tự động nhắc ngày ' + remindDay + ' hằng tháng (trước hạn ' + remindBefore + ' ngày)';
    }

    // Cập nhật vị trí mốc ngày lương & ngày đến hạn
    var salaryPct = dayToPercent(salaryDay);
    var duePct = dayToPercent(dueDay);
    if (markerSalaryEl) markerSalaryEl.style.left = salaryPct.toFixed(2) + '%';
    if (labelSalaryEl) labelSalaryEl.textContent = 'Lương: N' + salaryDay;
    if (markerDueEl) markerDueEl.style.left = duePct.toFixed(2) + '%';
    if (labelDueEl) labelDueEl.textContent = 'Hạn: N' + dueDay;

    // Cập nhật vùng nhạy cảm trễ lương (+5 ngày sau ngày lương)
    var zoneStartDay = salaryDay;
    var zoneSpanDays = 5;
    if (zonePrimaryEl && zoneWrapEl) {
      if (zoneStartDay + zoneSpanDays <= 28) {
        var leftPct = dayToPercent(zoneStartDay);
        var rightPct = dayToPercent(zoneStartDay + zoneSpanDays);
        zonePrimaryEl.style.left = leftPct.toFixed(2) + '%';
        zonePrimaryEl.style.width = Math.max(4, rightPct - leftPct).toFixed(2) + '%';
        zoneWrapEl.classList.add('hidden');
      } else {
        var leftPrimary = dayToPercent(zoneStartDay);
        zonePrimaryEl.style.left = leftPrimary.toFixed(2) + '%';
        zonePrimaryEl.style.width = Math.max(2, 100 - leftPrimary).toFixed(2) + '%';

        var overflowDays = zoneStartDay + zoneSpanDays - 28;
        var wrapWidth = dayToPercent(overflowDays);
        zoneWrapEl.style.left = '0%';
        zoneWrapEl.style.width = Math.max(3, wrapWidth).toFixed(2) + '%';
        zoneWrapEl.classList.remove('hidden');
      }
    }

    // Đánh giá khoảng cách ngày lương và ngày đến hạn
    var rawDiff = dueDay - salaryDay;
    if (alertBoxEl && alertTitleEl && alertDescEl) {
      if (rawDiff < 0) {
        var daysBefore = Math.abs(rawDiff);
        alertBoxEl.className =
          'p-4 rounded-xl border text-xs sm:text-sm bg-red-50 border-red-300 text-red-950';
        alertTitleEl.textContent =
          'Cảnh báo Đỏ: Ngày đến hạn rơi trước ngày lương ' + daysBefore + ' ngày';
        alertDescEl.textContent =
          'Ngày đến hạn (ngày ' +
          dueDay +
          ') đến trước ngày nhận lương (ngày ' +
          salaryDay +
          ') trong tháng. Bạn cần trích sẵn tiền thanh toán từ kỳ lương tháng trước, tránh chờ kỳ lương mới dẫn tới trễ hạn.';
      } else if (rawDiff === 0) {
        alertBoxEl.className =
          'p-4 rounded-xl border text-xs sm:text-sm bg-red-50 border-red-300 text-red-950';
        alertTitleEl.textContent =
          'Cảnh báo Đỏ: Ngày đến hạn trùng đúng ngày nhận lương (ngày ' + salaryDay + ')';
        alertDescEl.textContent =
          'Không có vùng đệm dòng tiền: chỉ cần lương về chậm 1–5 ngày hoặc trùng cuối tuần/ngày lễ là dễ phát sinh phí chậm trả và tạm khóa hạn mức.';
      } else if (rawDiff <= 5) {
        alertBoxEl.className =
          'p-4 rounded-xl border text-xs sm:text-sm bg-amber-50 border-amber-300 text-amber-950';
        alertTitleEl.textContent =
          'Cảnh báo Vàng Cam: Khoảng đệm nhạy cảm (' + rawDiff + ' ngày sau ngày lương)';
        alertDescEl.textContent =
          'Ngày đến hạn (ngày ' +
          dueDay +
          ') chỉ cách sau ngày nhận lương (ngày ' +
          salaryDay +
          ') đúng ' +
          rawDiff +
          ' ngày. Nếu lương về trễ 3–5 ngày, bạn rất dễ dính phí phạt chậm trả — nên giữ sẵn quỹ dự phòng nhỏ và bật nhắc lịch sớm.';
      } else {
        alertBoxEl.className =
          'p-4 rounded-xl border text-xs sm:text-sm bg-emerald-50 border-emerald-300 text-emerald-950';
        alertTitleEl.textContent =
          'Vùng đệm an toàn: Cách sau ngày nhận lương ' + rawDiff + ' ngày';
        alertDescEl.textContent =
          'Ngày đến hạn (ngày ' +
          dueDay +
          ') cách ngày nhận lương (ngày ' +
          salaryDay +
          ') ' +
          rawDiff +
          ' ngày (vượt ngưỡng nhạy cảm 5 ngày). Hãy đặt lịch nhắc vào ngày ' +
          remindDay +
          ' hằng tháng để không quên thanh toán.';
      }
    }
  }

  // Hỗ trợ sinh tệp .ics chuẩn RFC 5545 (CRLF \r\n, UTF-8 không BOM)
  function pad2(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function formatIcsDate(dateObj) {
    return (
      dateObj.getFullYear() +
      pad2(dateObj.getMonth() + 1) +
      pad2(dateObj.getDate())
    );
  }

  function formatIcsUtcStamp(dateObj) {
    return (
      dateObj.getUTCFullYear() +
      pad2(dateObj.getUTCMonth() + 1) +
      pad2(dateObj.getUTCDate()) +
      'T' +
      pad2(dateObj.getUTCHours()) +
      pad2(dateObj.getUTCMinutes()) +
      pad2(dateObj.getUTCSeconds()) +
      'Z'
    );
  }

  function escapeIcsText(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function buildIcsContent() {
    var walletKey = walletSelect.value || 'momo';
    var walletLabel = WALLET_LABELS[walletKey] || 'Ví trả sau';
    var salaryDay = Number(salarySelect.value) || 5;
    var dueDay = Number(dueSelect.value) || 10;
    var remindDay = getReminderDay(dueDay, remindBefore);

    var now = new Date();
    var startYear = now.getFullYear();
    var startMonth = now.getMonth();
    if (now.getDate() > remindDay) {
      startMonth += 1;
      if (startMonth > 11) {
        startMonth = 0;
        startYear += 1;
      }
    }
    var startDate = new Date(startYear, startMonth, remindDay);
    var endDate = new Date(startYear, startMonth, remindDay + 1);

    var uid =
      'laban-' +
      walletKey +
      '-due' +
      dueDay +
      '-rem' +
      remindBefore +
      '-' +
      now.getTime() +
      '@kthuxinhiu.name.vn';

    var summary =
      'Nhắc thanh toán ' + walletLabel + ' (Hạn ngày ' + dueDay + ')';
    var description =
      'Nhắc lịch từ La Bàn Ví Điện Tử (https://www.kthuxinhiu.name.vn/du-an.html)\n' +
      '- Ví cần thanh toán: ' +
      walletLabel +
      '\n' +
      '- Ngày nhận lương dự kiến: Ngày ' +
      salaryDay +
      ' hằng tháng\n' +
      '- Ngày đến hạn thanh toán: Ngày ' +
      dueDay +
      ' hằng tháng\n' +
      '- Lịch nhắc trước hạn: ' +
      remindBefore +
      ' ngày (nhắc vào ngày ' +
      remindDay +
      ' hằng tháng)\n' +
      'Lưu ý: Kiểm tra đúng số tiền sao kê trên ứng dụng và thanh toán trước hạn để tránh phí phạt chậm trả và rủi ro CIC.';

    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//La Ban Vi Dien Tu//kthuxinhiu.name.vn//VI',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + formatIcsUtcStamp(now),
      'DTSTART;VALUE=DATE:' + formatIcsDate(startDate),
      'DTEND;VALUE=DATE:' + formatIcsDate(endDate),
      'RRULE:FREQ=MONTHLY;BYMONTHDAY=' + remindDay,
      'SUMMARY:' + escapeIcsText(summary),
      'DESCRIPTION:' + escapeIcsText(description),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + escapeIcsText(summary),
      'TRIGGER;RELATED=START:PT9H',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ];

    return {
      filename: 'nhac-thanh-toan-' + walletKey + '-ngay-' + dueDay + '.ics',
      content: lines.join('\r\n') + '\r\n',
      remindDay: remindDay,
      walletLabel: walletLabel,
    };
  }

  walletSelect.addEventListener('change', renderSalaryTimeline);
  salarySelect.addEventListener('change', renderSalaryTimeline);
  dueSelect.addEventListener('change', renderSalaryTimeline);

  remindBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = Number(btn.getAttribute('data-ics-remind'));
      if (val === 1 || val === 3 || val === 5) {
        remindBefore = val;
        updateRemindButtons();
        renderSalaryTimeline();
      }
    });
  });

  downloadBtn.addEventListener('click', function () {
    var ics = buildIcsContent();
    var blob = new Blob([ics.content], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = ics.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);

    if (feedbackEl) {
      feedbackEl.innerHTML =
        '<strong class="text-emerald-700">Đã tạo tệp ' +
        ics.filename +
        '</strong> (nhắc ngày ' +
        ics.remindDay +
        ' hằng tháng). Hãy mở tệp <code>.ics</code> hoặc nhập vào Google Calendar để tự động nhắc hàng tháng.';
    }
  });

  updateRemindButtons();
  renderSalaryTimeline();
}
