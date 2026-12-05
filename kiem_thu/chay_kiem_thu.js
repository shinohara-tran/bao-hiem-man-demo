// Kiểm thử mô hình bảo hiểm lúa theo độ mặn.
// Phần A: kiểm thử chức năng bằng dữ liệu MÔ PHỎNG (payout.js và contracts/SalinityInsurance.sol).
// Phần B: backtest bằng dữ liệu THỰC ĐO Sơn Đốc 1996–2016 và năng suất lúa đông xuân Bến Tre.
// Chạy: node kiem_thu/chay_kiem_thu.js   (phần smart contract cần: npm i --no-save solc ganache ethers)
// Kết quả ghi vào kiem_thu/ket_qua_kiem_thu.md và kiem_thu/backtest_son_doc.csv. Có ca FAIL thì thoát mã 1.
const fs = require('fs'), path = require('path'), assert = require('assert'), { spawnSync } = require('child_process');
const P = require('../payout.js');

const THU_MUC = __dirname, GOC = path.join(__dirname, '..');
const T = 60000000; // hợp đồng mẫu 2 ha × 30 triệu đồng/ha (Bảng KC.11)
const tien = n => n === null || n === undefined ? '—' : Math.round(n).toLocaleString('vi-VN') + ' đ';
const trieu = n => (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tr';
const so = (n, k = 2) => n === null || n === undefined ? '—' : n.toLocaleString('vi-VN', { maximumFractionDigits: k });
const nguon = (...v) => v.map((g, i) => ({ ten: 'N' + (i + 1), giaTri: g, ketNoi: true, chuKyHopLe: true }));
const loi = f => { try { f(); return 'không lỗi'; } catch (e) { return 'lỗi ' + e.name; } };

// ---------------------------------------------------------------- Phần A
const ca = [];
const hienThiMacDinh = v => v === null ? 'null' : Array.isArray(v) ? v.join('; ')
  : typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${k}: ${x === null ? 'null' : typeof x === 'number' ? so(x) : x}`).join('; ')
  : typeof v === 'number' ? so(v) : String(v);
function kt(nhom, ten, dauVao, mongDoi, tinh, hienThi = hienThiMacDinh) {
  const ma = 'TC' + String(ca.length + 1).padStart(2, '0');
  let thucTe, ketQua;
  try { thucTe = tinh(); assert.deepStrictEqual(thucTe, mongDoi); ketQua = 'PASS'; }
  catch (e) { ketQua = 'FAIL'; if (thucTe === undefined) thucTe = 'Lỗi: ' + e.message; }
  ca.push({ ma, nhom, ten, dauVao, mongDoi: hienThi(mongDoi), thucTe: hienThi(thucTe), ketQua });
}
const kTien = (nhom, ten, dauVao, mong, f) => kt(nhom, ten, dauVao, mong, f, tien);

// Luồng một bản tin: Oracle đồng thuận thì gửi S vào hợp đồng, không thì "chờ kiểm tra" (giống markPending).
function xuLyBanTin(hd, dsNguon, ma) {
  const r = P.tinhOracleDaNguon(dsNguon);
  return r.trangThai === 'HOP_LE' ? { trangThai: 'HOP_LE', ...hd.guiSoDo(r.giaTri, ma) } : { trangThai: r.trangThai, chiThem: 0 };
}

const A1 = 'Mức chi 0% / 50% / 100%';
kTien(A1, 'Dưới mốc A: không chi', 'S = 3,0‰, mốc demo 3,5–6,0', 0, () => P.payout(3.0, T));
kTien(A1, 'Giữa A và B: chi 50%', 'S = 4,75‰ (KC.11)', 30000000, () => P.payout(4.75, T));
kTien(A1, 'Tại B: chi 100%', 'S = 6,0‰ (KC.11)', T, () => P.payout(6.0, T));
kTien(A1, 'Trên B: không chi quá số tiền bảo hiểm', 'S = 9,0‰', T, () => P.payout(9.0, T));
kTien(A1, 'Mốc riêng Sơn Đốc: chi 50%', 'S = 14,85 g/L, mốc 13,6–16,1 (KC.5)', 30000000, () => P.payout(14.85, T, P.MOC.sonDoc));
kTien(A1, 'Mốc riêng Sơn Đốc: chi 76%', 'S = 15,5 g/L (KC.5)', 45600000, () => P.payout(15.5, T, P.MOC.sonDoc));
kTien(A1, 'Tổng 5 vùng demo khớp Bảng KC.8', 'Đỉnh 7,1 / 6,0 / 4,9 / 3,6 / 1,4‰', 156000000,
  () => [7.1, 6.0, 4.9, 3.6, 1.4].reduce((m, s) => m + P.payout(s, T), 0));

const A2 = 'Giá trị đúng tại ngưỡng';
kTien(A2, 'Sát dưới A', 'S = 3,49‰', 0, () => P.payout(3.49, T));
kTien(A2, 'Đúng tại A: chưa chi (KC.5: "từ A trở xuống 0")', 'S = 3,50‰', 0, () => P.payout(3.5, T));
kTien(A2, 'Sát trên A: chi rất nhỏ, không có bước nhảy', 'S = 3,51‰', 240000, () => P.payout(3.51, T));
kTien(A2, 'Sát dưới B', 'S = 5,99‰', 59760000, () => P.payout(5.99, T));
kTien(A2, 'Đúng tại B', 'S = 6,00‰', T, () => P.payout(6.0, T));
kTien(A2, 'Đúng tại A Sơn Đốc', 'S = 13,6 g/L', 0, () => P.payout(13.6, T, P.MOC.sonDoc));
kTien(A2, 'Đúng tại B Sơn Đốc', 'S = 16,1 g/L', T, () => P.payout(16.1, T, P.MOC.sonDoc));
kTien(A2, 'Sai số dấu phẩy động tại A không làm phát sinh chi', 'S = 3,5000000001‰ (làm tròn 0,01 như contract)', 0,
  () => P.payout(3.5000000001, T));
kTien(A2, 'Bước nhảy lớn nhất khi S lệch 0,01‰ (bản cũ: 30 triệu)', 'Mọi S từ 0 đến 10‰, bước 0,01', 240000, () => {
  let max = 0;
  for (let i = 1; i <= 1000; i++) max = Math.max(max, P.payout(i / 100, T) - P.payout((i - 1) / 100, T));
  return max;
});
kt(A2, 'Độ mặn âm bị từ chối', 'S = −1', 'lỗi RangeError', () => loi(() => P.payout(-1, T)));
kt(A2, 'Độ mặn không phải số bị từ chối', 'S = NaN', 'lỗi RangeError', () => loi(() => P.payout(NaN, T)));
kt(A2, 'Hợp đồng có B ≤ A bị từ chối', 'A = B = 5,0', 'lỗi RangeError',
  () => loi(() => P.taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000, moc: { a: 5, b: 5 } })));

const A3 = 'Dữ liệu bất thường từ một nguồn Oracle';
const tomTat = r => ({ trangThai: r.trangThai, giaTri: r.giaTri, nguon: r.chiTiet.map(n => n.trangThai).join(',') });
kt(A3, 'Đổ muối vào cảm biến: trung vị không bị kéo lên', '3,6 / 15,0 / 3,5‰',
  { trangThai: 'HOP_LE', giaTri: 3.6, nguon: 'hop-le,lech,hop-le' }, () => tomTat(P.tinhOracleDaNguon(nguon(3.6, 15, 3.5))));
kt(A3, 'Một nguồn bị kéo xuống: vẫn ra đúng chỉ số', '3,6 / 0,2 / 3,5‰',
  { trangThai: 'HOP_LE', giaTri: 3.5, nguon: 'hop-le,lech,hop-le' }, () => tomTat(P.tinhOracleDaNguon(nguon(3.6, 0.2, 3.5))));
kt(A3, 'Một nguồn sai chữ ký số: bị loại', '4,6 / 4,7 / 9,9‰ (N3 sai chữ ký)',
  { trangThai: 'HOP_LE', giaTri: 4.65, nguon: 'hop-le,hop-le,loai' },
  () => { const n = nguon(4.6, 4.7, 9.9); n[2].chuKyHopLe = false; return tomTat(P.tinhOracleDaNguon(n)); });
kt(A3, 'Một nguồn gửi giá trị âm: bị loại', '3,6 / 3,7 / −1‰',
  { trangThai: 'HOP_LE', giaTri: 3.65, nguon: 'hop-le,hop-le,loai' }, () => tomTat(P.tinhOracleDaNguon(nguon(3.6, 3.7, -1))));
kt(A3, 'Một nguồn gửi giá trị rỗng: bị loại', '3,6 / NaN / 3,5‰',
  { trangThai: 'HOP_LE', giaTri: 3.55, nguon: 'hop-le,loai,hop-le' }, () => tomTat(P.tinhOracleDaNguon(nguon(3.6, NaN, 3.5))));
kt(A3, 'Lệch đúng ±15% vẫn được tính là đồng thuận', '10,0 / 11,5 / 8,5',
  { trangThai: 'HOP_LE', giaTri: 10, nguon: 'hop-le,hop-le,hop-le' }, () => tomTat(P.tinhOracleDaNguon(nguon(10, 11.5, 8.5))));

const A4 = 'Không đạt đồng thuận 2/3';
kt(A4, 'Ba nguồn mâu thuẫn', '3,0 / 4,5 / 6,0‰', 'CHO_KIEM_TRA', () => P.tinhOracleDaNguon(nguon(3.0, 4.5, 6.0)).trangThai);
kt(A4, 'Hai nguồn lệch về hai phía, chỉ 1/3 đồng thuận', '10,0 / 11,6 / 8,4', 'CHO_KIEM_TRA',
  () => P.tinhOracleDaNguon(nguon(10, 11.6, 8.4)).trangThai);
kt(A4, 'Chờ kiểm tra thì không phát sinh chi trả', 'Hợp đồng 60 tr, bản tin 3,0 / 4,5 / 6,0‰',
  { trangThai: 'CHO_KIEM_TRA', chiThem: 0, daTra: 0 }, () => {
    const hd = P.taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000 });
    const r = xuLyBanTin(hd, nguon(3.0, 4.5, 6.0), 'b1');
    return { trangThai: r.trangThai, chiThem: r.chiThem, daTra: hd.daTra };
  });

const A5 = 'Thiếu dữ liệu';
kt(A5, 'Mất kết nối 2/3 nguồn', '3,6 / — / — (N2, N3 mất kết nối)', 'CHO_KIEM_TRA',
  () => { const n = nguon(3.6, 3.7, 3.5); n[1].ketNoi = n[2].ketNoi = false; return P.tinhOracleDaNguon(n).trangThai; });
kt(A5, 'Chỉ cấu hình 2 nguồn', '3,6 / 3,7‰', 'CHO_KIEM_TRA', () => P.tinhOracleDaNguon(nguon(3.6, 3.7)).trangThai);
kt(A5, 'Không có nguồn nào', '[]', 'CHO_KIEM_TRA', () => P.tinhOracleDaNguon([]).trangThai);
kt(A5, 'Chưa đủ cửa sổ 72 giờ: chưa có chỉ số', '71 giờ, mỗi giờ 5,0‰', null, () => P.tinhChiSoVu(Array(71).fill(5)).S);
kt(A5, 'Vừa đủ 72 giờ', '72 giờ, mỗi giờ 5,0‰', 5, () => P.tinhChiSoVu(Array(72).fill(5)).S);
kt(A5, 'Mất 1 giờ ở giữa: không có cửa sổ đủ, báo thiếu', '100 giờ 5,0‰, thiếu giờ thứ 51',
  { S: null, cuaSoThieu: 29 }, () => { const c = Array(100).fill(5); c[50] = null; const r = P.tinhChiSoVu(c); return { S: r.S, cuaSoThieu: r.cuaSoThieu }; });
kt(A5, 'Chuỗi rỗng không gây lỗi', '[]', { S: null, cuaSoThieu: 0 },
  () => { const r = P.tinhChiSoVu([]); return { S: r.S, cuaSoThieu: r.cuaSoThieu }; });
kt(A5, 'Gai nhiễu 1 giờ bị trung bình 72 giờ làm phẳng', '72 giờ 4,0‰, một giờ vọt lên 30‰', 4.36,
  () => { const c = Array(72).fill(4); c[30] = 30; return P.tinhChiSoVu(c).S; });
kt(A5, 'Chuỗi đo 2 giờ/lần: cửa sổ 72 giờ = 36 mẫu', '36 mẫu 5,0‰', 5, () => P.tinhChiSoVu(Array(36).fill(5), 36).S);

const A6 = 'Chuyển mức chi và chống chi trùng';
{
  const hd = P.taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000 });
  const buoc = (ten, dauVao, mong, S, ma) => kt(A6, ten, dauVao, mong, () => {
    const r = hd.guiSoDo(S, ma); return { chiThem: tien(r.chiThem), daTra: tien(hd.daTra), trung: r.trung };
  });
  buoc('Lên 50%: chi lần đầu', 'Bản tin r1, S = 4,75‰', { chiThem: tien(30e6), daTra: tien(30e6), trung: false }, 4.75, 'r1');
  buoc('Lên 100%: chỉ chi phần chênh', 'Bản tin r2, S = 6,0‰', { chiThem: tien(30e6), daTra: tien(60e6), trung: false }, 6.0, 'r2');
  buoc('Gửi lại đúng bản tin cũ', 'Bản tin r2 lần hai', { chiThem: tien(0), daTra: tien(60e6), trung: true }, 6.0, 'r2');
  buoc('Bản tin cũ bị sửa số: vẫn bị chặn', 'Bản tin r1, S sửa thành 9,0‰', { chiThem: tien(0), daTra: tien(60e6), trung: true }, 9.0, 'r1');
  buoc('Mặn giảm: không thu hồi', 'Bản tin r3, S = 3,0‰', { chiThem: tien(0), daTra: tien(60e6), trung: false }, 3.0, 'r3');
  buoc('Mặn tăng tiếp khi đã chi đủ: không chi thêm', 'Bản tin r4, S = 9,0‰', { chiThem: tien(0), daTra: tien(60e6), trung: false }, 9.0, 'r4');
}
kTien(A6, 'Chi nhiều bước cộng lại đúng bằng chi một lần', 'S tăng dần 3,6 / 4,0 / 4,75 / 5,5 / 5,9‰ (5,9‰ = 96%)', 57600000, () => {
  const hd = P.taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000 });
  return [3.6, 4.0, 4.75, 5.5, 5.9].reduce((m, s, i) => m + hd.guiSoDo(s, 'b' + i).chiThem, 0);
});
kt(A6, 'Mã bản tin của hợp đồng này không chặn hợp đồng khác', 'Hai hợp đồng cùng nhận bản tin r1, S = 4,75‰',
  [tien(30e6), tien(30e6)], () => {
    const h1 = P.taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000 }), h2 = P.taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000 });
    return [tien(h1.guiSoDo(4.75, 'r1').chiThem), tien(h2.guiSoDo(4.75, 'r1').chiThem)];
  });

const A7 = 'Tích hợp: 3 nguồn theo giờ → Oracle → 72 giờ → chi trả';
// 96 giờ, 3 nguồn đo 4,9 / 5,0 / 5,1‰. Lỗi chèn vào: N3 bị đổ muối (20‰) giờ 10–19, N2 mất kết nối giờ `matKetNoi`.
function chuoiDongThuan(matKetNoi) {
  return Array.from({ length: 96 }, (_, h) => {
    const n = nguon(4.9, 5.0, h >= 10 && h < 20 ? 20 : 5.1);
    if (matKetNoi.includes(h)) n[1].ketNoi = false;
    const r = P.tinhOracleDaNguon(n);
    return r.trangThai === 'HOP_LE' ? r.giaTri : null;
  });
}
kt(A7, 'Lỗi rời rạc: hệ thống vẫn ra S đúng và chi đúng', 'N3 đổ muối giờ 10–19, N2 mất kết nối giờ 40–44',
  { S: 5, cuaSoThieu: 0, chi: tien(36e6) }, () => {
    const r = P.tinhChiSoVu(chuoiDongThuan([40, 41, 42, 43, 44]));
    return { S: r.S, cuaSoThieu: r.cuaSoThieu, chi: tien(P.payout(r.S, T)) };
  });
kt(A7, 'Hai lỗi trùng giờ: giờ đó chờ kiểm tra, cửa sổ chứa nó bị báo thiếu', 'N3 đổ muối và N2 mất kết nối cùng giờ 15',
  { S: 5, cuaSoThieu: 16 }, () => { const r = P.tinhChiSoVu(chuoiDongThuan([15])); return { S: r.S, cuaSoThieu: r.cuaSoThieu }; });

// ---- Smart contract: chạy bộ test của contract và đối chiếu entitlement() trên chuỗi với payout() của JS.
const A8 = 'Smart Contract (Solidity, chuỗi giả lập ganache)';
let coDeps = true;
try { ['solc', 'ganache', 'ethers'].forEach(m => require.resolve(m, { paths: [GOC, process.cwd()] })); } catch { coDeps = false; }
const boQua = (ten, dauVao) => ca.push({ ma: 'TC' + String(ca.length + 1).padStart(2, '0'), nhom: A8, ten, dauVao,
  mongDoi: 'PASS', thucTe: 'Chưa cài solc, ganache, ethers', ketQua: 'SKIP' });

async function phanContract() {
  if (!coDeps) {
    boQua('Bộ test của contract (tạo hợp đồng, phân quyền, chống trùng, xác nhận ngân hàng)', 'contracts/SalinityInsurance.test.js');
    boQua('entitlement() trên chuỗi khớp payout() của JS', 'Lưới S, demo và Sơn Đốc');
    return;
  }
  const r = spawnSync(process.execPath, [path.join(GOC, 'contracts/SalinityInsurance.test.js')],
    { encoding: 'utf8', env: { ...process.env, NODE_PATH: [path.join(GOC, 'node_modules'), path.join(process.cwd(), 'node_modules')].join(path.delimiter) } });
  // ganache in cảnh báo µWS ra stderr; chỉ xét mã thoát và dòng cuối của stdout.
  const dong = r.status === 0 ? r.stdout.trim().split('\n').pop() : `mã thoát ${r.status}: ${(r.stderr || r.stdout).trim().split('\n')[0]}`;
  kt(A8, 'Bộ test của contract: tạo hợp đồng, trùng vụ, sai quyền, bản tin trùng, phần chênh, không thu hồi, chờ kiểm tra, xác nhận ngân hàng một lần',
    'node contracts/SalinityInsurance.test.js', 'SalinityInsurance: tất cả kiểm tra đều đạt', () => dong);

  const req = m => require(require.resolve(m, { paths: [GOC, process.cwd()] }));
  const solc = req('solc'), ganache = req('ganache'), { ethers } = req('ethers');
  const out = JSON.parse(solc.compile(JSON.stringify({
    language: 'Solidity', sources: { c: { content: fs.readFileSync(path.join(GOC, 'contracts/SalinityInsurance.sol'), 'utf8') } },
    settings: { evmVersion: 'paris', outputSelection: { '*': { '*': ['abi', 'evm.bytecode'] } } },
  })));
  const art = out.contracts.c.SalinityInsurance;
  const provider = new ethers.BrowserProvider(ganache.provider({ logging: { quiet: true } }), undefined, { cacheTimeout: -1 });
  const insurer = await provider.getSigner(0), oracle = await provider.getSigner(1);
  const c = await new ethers.ContractFactory(art.abi, art.evm.bytecode.object, insurer).deploy(oracle.address);
  await c.waitForDeployment();
  const id = ethers.encodeBytes32String;
  for (const [ma, ten, moc, tu, den] of [['DM', 'Mốc demo 3,5–6,0‰', P.MOC.demo, 0, 800], ['SD', 'Mốc Sơn Đốc 13,6–16,1 g/L', P.MOC.sonDoc, 1200, 1800]]) {
    await (await c.createPolicy(id(ma), id('htx-' + ma), id('tram-' + ma), id('DX'), id('dk'), BigInt(T),
      Math.round(moc.a * 100), Math.round(moc.b * 100))).wait();
    const lech = [];
    for (let s = tu; s <= den; s++) {
      const chuoi = Number(await c.entitlement(id(ma), s)), js = P.payout(s / 100, T, moc);
      if (chuoi !== js) lech.push(`${s / 100}: chuỗi ${chuoi}, JS ${js}`);
    }
    kt(A8, `entitlement() trên chuỗi khớp payout() của JS, ${ten}`,
      `${den - tu + 1} giá trị S từ ${so(tu / 100)} đến ${so(den / 100)}, bước 0,01`, 'khớp toàn bộ',
      () => lech.length ? `lệch ${lech.length}: ${lech.slice(0, 3).join('; ')}` : 'khớp toàn bộ');
  }
}

// ---------------------------------------------------------------- Phần B
// Quy ước như tài liệu "Kiểm chứng mốc chi trả" mục 4.3: kỳ 01/02 đến hết 30/04, lưới 2 giờ bắt đầu 01:00,
// loại cả hai bản ghi của thời điểm lặp, ô trống là thiếu, cửa sổ 72 giờ = 36 mẫu liên tiếp đủ.
const CSV = f => fs.readFileSync(path.join(THU_MUC, 'du_lieu', f), 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).map(l => l.split(','));
let _chuoi;
function chuoiSonDoc() {
  if (_chuoi) return _chuoi;
  const dong = CSV('son_doc.csv').slice(1), dem = {}, gt = {};
  dong.forEach(([t]) => { dem[t] = (dem[t] || 0) + 1; });
  dong.forEach(([t, v]) => { if (dem[t] === 1 && v !== '') gt[t] = +v; });
  const nam = [...new Set(dong.map(([t]) => +t.slice(0, 4)))].sort();
  const vu = nam.map(y => {
    const moc = [], c = [];
    for (let t = Date.UTC(y, 1, 1, 1); t < Date.UTC(y, 4, 1); t += 2 * 36e5) {
      const k = new Date(t).toISOString().slice(0, 19); moc.push(k); c.push(k in gt ? gt[k] : null);
    }
    return { nam: y, moc, c };
  });
  const trongKy = new Set(vu.flatMap(v => v.moc));
  const ngoaiLuoi = Object.keys(gt).filter(k => +k.slice(5, 7) >= 2 && +k.slice(5, 7) <= 4 && !trongKy.has(k)).length;
  return (_chuoi = { vu, tongDong: dong.length, lap: Object.values(dem).filter(n => n > 1).length,
    trong: dong.filter(([, v]) => v === '').length, ngoaiLuoi });
}
function chiSoVuSonDoc() { return chuoiSonDoc().vu.map(v => P.tinhChiSoVu(v.c, 36).S); }

// Biểu bậc thang cũ 4,0 / 5,5‰ (bản trước 05/12). Chỉ dùng để so sánh, payout.js hiện tại không còn biểu này.
const payoutCu = (S, tong) => S < 4 ? 0 : S < 5.5 ? tong / 2 : tong;
const BIEU = [
  ['cu', 'Bản cũ: bậc thang 4,0 / 5,5‰', S => payoutCu(S, T)],
  ['san', 'Tuyến tính mức sàn 3,5–6,0‰', S => P.payout(S, T, P.MOC.demo)],
  ['tram', 'Mốc theo trạm 13,6–16,1 g/L', S => P.payout(S, T, P.MOC.sonDoc)],
];

function hangSpearman(x, y) {
  const hang = a => { const s = a.map((v, i) => [v, i]).sort((m, n) => m[0] - n[0]), r = Array(a.length);
    for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++;
      for (let k = i; k <= j; k++) r[s[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
  const rx = hang(x), ry = hang(y), tb = a => a.reduce((m, v) => m + v, 0) / a.length, mx = tb(rx), my = tb(ry);
  let sxy = 0, sxx = 0, syy = 0;
  rx.forEach((_, i) => { sxy += (rx[i] - mx) * (ry[i] - my); sxx += (rx[i] - mx) ** 2; syy += (ry[i] - my) ** 2; });
  return sxy / Math.sqrt(sxx * syy);
}

function backtest() {
  const d = chuoiSonDoc();
  const nangSuat = Object.fromEntries(CSV('lua_ben_tre.csv').slice(1).map(r => [+r[0], +r[2]]));
  const trungVi = a => P.trungVi(a);
  const hang = d.vu.map(v => {
    const r = P.tinhChiSoVu(v.c, 36), coSo = v.c.filter(x => x !== null).length;
    const iDinh = r.S === null ? -1 : r.truot.findIndex(x => x !== null && Math.round(x * 100) / 100 === r.S);
    const truoc = [1, 2, 3].map(k => nangSuat[v.nam - k]);
    const tv = truoc.every(Number.isFinite) ? trungVi(truoc) : null, ns = nangSuat[v.nam];
    return {
      nam: v.nam, S: r.S, phuSong: coSo / v.c.length, soCuaSoDu: r.truot.filter(x => x !== null).length,
      dinhLuc: iDinh >= 0 ? v.moc[iDinh].replace('T', ' ').slice(0, 16) : '', nangSuat: ns, tv3: tv,
      giam: tv === null ? null : Math.max(0, 1 - ns / tv), chi: Object.fromEntries(BIEU.map(([k, , f]) => [k, r.S === null ? 0 : f(r.S)])),
    };
  });
  const tongKet = BIEU.map(([k, ten]) => {
    const c = hang.map(h => h.chi[k]);
    return { k, ten, coChi: c.filter(x => x > 0).length, du: c.filter(x => x === T).length,
      tb: c.reduce((m, v) => m + v, 0) / hang.length, tong: c.reduce((m, v) => m + v, 0) };
  });
  const soSanh = hang.filter(h => h.giam !== null);
  const nang = h => h.giam >= 0.3;
  const coChiTram = soSanh.filter(h => h.chi.tram > 0);
  const tuongQuan = hangSpearman(soSanh.map(h => h.S), soSanh.map(h => h.giam));
  const bo2016 = soSanh.filter(h => h.nam !== 2016);
  const tuongQuan2 = hangSpearman(bo2016.map(h => h.S), bo2016.map(h => h.giam));

  // Minh họa vụ 2016: đưa từng trung bình 72 giờ vào hợp đồng theo thời gian, ghi lại mỗi lần phát sinh chi.
  const v16 = d.vu.find(v => v.nam === 2016), r16 = P.tinhChiSoVu(v16.c, 36);
  const suKien = [];
  for (const [k, ten, moc] of [['tram', 'Mốc theo trạm 13,6–16,1 g/L', P.MOC.sonDoc], ['san', 'Tuyến tính mức sàn 3,5–6,0‰', P.MOC.demo]]) {
    const hd = P.taoHopDong({ dienTichHa: 2, soTienMoiHa: 30000000, moc });
    r16.truot.forEach((x, i) => {
      if (x === null) return;
      const kq = hd.guiSoDo(Math.round(x * 100) / 100, v16.moc[i]);
      if (kq.chiThem > 0) suKien.push({ bieu: ten, luc: v16.moc[i].replace('T', ' ').slice(0, 16), S: Math.round(x * 100) / 100, chiThem: kq.chiThem, daTra: kq.daTra });
    });
  }
  // Diễn biến theo tuần (7 ngày từ 01/02): trung bình 72 giờ cao nhất trong tuần và số cửa sổ đủ số đo.
  const tuan = [];
  r16.truot.forEach((x, i) => {
    const k = Math.floor((Date.parse(v16.moc[i] + 'Z') - Date.UTC(2016, 1, 1)) / (7 * 864e5));
    tuan[k] = tuan[k] || { tu: new Date(Date.UTC(2016, 1, 1) + k * 7 * 864e5), du: 0, max: null };
    if (x !== null) { tuan[k].du++; tuan[k].max = Math.max(tuan[k].max ?? 0, x); }
  });
  return { d, hang, tongKet, soSanh, nang, coChiTram, tuongQuan, tuongQuan2, suKien, r16, tuan: tuan.filter(Boolean) };
}

// ---------------------------------------------------------------- Chạy và xuất kết quả
(async () => {
  const batDau = new Date();
  // Đặt ở đây vì cần dữ liệu Phần B đã khai báo bên dưới.
  kt(A2, 'Tính lại mốc Sơn Đốc từ 21 chỉ số vụ (mục 2.2)', 'S 72 giờ các vụ 1996–2016 (Phần B)', { a: 13.6, b: 16.1 },
    () => P.mocTheoTram(chiSoVuSonDoc()));
  await phanContract();
  // Xếp lại theo nhóm (ca mốc Sơn Đốc được thêm muộn vì cần dữ liệu Phần B) rồi đánh lại mã.
  const thuTu = [A1, A2, A3, A4, A5, A6, A7, A8];
  ca.sort((x, y) => thuTu.indexOf(x.nhom) - thuTu.indexOf(y.nhom)).forEach((c, i) => { c.ma = 'TC' + String(i + 1).padStart(2, '0'); });
  const B = backtest();
  const tk = Object.fromEntries(B.tongKet.map(t => [t.k, t]));
  const S = Object.fromEntries(B.hang.map(h => [h.nam, h.S]));
  const doiChieu = [];
  // ghiChu có nghĩa là đã biết vì sao lệch: kết quả ghi LỆCH thay cho FAIL.
  const dc = (noiDung, taiLieu, tinh, dat, ghiChu = '') => doiChieu.push({ noiDung, taiLieu, tinh, ghiChu, ketQua: dat ? 'PASS' : ghiChu ? 'LỆCH' : 'FAIL' });
  const tr1 = n => so(n / 1e6, 1);
  for (const [k, ten, coChi, du, tb] of [['cu', 'Bản cũ 4,0/5,5‰', 20, 16, '51,4'], ['san', 'Tuyến tính 3,5–6,0‰', 21, 15, '52,5'], ['tram', 'Mốc theo trạm', 5, 1, '7,3']])
    dc(`${ten}: số vụ có chi / chi 100% / chi TB (triệu)`, `${coChi}/21 · ${du}/21 · ${tb}`,
      `${tk[k].coChi}/21 · ${tk[k].du}/21 · ${tr1(tk[k].tb)}`, tk[k].coChi === coChi && tk[k].du === du && tr1(tk[k].tb) === tb);
  dc('Tổng chi 21 vụ, bản cũ / mốc theo trạm (triệu)', '1.080 / 153', `${so(tk.cu.tong / 1e6, 0)} / ${so(tk.tram.tong / 1e6, 0)}`,
    Math.round(tk.cu.tong / 1e6) === 1080 && Math.round(tk.tram.tong / 1e6) === 153);
  for (const [y, s] of [[2004, '10,9'], [2005, '16,1'], [2010, '13,6'], [2013, '13,7'], [2016, '19,1']])
    dc(`S 72 giờ vụ ${y} (g/L)`, s, so(S[y], 2), so(S[y], 1) === s);
  dc('Vụ 2016 được chi đủ theo mốc trạm', '60 triệu', trieu(B.hang.find(h => h.nam === 2016).chi.tram), B.hang.find(h => h.nam === 2016).chi.tram === T);
  dc('Vụ có chi (mốc trạm) và có số so sánh: số vụ giảm ≥ 30%', '1/4', `${B.coChiTram.filter(B.nang).length}/${B.coChiTram.length}`,
    B.coChiTram.length === 4 && B.coChiTram.filter(B.nang).length === 1);
  const phuHop = B.soSanh.filter(h => (h.chi.tram > 0) === B.nang(h)).length;
  dc('Số vụ phù hợp (có chi ⇔ giảm ≥ 30%) / số vụ không giảm nặng', '15/18 · 17', `${phuHop}/${B.soSanh.length} · ${B.soSanh.filter(h => !B.nang(h)).length}`,
    phuHop === 15 && B.soSanh.length === 18 && B.soSanh.filter(h => !B.nang(h)).length === 17);
  dc('Tương quan hạng S và mức giảm năng suất, 18 vụ / bỏ 2016', '0,64 / 0,56', `${so(B.tuongQuan)} / ${so(B.tuongQuan2)}`,
    so(B.tuongQuan) === '0,64' && so(B.tuongQuan2) === '0,56',
    'Code dùng hạng trung bình khi trùng hạng (Spearman chuẩn, như RANK.AVG). Nhiều vụ giảm 0% nên trùng hạng; xếp hạng kiểu RANK.EQ cho 0,63 / 0,56. Kết luận không đổi: tương quan dương, vừa phải.');
  const v2005 = B.hang.find(h => h.nam === 2005).chi.tram;
  dc('Tiền chi vụ 2005 theo mốc trạm (mục 5)', '59,9 triệu', trieu(v2005), Math.abs(v2005 / 1e6 - 59.9) < 0.05,
    'S = 16,09 g/L chưa tới B = 16,1, tỷ lệ (1609 − 1360) / 250 = 99,6%. Tài liệu nên sửa thành 59,8 triệu.');

  const A = { pass: ca.filter(c => c.ketQua === 'PASS').length, fail: ca.filter(c => c.ketQua === 'FAIL').length, skip: ca.filter(c => c.ketQua === 'SKIP').length };
  const Bk = { pass: doiChieu.filter(c => c.ketQua === 'PASS').length, lech: doiChieu.filter(c => c.ketQua === 'LỆCH').length, fail: doiChieu.filter(c => c.ketQua === 'FAIL').length };
  const commit = spawnSync('git', ['-C', GOC, 'log', '-1', '--format=%h %ad', '--date=format:%d/%m/%Y %H:%M', '--', 'payout.js', 'contracts'], { encoding: 'utf8' }).stdout.trim();
  const ver = m => { // ethers chặn require('ethers/package.json'), nên đi ngược từ file chính lên thư mục gói
    try { let d = path.dirname(require.resolve(m, { paths: [GOC, process.cwd()] }));
      while (path.basename(d) !== m && d !== path.dirname(d)) d = path.dirname(d);
      return JSON.parse(fs.readFileSync(path.join(d, 'package.json'), 'utf8')).version; } catch { return 'chưa cài'; } };
  const o = s => String(s).replace(/\|/g, '\\|');
  const bang = (dau, rows) => [`| ${dau.join(' | ')} |`, `| ${dau.map(() => '---').join(' | ')} |`, ...rows.map(r => `| ${r.map(o).join(' | ')} |`)].join('\n');

  const md = [
    '# Kết quả kiểm thử mô hình',
    '',
    `Sinh tự động bởi \`node kiem_thu/chay_kiem_thu.js\` lúc ${batDau.toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' })} ngày ${batDau.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}. Không sửa tay file này; chạy lại script để cập nhật.`,
    '',
    `Code được kiểm thử: \`payout.js\` và \`contracts/\` tại commit ${commit || 'không rõ'}. Node ${process.version}; solc ${ver('solc')}, ganache ${ver('ganache')}, ethers ${ver('ethers')}.`,
    '',
    '| Phần | Dữ liệu | PASS | FAIL | SKIP | LỆCH nhỏ |',
    '| --- | --- | --- | --- | --- | --- |',
    `| A. Kiểm thử chức năng | Mô phỏng | ${A.pass} | ${A.fail} | ${A.skip} | — |`,
    `| B. Backtest Sơn Đốc, đối chiếu tài liệu kiểm chứng | Thực đo 1996–2016 | ${Bk.pass} | ${Bk.fail} | — | ${Bk.lech} |`,
    '',
    'LỆCH nhỏ: số của code khác số trong tài liệu ở chữ số làm tròn hoặc cách tính, đã rõ nguyên nhân và không đổi kết luận (xem cột Ghi chú).',
    '',
    'Hai phần dùng dữ liệu khác nhau và trả lời hai câu hỏi khác nhau. Phần A cho biết code tính **đúng theo quy tắc**. Phần B cho biết quy tắc đó **chi trả ra sao trên số đo thật**. PASS ở phần A không chứng minh mốc chi trả đúng.',
    '',
    '## A. Kiểm thử chức năng (dữ liệu mô phỏng)',
    '',
    `Hợp đồng mẫu 2 ha × 30 triệu đồng/ha = 60 triệu đồng. Mốc theo Bảng KC.11: demo A = 3,5‰, B = 6,0‰; Sơn Đốc A = 13,6 g/L, B = 16,1 g/L. Oracle: tối thiểu 3 nguồn, đồng thuận 2/3, lệch không quá ±15% quanh trung vị.`,
    '',
    bang(['Mã', 'Nhóm', 'Ca kiểm thử', 'Đầu vào', 'Mong đợi', 'Thực tế', 'Kết quả'], ca.map(c => [c.ma, c.nhom, c.ten, c.dauVao, c.mongDoi, c.thucTe, c.ketQua])),
    '',
    '## B. Backtest bằng dữ liệu thực đo Sơn Đốc, 1996–2016',
    '',
    '### Dữ liệu và cách tính',
    '',
    `- Độ mặn nước mặt tại Sơn Đốc (Giồng Trôm), Apel, Khiem, Nguyen & Toan (2024), GFZ Data Services, CC BY 4.0, https://doi.org/10.5880/GFZ.4.4.2024.004. File \`du_lieu/son_doc.csv\` có ${B.d.tongDong} dòng, đo 2 giờ một lần, đơn vị g/L. Loại ${B.d.lap} thời điểm lặp (cả hai bản ghi) và ${B.d.trong} ô trống. Số giá trị trong kỳ nằm lệch lưới 2 giờ: ${B.d.ngoaiLuoi}.`,
    '- Năng suất lúa đông xuân toàn tỉnh Bến Tre, file `du_lieu/lua_ben_tre.csv` (niên giám thống kê, do Minh tổng hợp).',
    '- Kỳ bảo hiểm 01/02 đến hết 30/04. S = giá trị lớn nhất của trung bình trượt 72 giờ (36 mẫu liên tiếp đủ). Ngưỡng ‰ so trực tiếp với g/L, coi là xấp xỉ bằng nhau.',
    '- Mức giảm năng suất = 1 − năng suất vụ / trung vị năng suất 3 vụ trước. "Giảm nặng" là giảm từ 30% (Thông tư liên tịch 43/2015).',
    '',
    '### Tổng hợp theo biểu chi trả (hợp đồng 60 triệu đồng)',
    '',
    bang(['Biểu chi trả', 'Số vụ có chi', 'Số vụ chi 100%', 'Chi trung bình/vụ', 'Tổng 21 vụ'],
      B.tongKet.map(t => [t.ten, `${t.coChi}/21`, `${t.du}/21`, trieu(t.tb), trieu(t.tong)])),
    '',
    '### Kết quả từng vụ',
    '',
    bang(['Vụ', 'S 72 giờ (g/L)', 'Lúc đạt đỉnh', 'Độ phủ số đo', 'Năng suất tỉnh (tạ/ha)', 'Giảm so với TV 3 vụ trước', 'Bản cũ 4,0/5,5', 'Sàn 3,5–6,0', 'Mốc trạm 13,6–16,1'],
      B.hang.map(h => [h.nam, so(h.S), h.dinhLuc, so(h.phuSong * 100, 0) + '%', so(h.nangSuat, 1), h.giam === null ? '—' : so(h.giam * 100, 0) + '%',
        trieu(h.chi.cu), trieu(h.chi.san), trieu(h.chi.tram)])),
    '',
    '### Minh họa vụ hạn mặn 2016',
    '',
    `Trong kỳ 01/02–30/04/2016 có ${B.r16.truot.filter(x => x !== null).length} cửa sổ 72 giờ đủ số đo; S = ${so(B.r16.S)} g/L. Bảng dưới đưa lần lượt từng trung bình 72 giờ vào hợp đồng theo đúng thứ tự thời gian và ghi lại mỗi lần hợp đồng phát sinh lệnh chi. Mỗi lần chỉ chi phần chênh so với số đã chi.`,
    '',
    'Diễn biến trung bình 72 giờ theo tuần:',
    '',
    bang(['Tuần từ ngày', 'Số cửa sổ đủ số đo', 'TB 72 giờ cao nhất (g/L)', 'So với mốc trạm 13,6–16,1', 'So với mức sàn 3,5–6,0'],
      B.tuan.map(t => [t.tu.toISOString().slice(0, 10), t.du, so(t.max),
        t.max === null ? 'không có số đo' : t.max >= 16.1 ? 'vượt B' : t.max > 13.6 ? 'giữa A và B' : 'dưới A',
        t.max === null ? 'không có số đo' : t.max >= 6 ? 'vượt B' : t.max > 3.5 ? 'giữa A và B' : 'dưới A'])),
    '',
    'Các lần hợp đồng phát sinh lệnh chi:',
    '',
    bang(['Biểu chi trả', 'Thời điểm', 'Trung bình 72 giờ (g/L)', 'Chi thêm', 'Lũy kế'],
      B.suKien.map(e => [e.bieu, e.luc, so(e.S), tien(e.chiThem), tien(e.daTra)])),
    '',
    `Trạm đo theo đợt (2–3 ngày đo rồi nghỉ 2–4 ngày), nên nhiều tuần chỉ có 1–2 cửa sổ đủ số đo. Vì vậy hợp đồng nhảy từ dưới mốc lên trên mốc B trong một lần cập nhật và chi đủ ngay lần đầu. Với trạm đo liên tục, hợp đồng sẽ chi nhiều lần theo phần chênh như ở các ca ${ca.filter(c => c.nhom === A6)[0].ma}–${ca.filter(c => c.nhom === A6).pop().ma} của Phần A.`,
    '',
    'Năm 2020 năng suất tỉnh còn 0,4 tạ/ha nhưng chưa có chuỗi đo theo giờ để tính S, nên chưa backtest được (đang xin dữ liệu, xem `ket_qua_tim_du_lieu.md` của Minh).',
    '',
    '### Đối chiếu với tài liệu "Kiểm chứng mốc chi trả"',
    '',
    'Chạy lại toàn bộ backtest bằng code của nhóm (`payout.js`) và so với số trong tài liệu kiểm chứng (bảng tính Google Sheets). PASS nghĩa là hai cách tính độc lập cho cùng kết quả.',
    '',
    bang(['Nội dung', 'Tài liệu', 'Code', 'Kết quả', 'Ghi chú'], doiChieu.map(c => [c.noiDung, c.taiLieu, c.tinh, c.ketQua, c.ghiChu])),
    '',
    '## Giới hạn',
    '',
    '- Phần A dùng dữ liệu mô phỏng. Smart contract chạy trên chuỗi giả lập ganache, chưa triển khai lên Sepolia.',
    '- Phần B chỉ có một trạm. Độ mặn là của trạm, năng suất là của cả tỉnh. Ngoài năm 1996, mỗi vụ chỉ có số đo ở 27–54% thời gian, nên S tính được là mức thấp nhất có thể.',
    '- Mốc Sơn Đốc được đặt từ chính 21 vụ này, nên backtest trên cùng 21 vụ có lợi thế. Chưa có dữ liệu ngoài mẫu (2017–2020) để kiểm tra.',
    '- Chưa rõ trạm nằm trong hay ngoài cống, nên chưa kết luận mốc 3,5–6,0‰ đúng hay sai cho nước vào ruộng.',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(THU_MUC, 'ket_qua_kiem_thu.md'), md);

  const csv = ['vu,S72_g_l,luc_dat_dinh,do_phu,nang_suat_ta_ha,giam_so_voi_tv3,chi_ban_cu_vnd,chi_san_3_5_6_0_vnd,chi_moc_tram_vnd',
    ...B.hang.map(h => [h.nam, h.S ?? '', h.dinhLuc, h.phuSong.toFixed(4), h.nangSuat, h.giam === null ? '' : h.giam.toFixed(4), h.chi.cu, h.chi.san, h.chi.tram].join(','))].join('\n') + '\n';
  fs.writeFileSync(path.join(THU_MUC, 'backtest_son_doc.csv'), csv);

  console.log(`Kiểm thử mô hình, ${batDau.toISOString()}, commit ${commit}`);
  console.log('\nA. KIỂM THỬ CHỨC NĂNG (dữ liệu mô phỏng)');
  ca.forEach(c => console.log(`${c.ketQua.padEnd(4)} ${c.ma} [${c.nhom}] ${c.ten}${c.ketQua === 'PASS' ? '' : `\n     mong đợi: ${c.mongDoi}\n     thực tế:  ${c.thucTe}`}`));
  console.log('\nB. BACKTEST SƠN ĐỐC (dữ liệu thực đo)');
  B.tongKet.forEach(t => console.log(`     ${t.ten}: có chi ${t.coChi}/21, chi 100% ${t.du}/21, TB ${trieu(t.tb)}, tổng ${trieu(t.tong)}`));
  doiChieu.forEach(c => console.log(`${c.ketQua.padEnd(4)} ${c.noiDung}: tài liệu ${c.taiLieu}, code ${c.tinh}${c.ghiChu ? `\n     ${c.ghiChu}` : ''}`));
  console.log(`\nTỔNG: A ${A.pass} PASS, ${A.fail} FAIL, ${A.skip} SKIP; B ${Bk.pass} PASS, ${Bk.lech} LỆCH nhỏ, ${Bk.fail} FAIL`);
  console.log('Đã ghi kiem_thu/ket_qua_kiem_thu.md và kiem_thu/backtest_son_doc.csv');
  process.exit(A.fail ? 1 : 0); // FAIL ở B là lệch số với tài liệu, cần xem lại nhưng không phải lỗi code
})().catch(e => { console.error(e); process.exit(1); });
