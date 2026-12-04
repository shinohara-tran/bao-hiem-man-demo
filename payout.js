// Logic chi trả của hợp đồng bảo hiểm lúa theo độ mặn.
// Tham số theo tài liệu "Kiểm chứng mốc chi trả", Bảng KC.11. Cùng logic với contracts/SalinityInsurance.sol.
(function (root) {
  // A: mốc bắt đầu chi, B: mốc chi hết (g/L, coi xấp xỉ ‰).
  const MOC = {
    demo:    { a: 3.5,  b: 6.0 },  // mức sàn, vùng chưa có lịch sử
    sonDoc:  { a: 13.6, b: 16.1 }, // chỉ áp cho đúng trạm Sơn Đốc
  };

  // Phân vị nội suy như Excel PERCENTILE.INC (tài liệu không nêu cách nội suy).
  function phanVi(arr, p) {
    const x = arr.slice().sort((m, n) => m - n), i = (x.length - 1) * p, lo = Math.floor(i);
    return x[lo] + (x[Math.ceil(i)] - x[lo]) * (i - lo);
  }

  // Mục 2.2: A = max(3,5; P80), B = max(6,0; A + 2,5; P95), làm tròn một chữ số.
  function mocTheoTram(lichSuS) {
    if (!Array.isArray(lichSuS) || !lichSuS.length || !lichSuS.every(v => Number.isFinite(v) && v >= 0))
      throw new RangeError('Lịch sử chỉ số không hợp lệ');
    const tron = v => Math.round(v * 10) / 10;
    const a = tron(Math.max(MOC.demo.a, phanVi(lichSuS, 0.8)));
    return { a, b: tron(Math.max(MOC.demo.b, a + 2.5, phanVi(lichSuS, 0.95))) };
  }

  function kiemTraSoDo(S) {
    if (!Number.isFinite(S) || S < 0) throw new RangeError('Độ mặn không hợp lệ: ' + S);
  }

  // Số nguyên phần trăm g/L, giống hệt cách smart contract tính.
  const x100 = v => Math.round(v * 100);

  function tyLeChiTra(S, moc = MOC.demo) {
    kiemTraSoDo(S);
    const a = x100(moc.a), b = x100(moc.b);
    return Math.min(1, Math.max(0, (x100(S) - a) / (b - a)));
  }

  function payout(S, soTienBaoHiem, moc = MOC.demo) {
    kiemTraSoDo(S);
    const a = x100(moc.a), b = x100(moc.b);
    const phan = Math.min(b - a, Math.max(0, x100(S) - a));
    return Math.floor(soTienBaoHiem * phan / (b - a));
  }

  function xepMuc(S, moc = MOC.demo) {
    const tyLe = tyLeChiTra(S, moc);
    const bac = tyLe === 0 ? 1 : tyLe < 1 ? 2 : 3;
    return { bac, ten: ['Chưa tới mốc chi', 'Chi một phần', 'Chi tối đa'][bac - 1], tyLe };
  }

  // Một hợp đồng cho một vụ: chỉ chi phần chênh khi S tăng; một bản tin (maBanTin) chỉ được xử lý một lần.
  function taoHopDong({ dienTichHa, soTienMoiHa, moc = MOC.demo }) {
    if (!(dienTichHa > 0) || !(soTienMoiHa > 0)) throw new RangeError('Diện tích và số tiền bảo hiểm phải lớn hơn 0');
    if (!(moc.b > moc.a)) throw new RangeError('Mốc B phải lớn hơn mốc A');
    const soTienBaoHiem = Math.round(dienTichHa * soTienMoiHa);
    const daXuLy = new Set();
    let daTra = 0;
    return {
      soTienBaoHiem,
      moc,
      get daTra() { return daTra; },
      guiSoDo(S, maBanTin) {
        const muc = xepMuc(S, moc);
        const trung = maBanTin !== undefined && daXuLy.has(maBanTin);
        const chiThem = trung ? 0 : Math.max(0, payout(S, soTienBaoHiem, moc) - daTra);
        if (maBanTin !== undefined) daXuLy.add(maBanTin);
        daTra += chiThem;
        return { muc, tyLe: muc.tyLe, chiThem, daTra, trung };
      },
    };
  }

  // ---------- Trung bình trượt 72 giờ (mục 3) ----------
  // chuoi: giá trị đồng thuận cách đều nhau, null nếu thiếu. soMau = số mẫu trong 72 giờ (đo theo giờ: 72; 2 giờ/lần: 36).
  // Cửa sổ thiếu dù chỉ một mẫu thì không tính. S = max các trung bình trượt; không có cửa sổ đủ thì S = null.
  function tinhChiSoVu(chuoi, soMau = 72) {
    const truot = chuoi.map((_, t) => {
      if (t < soMau - 1) return null;
      const w = chuoi.slice(t - soMau + 1, t + 1);
      return w.every(v => Number.isFinite(v) && v >= 0) ? w.reduce((m, v) => m + v, 0) / soMau : null;
    });
    const du = truot.filter(v => v !== null);
    return {
      truot,
      S: du.length ? Math.round(Math.max(...du) * 100) / 100 : null,
      cuaSoThieu: Math.max(0, chuoi.length - soMau + 1) - du.length, // > 0: cần "chờ kiểm tra"
    };
  }

  // ---------- Oracle đa nguồn (mục 4.2.1 và 4.3.1) ----------
  // nguon: [{ ten, giaTri, ketNoi, chuKyHopLe }]
  // Bước 1: loại nguồn mất kết nối hoặc sai chữ ký số.
  // Bước 2: lấy trung vị các nguồn hợp lệ.
  // Bước 3: đồng thuận 2/3: cần ít nhất 2/3 tổng số nguồn hợp lệ VÀ nằm trong ±bienDo quanh trung vị.
  // Không đạt thì trả 'CHO_KIEM_TRA' (không tự từ chối, chuyển giám định bổ sung).
  function trungVi(arr) {
    const a = arr.slice().sort((x, y) => x - y), n = a.length;
    if (!n) return NaN;
    return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
  }

  function tinhOracleDaNguon(nguon, bienDo = 0.15) {
    // Mô hình này yêu cầu tối thiểu 3 nguồn độc lập. Với ít hơn 3 nguồn,
    // không đủ cơ sở để thực hiện cơ chế đồng thuận 2/3.
    const dauVao = Array.isArray(nguon) ? nguon : [];
    const tongNguon = dauVao.length;
    const chiTiet = dauVao.map(n => {
      let trangThai = 'hop-le', lyDo = '';
      if (!n.ketNoi) { trangThai = 'loai'; lyDo = 'Mất kết nối'; }
      else if (!n.chuKyHopLe) { trangThai = 'loai'; lyDo = 'Sai chữ ký số'; }
      else if (!Number.isFinite(n.giaTri) || n.giaTri < 0) { trangThai = 'loai'; lyDo = 'Giá trị không hợp lệ'; }
      return { ...n, trangThai, lyDo };
    });
    if (tongNguon < 3) {
      return { trangThai: 'CHO_KIEM_TRA', giaTri: null, chiTiet,
        lyDo: `Chỉ có ${tongNguon} nguồn được cấu hình; cần tối thiểu 3 nguồn độc lập` };
    }
    const can = Math.ceil(tongNguon * 2 / 3);
    const hopLe = chiTiet.filter(n => n.trangThai === 'hop-le');
    if (hopLe.length < can) {
      return { trangThai: 'CHO_KIEM_TRA', giaTri: null, chiTiet,
        lyDo: `Chỉ ${hopLe.length}/${tongNguon} nguồn hoạt động, cần tối thiểu ${can}` };
    }
    const tv = trungVi(hopLe.map(n => n.giaTri));
    hopLe.forEach(n => {
      if (Math.abs(n.giaTri - tv) > bienDo * tv) { n.trangThai = 'lech'; n.lyDo = `Lệch quá ±${Math.round(bienDo * 100)}% so với trung vị`; }
    });
    const dongThuan = chiTiet.filter(n => n.trangThai === 'hop-le').length;
    if (dongThuan < can) {
      return { trangThai: 'CHO_KIEM_TRA', giaTri: null, trungVi: tv, chiTiet,
        lyDo: `Chỉ ${dongThuan}/${tongNguon} nguồn đồng thuận, cần tối thiểu ${can}` };
    }
    return { trangThai: 'HOP_LE', giaTri: Math.round(tv * 100) / 100, trungVi: tv, chiTiet,
      lyDo: `${dongThuan}/${tongNguon} nguồn đồng thuận` };
  }

  const api = { MOC, mocTheoTram, xepMuc, tyLeChiTra, payout, taoHopDong, tinhChiSoVu, trungVi, tinhOracleDaNguon };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BaoHiem = api;

  // Tự kiểm tra: chạy `node payout.js`.
  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    const assert = require('assert');
    let soKiemTra = 0;
    const kt = (f) => { f(); soKiemTra++; };

    // --- Giá trị kiểm tra Bảng KC.11, KC.5, KC.8 ---
    const T = 60000000;
    for (const [S, tien] of [[3.49, 0], [3.5, 0], [3.6, 2400000], [4.75, 30000000], [4.9, 33600000], [6.0, T], [7.1, T]])
      kt(() => assert.strictEqual(payout(S, T), tien));
    for (const [S, tien] of [[13.6, 0], [14.0, 9600000], [14.85, 30000000], [15.5, 45600000], [16.1, T]])
      kt(() => assert.strictEqual(payout(S, T, MOC.sonDoc), tien));
    kt(() => assert.strictEqual([7.1, 6.0, 4.9, 3.6, 1.4].reduce((m, v) => m + payout(v, T), 0), 156000000));
    kt(() => assert.throws(() => xepMuc(-1)));
    kt(() => assert.throws(() => xepMuc(NaN)));

    // --- Mốc theo trạm ---
    kt(() => assert.deepStrictEqual(mocTheoTram([1, 2, 3]), { a: 3.5, b: 6 }));
    kt(() => assert.deepStrictEqual(mocTheoTram([10, 10, 10, 10, 10]), { a: 10, b: 12.5 }));
    kt(() => assert.throws(() => mocTheoTram([])));

    // --- Chi phần chênh, không chi trùng, không thu hồi ---
    const hd = taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000 });
    kt(() => assert.strictEqual(hd.guiSoDo(4.75, 'r1').chiThem, 30000000));
    kt(() => assert.strictEqual(hd.guiSoDo(4.75, 'r2').chiThem, 0));
    kt(() => assert.strictEqual(hd.guiSoDo(6.0, 'r1').trung, true));
    kt(() => assert.strictEqual(hd.guiSoDo(6.0, 'r3').chiThem, 30000000));
    kt(() => assert.strictEqual(hd.guiSoDo(3.0, 'r4').chiThem, 0));
    kt(() => assert.strictEqual(hd.daTra, 60000000));

    // --- Trung bình trượt 72 giờ ---
    kt(() => assert.strictEqual(tinhChiSoVu(Array(71).fill(5)).S, null));
    kt(() => assert.strictEqual(tinhChiSoVu(Array(72).fill(5)).S, 5));
    kt(() => assert.strictEqual(tinhChiSoVu([...Array(72).fill(4), ...Array(36).fill(6)]).S, 5));
    kt(() => { const c = Array(73).fill(5); c[0] = null; const r = tinhChiSoVu(c); assert.strictEqual(r.S, 5); assert.strictEqual(r.cuaSoThieu, 1); });
    kt(() => assert.strictEqual(tinhChiSoVu(Array(36).fill(5), 36).S, 5));

    // --- Oracle đa nguồn (mục 4.3.1) ---
    const N = (a, b, c) => [a, b, c].map((v, i) => ({ ten: 'N' + i, giaTri: v, ketNoi: true, chuKyHopLe: true }));
    kt(() => assert.strictEqual(trungVi([3, 1, 2]), 2));
    kt(() => assert.strictEqual(trungVi([1, 2, 3, 4]), 2.5));
    kt(() => { const r = tinhOracleDaNguon(N(3.6, 3.7, 3.5)); assert.strictEqual(r.trangThai, 'HOP_LE'); assert.strictEqual(r.giaTri, 3.6); });
    // đổ muối vào một cảm biến: trung vị không bị kéo lệch, nguồn bị gắn cờ
    kt(() => { const r = tinhOracleDaNguon(N(3.6, 15, 3.5)); assert.strictEqual(r.trangThai, 'HOP_LE'); assert.strictEqual(r.giaTri, 3.6); assert.strictEqual(r.chiTiet[1].trangThai, 'lech'); });
    // các nguồn mâu thuẫn: chờ kiểm tra
    kt(() => assert.strictEqual(tinhOracleDaNguon(N(3.0, 4.5, 6.0)).trangThai, 'CHO_KIEM_TRA'));
    // mất kết nối 2/3 nguồn: chờ kiểm tra
    kt(() => { const n = N(3.6, 3.7, 3.5); n[1].ketNoi = false; n[2].ketNoi = false; assert.strictEqual(tinhOracleDaNguon(n).trangThai, 'CHO_KIEM_TRA'); });
    // sai chữ ký số một nguồn: vẫn đủ 2/3
    kt(() => { const n = N(4.6, 4.7, 9.9); n[2].chuKyHopLe = false; const r = tinhOracleDaNguon(n); assert.strictEqual(r.trangThai, 'HOP_LE'); assert.strictEqual(r.giaTri, 4.65); });
    // Không đủ ba nguồn độc lập: luôn chờ kiểm tra, kể cả khi 0 hoặc 1 nguồn có dữ liệu.
    kt(() => assert.strictEqual(tinhOracleDaNguon([]).trangThai, 'CHO_KIEM_TRA'));
    kt(() => assert.strictEqual(tinhOracleDaNguon(N(3.6, 3.7, 3.5).slice(0, 1)).trangThai, 'CHO_KIEM_TRA'));
    kt(() => assert.strictEqual(tinhOracleDaNguon(N(3.6, 3.7, 3.5).slice(0, 2)).trangThai, 'CHO_KIEM_TRA'));

    console.log(`payout.js: tất cả ${soKiemTra} kiểm tra đều đạt`);
  }
})(this);
