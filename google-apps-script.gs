/**
 * ============================================================================
 * GOOGLE-APPS-SCRIPT.GS — Kết nối Google Sheets cho trang khao-sat.html
 * Dự án: La Bàn Ví Điện Tử (https://www.kthuxinhiu.name.vn/khao-sat.html)
 * ----------------------------------------------------------------------------
 * CÁCH CÀI ĐẶT (3 PHÚT, MIỄN PHÍ 100%):
 *   1. Tạo 1 Google Sheet mới trên Google Drive (đặt tên: "Thong ke Khao sat La Ban Vi Dien Tu").
 *   2. Trên menu Google Sheet, chọn: Tiện ích mở rộng (Extensions) -> Apps Script.
 *   3. Xóa toàn bộ code mẫu, dán toàn bộ file này vào và bấm Lưu (Ctrl + S).
 *   4. (Tùy chọn tạo biểu đồ ngay trong Google Sheet): Chọn hàm `khoiTaoSheetVaBieuDo`
 *      trên thanh công cụ rồi bấm "Chạy" (Run) 1 lần và cấp quyền.
 *   5. Bấm nút xanh "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment):
 *        - Chọn loại: Ứng dụng web (Web app)
 *        - Thực thi dưới tư cách (Execute as): Tôi (Me)
 *        - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *      -> Bấm "Triển khai" và sao chép đường link Web App (https://script.google.com/macros/s/.../exec).
 *   6. Dán đường link đó vào biến GOOGLE_SHEETS_WEBAPP_URL ở cuối file khao-sat.js.
 * ============================================================================
 */

var SHEET_NAME = 'KetQuaKhaoSat';
var SUMMARY_SHEET_NAME = 'TongHopBieuDo';

/**
 * Đảm bảo tab dữ liệu thô tồn tại và có đủ 7 cột tiêu đề (100% ẩn danh)
 */
function getOrCreateDataSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Thời gian (UTC+7)',
      'Nhánh',
      'Điểm số',
      'Thang tối đa',
      'Mức rủi ro / Nhóm kết quả',
      'Tên lá bài',
      'Ví gợi ý',
    ]);
    sheet.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#FDE8EE');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Chạy 1 lần trong Apps Script để tạo sẵn tab "TongHopBieuDo"
 * chứa bảng công thức COUNTIF tự động + 2 biểu đồ trực quan ngay trên Google Sheet
 */
function khoiTaoSheetVaBieuDo() {
  getOrCreateDataSheet_();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sumSheet = ss.getSheetByName(SUMMARY_SHEET_NAME);
  if (!sumSheet) {
    sumSheet = ss.insertSheet(SUMMARY_SHEET_NAME);
  }
  sumSheet.clear();

  // Xóa biểu đồ cũ nếu chạy lại
  sumSheet.getCharts().forEach(function (chart) {
    sumSheet.removeChart(chart);
  });

  // Bảng 1: Tổng quan 2 nhánh
  sumSheet.getRange('A1:B1').setValues([['Tổng quan nhánh khảo sát', 'Số lượt']]).setFontWeight('bold').setBackground('#F1F5F9');
  sumSheet.getRange('A2:B4').setValues([
    ['Tổng số lượt tham gia', '=COUNTA(' + SHEET_NAME + '!A2:A)'],
    ['Nhánh A (Ví thường)', '=COUNTIF(' + SHEET_NAME + '!B2:B, "Nhánh A*")'],
    ['Nhánh B (Ví trả sau)', '=COUNTIF(' + SHEET_NAME + '!B2:B, "Nhánh B*")'],
  ]);

  // Bảng 2: Phân bố Mức rủi ro / Kết quả
  sumSheet.getRange('A6:B6').setValues([['Mức độ rủi ro / Kết quả', 'Số lượt']]).setFontWeight('bold').setBackground('#F1F5F9');
  sumSheet.getRange('A7:B11').setValues([
    ['Ví thường: Kiểm soát tốt (<=30đ)', '=COUNTIF(' + SHEET_NAME + '!E2:E, "Ví thường - Kiểm soát tốt*")'],
    ['Ví thường: Cần tối ưu (>30đ)', '=COUNTIF(' + SHEET_NAME + '!E2:E, "Ví thường - Cần tối ưu*")'],
    ['Trả sau: Low Risk (0-35đ)', '=COUNTIF(' + SHEET_NAME + '!E2:E, "Low Risk*")'],
    ['Trả sau: Medium Risk (36-69đ)', '=COUNTIF(' + SHEET_NAME + '!E2:E, "Medium Risk*")'],
    ['Trả sau: High Risk (70-100đ)', '=COUNTIF(' + SHEET_NAME + '!E2:E, "High Risk*")'],
  ]);

  // Bảng 3: Ứng dụng ví được gợi ý nhiều nhất
  sumSheet.getRange('A13:B13').setValues([['Ứng dụng ví gợi ý', 'Số lượt']]).setFontWeight('bold').setBackground('#F1F5F9');
  sumSheet.getRange('A14:B16').setValues([
    ['MoMo', '=COUNTIF(' + SHEET_NAME + '!G2:G, "MoMo")'],
    ['ShopeePay', '=COUNTIF(' + SHEET_NAME + '!G2:G, "ShopeePay")'],
    ['ZaloPay', '=COUNTIF(' + SHEET_NAME + '!G2:G, "ZaloPay")'],
  ]);

  sumSheet.autoResizeColumns(1, 2);

  // Biểu đồ 1: Biểu đồ cột ngang Phân bố Mức độ Rủi ro
  var riskChart = sumSheet
    .newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(sumSheet.getRange('A6:B11'))
    .setPosition(1, 4, 0, 0)
    .setOption('title', 'Phân bố Mức độ Rủi ro & Nhóm Kết quả Khảo sát')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#8E2443'])
    .setOption('width', 520)
    .setOption('height', 300)
    .build();
  sumSheet.insertChart(riskChart);

  // Biểu đồ 2: Biểu đồ tròn Tỷ lệ Ứng dụng Ví phù hợp nhất
  var walletChart = sumSheet
    .newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(sumSheet.getRange('A13:B16'))
    .setPosition(17, 4, 0, 0)
    .setOption('title', 'Tỷ lệ Ứng dụng Ví được đề xuất (MoMo / ShopeePay / ZaloPay)')
    .setOption('colors', ['#A50064', '#EE4D2D', '#0068FF'])
    .setOption('width', 520)
    .setOption('height', 300)
    .build();
  sumSheet.insertChart(walletChart);
}

/**
 * Nhận kết quả khảo sát ẩn danh từ trang khao-sat.html (HTTP POST)
 */
function doPost(e) {
  try {
    var sheet = getOrCreateDataSheet_();
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);

    var nowStr = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');

    sheet.appendRow([
      nowStr,
      String(payload.branch || ''),
      Number(payload.score || 0),
      Number(payload.maxScore || 100),
      String(payload.riskLevel || ''),
      String(payload.cardName || ''),
      String(payload.walletName || ''),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, savedAt: nowStr })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Trả về số liệu tổng hợp ẩn danh dạng JSON để khao-sat.html vẽ biểu đồ realtime (HTTP GET)
 */
function doGet() {
  try {
    var sheet = getOrCreateDataSheet_();
    var lastRow = sheet.getLastRow();

    var stats = {
      ok: true,
      total: 0,
      branchA: 0,
      branchB: 0,
      avgBranchBScore: 0,
      riskLevels: {
        normalGood: 0,
        normalLoss: 0,
        low: 0,
        medium: 0,
        high: 0,
      },
      wallets: {
        MoMo: 0,
        ShopeePay: 0,
        ZaloPay: 0,
      },
      lastUpdated: '',
    };

    if (lastRow >= 2) {
      var rows = sheet.getRange(2, 1, lastRow - 1, 7).getValues();
      var branchBScoreSum = 0;

      for (var i = 0; i < rows.length; i += 1) {
        var row = rows[i];
        var ts = String(row[0] || '');
        var branch = String(row[1] || '');
        var score = Number(row[2] || 0);
        var riskLevel = String(row[4] || '');
        var walletName = String(row[6] || '');

        if (!branch && !riskLevel) continue;

        stats.total += 1;
        if (ts) stats.lastUpdated = ts;

        if (branch.indexOf('Nhánh A') === 0) {
          stats.branchA += 1;
        } else if (branch.indexOf('Nhánh B') === 0) {
          stats.branchB += 1;
          branchBScoreSum += score;
        }

        if (riskLevel.indexOf('Ví thường - Kiểm soát tốt') === 0) {
          stats.riskLevels.normalGood += 1;
        } else if (riskLevel.indexOf('Ví thường - Cần tối ưu') === 0) {
          stats.riskLevels.normalLoss += 1;
        } else if (riskLevel.indexOf('Low Risk') === 0) {
          stats.riskLevels.low += 1;
        } else if (riskLevel.indexOf('Medium Risk') === 0) {
          stats.riskLevels.medium += 1;
        } else if (riskLevel.indexOf('High Risk') === 0) {
          stats.riskLevels.high += 1;
        }

        if (walletName === 'MoMo') stats.wallets.MoMo += 1;
        else if (walletName === 'ShopeePay') stats.wallets.ShopeePay += 1;
        else if (walletName === 'ZaloPay') stats.wallets.ZaloPay += 1;
      }

      if (stats.branchB > 0) {
        stats.avgBranchBScore = Math.round((branchBScoreSum / stats.branchB) * 10) / 10;
      }
    }

    return ContentService.createTextOutput(JSON.stringify(stats)).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
