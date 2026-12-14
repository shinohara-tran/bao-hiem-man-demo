"""Kiểm thử giao diện demo MẶN bằng Playwright (Chromium headless).

Chạy từ thư mục gốc repo:  python kiem_thu/kiem_thu_giao_dien.py
Tự bật một http.server tạm trên 127.0.0.1, chạy các kịch bản, in PASS/FAIL,
lưu ảnh chụp vào kiem_thu/anh_giao_dien/. Thoát mã 1 nếu có ca FAIL.
"""
import os, subprocess, sys, time, socket
from playwright.sync_api import sync_playwright

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANH = os.path.join(GOC, 'kiem_thu', 'anh_giao_dien')
os.makedirs(ANH, exist_ok=True)

def cong_trong():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

PORT = cong_trong()
URL = f'http://127.0.0.1:{PORT}/index.html'
may = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                       cwd=GOC, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(50):
    try: socket.create_connection(('127.0.0.1', PORT), .2).close(); break
    except OSError: time.sleep(.1)

ket_qua = []
def ca(ten, dk, chi_tiet=''):
    ket_qua.append(bool(dk))
    print(('PASS ' if dk else 'FAIL ') + ten + (f'  ({chi_tiet})' if chi_tiet else ''))

def mo(p, w, h, giam=False):
    ctx = p.chromium.launch(headless=True).new_context(viewport={'width': w, 'height': h},
                                                       reduced_motion='reduce' if giam else 'no-preference')
    pg = ctx.new_page()
    loi = []
    pg.on('pageerror', lambda e: loi.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and loi.append(m.text))
    pg.goto(URL); pg.wait_for_load_state('networkidle')
    return ctx, pg, loi

def tong(pg):  # số tiền ở thanh trên, dạng số nguyên
    return int(''.join(c for c in pg.inner_text('#bar-total') if c.isdigit()) or 0)

try:
    with sync_playwright() as p:
        # ---------- Máy tính 1440 ----------
        ctx, pg, loi = mo(p, 1440, 900)
        ca('Trang tải, không lỗi console', not loi, '; '.join(loi))
        ca('Có đúng một h1', pg.locator('h1').count() == 1)
        ca('Mức ban đầu = 1', pg.get_attribute('body', 'data-muc') == '1')
        ca('Dải đợt có 9 nút', pg.locator('#rounds .rd').count() == 9)
        ca('Danh sách 5 HTX', pg.locator('#tram-list .tr').count() == 5)
        ca('Câu tóm tắt mùa có nội dung', 'đỉnh' in pg.inner_text('#rounds-for') or 'dưới mốc' in pg.inner_text('#rounds-for'))
        ca('Nút Phát nằm trong màn hình đầu', pg.locator('#btn-play').bounding_box()['y'] < 900)
        ca('Không tràn ngang', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        tran = pg.evaluate("[...document.querySelectorAll('.tr, .panel')].filter(e => e.scrollWidth > e.clientWidth + 1 && !e.querySelector('.river-scroll, .cmp-wrap, table')).length")
        ca('Không ô nào bị chữ tràn ra ngoài', tran == 0, f'{tran} ô')
        pg.screenshot(path=os.path.join(ANH, 'desktop-dau.png'))

        # Bấm một đợt bằng bàn phím: focus phải giữ nguyên trên nút (DOM không bị dựng lại)
        pg.focus('#rounds .rd[data-i="5"]'); pg.keyboard.press('Enter'); pg.wait_for_timeout(700)
        ca('Bấm đợt 17/03 -> mức 3', pg.get_attribute('body', 'data-muc') == '3')
        ca('Focus giữ trên nút đợt sau khi bấm', pg.evaluate("document.activeElement.matches('#rounds .rd[data-i=\"5\"]')"))
        ca('Cột đợt dùng transform, không dùng height', pg.evaluate(
            "getComputedStyle(document.querySelector('#rounds .rd i')).transitionProperty.split(', ').every(x => x !== 'height')"))
        ca('Chấm HTX dùng transform, không dùng left', pg.evaluate(
            "getComputedStyle(document.querySelector('#tram-list .trk')).transitionProperty.includes('transform')"
            " && !getComputedStyle(document.querySelector('#tram-list .now')).transitionProperty.includes('left')"))
        pg.screenshot(path=os.path.join(ANH, 'desktop-muc3.png'))

        # Chọn HTX khác bằng danh sách
        pg.click('#tram-list .tr[data-id="cho-lach"]'); pg.wait_for_timeout(300)
        ca('Chọn Chợ Lách đổi tên ở hero', pg.inner_text('#who') == 'Chợ Lách')
        ca('Chợ Lách được đánh dấu aria-pressed', pg.get_attribute('#tram-list .tr[data-id="cho-lach"]', 'aria-pressed') == 'true')
        pg.click('#tram-list .tr[data-id="binh-dai"]')

        # Phát lại cả mùa (bỏ đợt đang chọn trước)
        pg.click('#btn-reset'); pg.wait_for_timeout(300)
        ca('Bắt đầu vụ mới: tổng chi = 0', tong(pg) == 0)
        pg.click('#btn-play')
        pg.wait_for_function("document.querySelector('#btn-play').textContent.includes('Phát lại')", timeout=30000)
        ca('Hết mùa: tổng chi 156.000.000 đ', tong(pg) == 156_000_000, pg.inner_text('#bar-total'))
        ca('Sổ chi trả có dòng', pg.locator('#ledger tr').count() > 0)
        ca('Có tin nhắn HTX', pg.locator('#hp-list .msg, #hp-list button').count() > 0)
        ca('Chuỗi toàn vẹn', 'toàn vẹn' in pg.inner_text('#chain-st'))

        # Biên lai
        pg.locator('#ledger tr').first.click()
        ca('Biên lai mở', pg.is_visible('#modal'))
        pg.keyboard.press('Escape')
        ca('Esc đóng biên lai', not pg.is_visible('#modal'))
        pg.focus('#ledger tr'); pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
        for _ in range(10): pg.keyboard.press('Tab')
        ca('Tab không thoát khỏi biên lai', pg.evaluate("document.querySelector('#modal').contains(document.activeElement)"))
        pg.keyboard.press('Escape')
        ca('Đóng biên lai trả focus về dòng đã mở', pg.evaluate("document.activeElement.matches('#ledger tr')"))

        # Thử sửa bản ghi cũ
        pg.click('#btn-sua'); pg.wait_for_timeout(300)
        ca('Sửa bản ghi -> chuỗi báo lỗi', 'toàn vẹn' not in pg.inner_text('#chain-st'), pg.inner_text('#chain-st'))
        pg.click('#btn-sua')

        # Oracle
        for k in ['muoi', 'mat', 'lech', 'thuong']:
            pg.click(f'.chip[data-case="{k}"]'); pg.wait_for_timeout(150)
            ca(f'Oracle ca "{k}" có kết quả', len(pg.inner_text('#or-res').strip()) > 10)

        # Thử chỉ số tay
        pg.fill('#try', '7') if pg.get_attribute('#try', 'type') != 'range' else pg.eval_on_selector('#try', "e => { e.value = 7; e.dispatchEvent(new Event('input')) }")
        ca('Thử 7‰ -> chi 100%', '100%' in pg.inner_text('#try-out'), pg.inner_text('#try-out'))

        # Bảng so sánh rủi ro cơ sở
        ca('Bảng cụm trạm có 5 dòng', pg.locator('#cp-rows tr').count() == 5)

        # Hợp đồng nhập sai: báo lỗi tại chỗ, khóa nút, sửa lại thì chạy tiếp
        pg.fill('#dien-tich', '0'); pg.dispatch_event('#dien-tich', 'change'); pg.wait_for_timeout(100)
        ca('Diện tích 0: hiện lỗi và đánh dấu ô', pg.is_visible('#hd-err') and pg.get_attribute('#dien-tich', 'aria-invalid') == 'true')
        ca('Diện tích 0: khóa nút Phát', pg.is_disabled('#btn-play'))
        pg.fill('#dien-tich', '2'); pg.dispatch_event('#dien-tich', 'change'); pg.wait_for_timeout(100)
        ca('Sửa lại: hết lỗi, mở nút Phát', not pg.is_visible('#hd-err') and not pg.is_disabled('#btn-play'))

        # Phím tắt vẫn chạy sau khi bấm chuột vào một HTX
        pg.click('#tram-list .tr[data-id="ba-tri"]'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100)
        ca('Phím → chạy khi đang focus nút HTX', 'đợt 2/9' in pg.inner_text('#when'), pg.inner_text('#when'))
        pg.keyboard.press('3'); pg.wait_for_timeout(100)
        ca('Phím 3 chọn Thạnh Phú', pg.inner_text('#who') == 'Thạnh Phú')

        # Mọi kịch bản: chạy hết mùa không lỗi, tổng khớp sổ chi trả
        for o in pg.eval_on_selector_all('#kich-ban option', 'o => o.map(x => x.value)'):
            pg.select_option('#kich-ban', o); pg.click('#btn-play')
            pg.wait_for_function("document.querySelector('#btn-play').textContent.includes('Phát lại')", timeout=30000)
            ca(f'Kịch bản {o}: tổng thanh trên = tổng sổ', pg.inner_text('#bar-total') == pg.inner_text('#ledger-total'),
               pg.inner_text('#bar-total') + ' / ' + pg.inner_text('#ledger-total'))
        ca('Năm thuận lợi: câu tóm tắt đúng chữ', 'không vượt mốc' in pg.inner_text('#rounds-for'), pg.inner_text('#rounds-for'))
        ca('Không lỗi console sau toàn bộ thao tác', not loi, '; '.join(loi))
        pg.screenshot(path=os.path.join(ANH, 'desktop-full.png'), full_page=True)
        ctx.close()

        # ---------- Điện thoại 390 ----------
        ctx, pg, loi = mo(p, 390, 844)
        ca('Mobile: không tràn ngang', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        ca('Mobile: nút Phát trong màn hình đầu', pg.locator('#btn-play').bounding_box()['y'] < 844)
        kb = pg.locator('#kich-ban')
        ca('Mobile: ô kịch bản không bị cắt chữ', pg.evaluate(
            """(e => { const c = document.createElement('canvas').getContext('2d'), st = getComputedStyle(e);
                 c.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily;
                 return c.measureText(e.selectedOptions[0].text).width <= e.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) + 1;
               })(document.querySelector('#kich-ban'))"""))
        nho = pg.evaluate("""[...document.querySelectorAll('button, select, input')].filter(e => {
            const r = e.getBoundingClientRect(); return r.width && r.height && r.height < 40 && !e.closest('#rounds');
          }).map(e => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().height))""")
        ca('Mobile: vùng bấm cao >= 40px', not nho, ', '.join(nho[:8]))
        pg.screenshot(path=os.path.join(ANH, 'mobile-full.png'), full_page=True)
        ctx.close()

        # ---------- Giảm chuyển động ----------
        ctx, pg, loi = mo(p, 1440, 900, giam=True)
        pg.click('#rounds .rd[data-i="5"]')
        ca('Reduced motion: số lớn hiện ngay 7,1', pg.inner_text('#big') == '7,1', pg.inner_text('#big'))
        ctx.close()
finally:
    may.terminate()

dat = sum(ket_qua)
print(f'\n{dat}/{len(ket_qua)} ca đạt')
sys.exit(0 if dat == len(ket_qua) else 1)
