# Gộp cả game thành một tệp HTML chạy độc lập: python3 dong-goi.py -> ban-tep/menh-do.html
import base64, json, re, pathlib
R = pathlib.Path(__file__).parent; rd = lambda p: (R / p).read_text('utf-8'); safe = lambda s: re.sub(r'</(script)', r'<\\/\1', s, flags=re.I)
h = rd('index.html').replace('<link rel="stylesheet" href="style.css">', '<style>\n' + rd('style.css') + '</style>')
parts = [f'<script type="text/plain" id="vendor:{v}">{safe(rd(v))}</script>' for v in ('vendor/three.min.js', 'vendor/three-extras.js')]
parts.append('<script type="application/json" id="bookmarklet">' + json.dumps(rd('book.js') + '\n' + rd('lay-truyen.js'), ensure_ascii=False).replace('<', '\\u003c') + '</script>')
parts.append('<script>window.BIA="data:image/jpeg;base64,' + base64.b64encode((R / 'bia.jpg').read_bytes()).decode() + '"</script>')
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + safe(rd(m[1])) + '</script>', h).replace('<script>', '\n'.join(parts) + '\n<script>', 1)
(R / 'ban-tep').mkdir(exist_ok=True); (R / 'ban-tep/menh-do.html').write_text(h, 'utf-8'); print(len(h.encode()) // 1024, 'KB')
