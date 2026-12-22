/**
 * ============================================================================
 * DU-LIEU-CAP-NHAT.JS — Tệp cấu hình cập nhật dữ liệu & minh chứng hằng ngày
 * Website: https://www.kthuxinhiu.name.vn/ — Dự án: La Bàn Ví Điện Tử
 * ----------------------------------------------------------------------------
 * CÁCH DÙNG HẰNG NGÀY (chỉ cần sửa duy nhất tệp này, hoạt động cả trên file://):
 *   1) Đổi NGAY_CAP_NHAT sang ngày mới (VD: "19/12/2026").
 *   2) Mở comment (bỏ dấu //) ở mẫu ngày mới trong LICH_SU_CAP_NHAT rồi sửa tóm tắt.
 *   3) Khi chép ảnh/PDF thật vào thư mục C:\BTT 4-5\evidence\, thêm 1 mục tương ứng
 *      vào DANH_SACH_MINH_CHUNG để tự động hiển thị trên du-an.html & kiem-chung.html.
 * ============================================================================
 */

// 1. NGÀY CẬP NHẬT GẦN NHẤT (tự động hiển thị đầu Phần 2.4 du-an.html & đầu kiem-chung.html)
const NGAY_CAP_NHAT = '18/12/2026';

// 2. NHẬT KÝ CẬP NHẬT DỮ LIỆU THEO NGÀY (tự động sắp xếp ngày mới nhất lên đầu)
const LICH_SU_CAP_NHAT = [
  // === MẪU NGÀY 19/12/2026 (Mai chỉ cần bỏ dấu /* và */ rồi sửa nội dung) ===
  /*
  {
    ngay: '19/12/2026',
    tomTat: 'Bổ sung ảnh chụp màn hình biểu phí MoMo/SPayLater/ZaloPay và đối chiếu lại số liệu NHNN.',
    nguonDoiChieu: 'momo.vn/hoi-dap, help.shopee.vn, zalopay.vn, sbv.gov.vn',
  },
  */
  {
    ngay: '18/12/2026',
    tomTat:
      'Đối chiếu biểu phí công bố 2026 của MoMo (Ví Trả Sau), ShopeePay (SPayLater), ZaloPay (Tài khoản Trả Sau) và khung phân nhóm nợ Thông tư 31/2024/TT-NHNN; hoàn thiện hệ thống chẩn đoán 100 điểm, Mini Calculator, Khảo sát nhanh trễ hạn và tiện ích nhắc lịch .ics.',
    nguonDoiChieu:
      'momo.vn, tpb.vn, shopeepay.vn, help.shopee.vn, zalopay.vn, cimbbank.com.vn, sbv.gov.vn, cic.gov.vn',
  },
];

// 3. DANH SÁCH TỆP MINH CHỨNG THẬT TRONG THƯ MỤC evidence/
// Lưu ý: CHỈ khai báo đúng tên tệp thực sự có trong C:\BTT 4-5\evidence\ (phân biệt chữ hoa/thường).
// dongKiemChung: số thứ tự dòng (1..6) trong Bảng Kiểm Chứng 6 Số Liệu của kiem-chung.html
//                (hoặc mảng [1, 2] nếu 1 tệp chứng minh cho nhiều dòng; để 0 nếu là ảnh quan sát chung).
const DANH_SACH_MINH_CHUNG = [
  // === MẪU KHAI BÁO ẢNH CHỤP MÀN HÌNH (bỏ /* */ khi đã có tệp thật trong evidence/) ===
  /*
  {
    file: 'momo-bieu-phi-2026.png',
    loai: 'image',
    tieuDe: 'Biểu phí dịch vụ Ví Trả Sau MoMo (33.000đ/tháng từ 01/05/2026)',
    nguon: 'Trung tâm Hỏi đáp MoMo (momo.vn/hoi-dap)',
    ngayLay: '19/12/2026',
    dongKiemChung: 1,
  },
  */

  // === MẪU KHAI BÁO TỆP PDF (bỏ /* */ khi đã có tệp thật trong evidence/) ===
  /*
  {
    file: 'thong-tu-31-2024-nhnn.pdf',
    loai: 'pdf',
    tieuDe: 'Thông tư 31/2024/TT-NHNN — Quy định phân loại nhóm nợ (Điều 10)',
    nguon: 'Cổng thông tin Ngân hàng Nhà nước VN (sbv.gov.vn)',
    ngayLay: '19/12/2026',
    dongKiemChung: 6,
  },
  */
];

/* ============================================================================
   PHẦN TỰ ĐỘNG HIỂN THỊ RA du-an.html & kiem-chung.html (KHÔNG CẦN SỬA)
   ============================================================================ */
(function () {
  window.LABAN_DAILY_DATA = {
    NGAY_CAP_NHAT: NGAY_CAP_NHAT,
    LICH_SU_CAP_NHAT: LICH_SU_CAP_NHAT,
    DANH_SACH_MINH_CHUNG: DANH_SACH_MINH_CHUNG,
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseVnDate(ddmmyyyy) {
    var parts = String(ddmmyyyy || '').split('/');
    if (parts.length !== 3) return 0;
    var d = parseInt(parts[0], 10) || 1;
    var m = parseInt(parts[1], 10) || 1;
    var y = parseInt(parts[2], 10) || 1970;
    return new Date(y, m - 1, d).getTime();
  }

  function encodeEvidencePath(fileName) {
    return (
      'evidence/' +
      String(fileName || '')
        .split('/')
        .map(function (seg) {
          return encodeURIComponent(seg);
        })
        .join('/')
    );
  }

  function itemMatchesRow(item, rowNum) {
    if (Array.isArray(item.dongKiemChung)) {
      return item.dongKiemChung.indexOf(rowNum) !== -1;
    }
    return Number(item.dongKiemChung) === rowNum;
  }

  function renderLastUpdatedBadges() {
    var nodes = document.querySelectorAll('[data-last-updated]');
    for (var i = 0; i < nodes.length; i += 1) {
      nodes[i].textContent = NGAY_CAP_NHAT;
    }
  }

  function renderUpdateLog() {
    var containers = document.querySelectorAll('[data-update-log-list]');
    if (!containers.length) return;

    var sorted = LICH_SU_CAP_NHAT.slice().sort(function (a, b) {
      return parseVnDate(b.ngay) - parseVnDate(a.ngay);
    });

    var html = '';
    if (!sorted.length) {
      html =
        '<p class="text-xs sm:text-sm text-slate-500 italic">Chưa có bản ghi cập nhật nào trong <code>du-lieu-cap-nhat.js</code>.</p>';
    } else {
      html = sorted
        .map(function (entry, idx) {
          var isLatest = idx === 0;
          var badgeClass = isLatest
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-slate-100 text-slate-700 border-slate-200';
          var latestTag = isLatest
            ? ' <span class="ml-1 text-[10px] uppercase font-extrabold text-emerald-700">• Mới nhất</span>'
            : '';
          return (
            '<div class="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4">' +
            '<div class="shrink-0">' +
            '<span class="inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-bold ' +
            badgeClass +
            '">' +
            escapeHtml(entry.ngay) +
            latestTag +
            '</span>' +
            '</div>' +
            '<div class="flex-1 text-xs sm:text-sm text-slate-700 leading-relaxed">' +
            '<p>' +
            escapeHtml(entry.tomTat) +
            '</p>' +
            (entry.nguonDoiChieu
              ? '<p class="mt-1 text-[11px] text-slate-500"><strong>Nguồn đối chiếu:</strong> ' +
                escapeHtml(entry.nguonDoiChieu) +
                '</p>'
              : '') +
            '</div>' +
            '</div>'
          );
        })
        .join('');
    }

    for (var i = 0; i < containers.length; i += 1) {
      containers[i].innerHTML = html;
    }
  }

  function renderEvidenceGallery() {
    var galleries = document.querySelectorAll('[data-evidence-gallery]');
    if (!galleries.length) return;

    var countBadges = document.querySelectorAll('[data-evidence-count]');
    for (var c = 0; c < countBadges.length; c += 1) {
      if (DANH_SACH_MINH_CHUNG.length > 0) {
        countBadges[c].textContent =
          'Đã gắn ' + DANH_SACH_MINH_CHUNG.length + ' tệp minh chứng thật';
        countBadges[c].className =
          'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 self-start sm:self-center';
      } else {
        countBadges[c].textContent = 'Chờ nhóm bổ sung minh chứng thật';
      }
    }

    var html = '';
    if (!DANH_SACH_MINH_CHUNG.length) {
      html =
        '<div class="p-4 rounded-xl bg-white border border-dashed border-slate-300 text-xs sm:text-sm text-slate-600 leading-relaxed">' +
        '<p class="font-semibold text-navy-900">Kho ảnh/PDF minh chứng cục bộ (<code>evidence/</code>) hiện chưa có tệp.</p>' +
        '<p class="mt-1">Khi bạn chép ảnh chụp màn hình hoặc tệp PDF thật vào <code>C:\\BTT 4-5\\evidence\\</code> và khai báo vào <code>DANH_SACH_MINH_CHUNG</code> trong <code>du-lieu-cap-nhat.js</code>, lưới ảnh phóng to (Lightbox) và thẻ tài liệu PDF sẽ tự động hiển thị tại đây.</p>' +
        '</div>';
    } else {
      var cards = DANH_SACH_MINH_CHUNG.map(function (item) {
        var href = encodeEvidencePath(item.file);
        var titleSafe = escapeHtml(item.tieuDe || item.file);
        var sourceSafe = escapeHtml(item.nguon || 'Nguồn đối chiếu');
        var dateSafe = escapeHtml(item.ngayLay || NGAY_CAP_NHAT);

        if (item.loai === 'pdf') {
          return (
            '<article class="evidence-card p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between gap-3">' +
            '<div class="flex items-start gap-3">' +
            '<div class="w-11 h-11 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center shrink-0" aria-hidden="true">' +
            '<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />' +
            '</svg>' +
            '</div>' +
            '<div class="min-w-0">' +
            '<span class="inline-block px-2 py-0.5 rounded bg-red-50 text-red-800 border border-red-200 text-[10px] font-bold uppercase">Tài liệu PDF</span>' +
            '<h4 class="mt-1 text-sm font-bold text-navy-900 leading-snug">' +
            titleSafe +
            '</h4>' +
            '<p class="mt-1 text-xs text-slate-600">' +
            sourceSafe +
            ' • Ngày lấy: ' +
            dateSafe +
            '</p>' +
            '</div>' +
            '</div>' +
            '<div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">' +
            '<code class="text-[11px] text-slate-500 truncate">' +
            escapeHtml(item.file) +
            '</code>' +
            '<a href="' +
            href +
            '" target="_blank" rel="noopener noreferrer" class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy-800 text-white text-xs font-semibold hover:bg-navy-600 transition-colors">Mở PDF gốc ↗</a>' +
            '</div>' +
            '</article>'
          );
        }

        return (
          '<article class="evidence-card p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col justify-between gap-3">' +
          '<div>' +
          '<img src="' +
          href +
          '" alt="' +
          titleSafe +
          '" loading="lazy" data-lightbox-src="' +
          href +
          '" data-lightbox-caption="' +
          titleSafe +
          ' — ' +
          sourceSafe +
          ' (' +
          dateSafe +
          ')" class="evidence-zoom-img w-full h-44 object-cover rounded-lg border border-slate-200 cursor-zoom-in" />' +
          '<h4 class="mt-2.5 text-sm font-bold text-navy-900 leading-snug">' +
          titleSafe +
          '</h4>' +
          '<p class="mt-1 text-xs text-slate-600">' +
          sourceSafe +
          ' • Kiểm tra: ' +
          dateSafe +
          '</p>' +
          '</div>' +
          '<div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">' +
          '<span class="text-[11px] text-slate-500">Bấm ảnh để phóng to</span>' +
          '<a href="' +
          href +
          '" target="_blank" rel="noopener noreferrer" class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 text-navy-800 text-xs font-semibold hover:bg-slate-50 transition-colors">Mở bản gốc ↗</a>' +
          '</div>' +
          '</article>'
        );
      });

      html =
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">' +
        cards.join('') +
        '</div>';
    }

    for (var g = 0; g < galleries.length; g += 1) {
      galleries[g].innerHTML = html;
    }
  }

  function renderVerificationRowLinks() {
    var rowSlots = document.querySelectorAll('[data-evidence-row]');
    for (var i = 0; i < rowSlots.length; i += 1) {
      var slot = rowSlots[i];
      var rowNum = Number(slot.getAttribute('data-evidence-row'));
      var matched = DANH_SACH_MINH_CHUNG.filter(function (item) {
        return itemMatchesRow(item, rowNum);
      });

      if (!matched.length) {
        slot.innerHTML =
          '<span class="inline-block mt-1.5 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">Chưa có tệp bản gốc — sẽ bổ sung</span>';
      } else {
        slot.innerHTML =
          '<div class="mt-1.5 flex flex-wrap gap-1.5">' +
          matched
            .map(function (item) {
              var href = encodeEvidencePath(item.file);
              var label = item.loai === 'pdf' ? 'Xem PDF gốc ↗' : 'Xem ảnh gốc ↗';
              return (
                '<a href="' +
                href +
                '" target="_blank" rel="noopener noreferrer" title="' +
                escapeHtml(item.file) +
                '" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold hover:bg-emerald-100 transition-colors">' +
                label +
                '</a>'
              );
            })
            .join('') +
          '</div>';
      }
    }
  }

  function renderEvidenceArchiveList() {
    var archiveEl = document.querySelector('[data-evidence-archive-list]');
    if (!archiveEl) return;

    if (!DANH_SACH_MINH_CHUNG.length) {
      archiveEl.innerHTML =
        '<p class="text-xs sm:text-sm text-slate-600 leading-relaxed">Chưa có tệp bản gốc cục bộ trong <code>C:\\BTT 4-5\\evidence\\</code>. Khi bạn chép ảnh/PDF vào thư mục <code>evidence/</code> và khai báo trong <code>du-lieu-cap-nhat.js</code>, danh sách liên kết mở trực tiếp từng tệp sẽ tự động hiển thị tại đây.</p>';
      return;
    }

    archiveEl.innerHTML =
      '<ul class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
      DANH_SACH_MINH_CHUNG.map(function (item) {
        var href = encodeEvidencePath(item.file);
        var kindBadge =
          item.loai === 'pdf'
            ? '<span class="px-2 py-0.5 rounded bg-red-50 text-red-800 border border-red-200 text-[10px] font-bold uppercase">PDF</span>'
            : '<span class="px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-bold uppercase">Ảnh</span>';
        return (
          '<li class="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3">' +
          '<div class="min-w-0">' +
          '<div class="flex items-center gap-2">' +
          kindBadge +
          '<span class="text-xs sm:text-sm font-bold text-navy-900 truncate">' +
          escapeHtml(item.tieuDe || item.file) +
          '</span>' +
          '</div>' +
          '<p class="mt-1 text-[11px] text-slate-500 truncate">' +
          escapeHtml(item.nguon || '') +
          ' • ' +
          escapeHtml(item.ngayLay || NGAY_CAP_NHAT) +
          ' • <code>' +
          escapeHtml(item.file) +
          '</code></p>' +
          '</div>' +
          '<a href="' +
          href +
          '" target="_blank" rel="noopener noreferrer" class="shrink-0 inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-navy-800 hover:bg-slate-50">Mở ↗</a>' +
          '</li>'
        );
      }).join('') +
      '</ul>';
  }

  function initEvidenceLightbox() {
    var modal = document.getElementById('evidence-lightbox');
    if (!modal) return;

    var imgEl = document.getElementById('evidence-lightbox-img');
    var captionEl = document.getElementById('evidence-lightbox-caption');
    var openLinkEl = document.getElementById('evidence-lightbox-open');
    var closeBtn = document.getElementById('evidence-lightbox-close');

    function closeLightbox() {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    function openLightbox(src, caption) {
      if (!imgEl) return;
      imgEl.src = src;
      imgEl.alt = caption || 'Ảnh minh chứng phóng to';
      if (captionEl) captionEl.textContent = caption || '';
      if (openLinkEl) openLinkEl.href = src;
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    document.addEventListener('click', function (evt) {
      var trigger = evt.target && evt.target.closest ? evt.target.closest('.evidence-zoom-img') : null;
      if (trigger) {
        openLightbox(
          trigger.getAttribute('data-lightbox-src') || trigger.getAttribute('src') || '',
          trigger.getAttribute('data-lightbox-caption') || trigger.getAttribute('alt') || ''
        );
        return;
      }
      if (evt.target === modal) {
        closeLightbox();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderLastUpdatedBadges();
    renderUpdateLog();
    renderEvidenceGallery();
    renderVerificationRowLinks();
    renderEvidenceArchiveList();
    initEvidenceLightbox();
  });
})();
