#!/usr/bin/env python3
"""把 index.html 里指向 .md 的链接改写成经 view.html 渲染的链接。每次重建索引后跑一次。"""
import re, sys, urllib.parse as u
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(p, encoding='utf-8').read()
new, n = re.subn(r'href="([^"]+\.md)"', lambda m: 'href="view.html?f=%s"' % u.quote(m.group(1), safe=''), s)
open(p, 'w', encoding='utf-8').write(new)
print('改写 %d 条' % n)
