# zone.py : ouvre chaque vignette de la zone d’essais, et dit où l’on arrive
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1100,'height':760});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:300]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT');g.wait_for_timeout(500)
    g.screenshot(path='/tmp/z0.png')
    g.keyboard.press('t');g.wait_for_timeout(25000)
    g.screenshot(path='/tmp/z1.png')
    g.evaluate("document.querySelector('#essais').scrollTop=560");g.wait_for_timeout(500);g.screenshot(path='/tmp/z2.png')
    g.evaluate("document.querySelector('#essais').scrollTop=9999");g.wait_for_timeout(500);g.screenshot(path='/tmp/z3.png')
    print(g.evaluate("[...document.querySelectorAll('#essais .cartes button')].map(b=>b.textContent.slice(0,40)).join(' | ')"))
    n=g.evaluate("document.querySelectorAll('#essais .cartes button').length")
    for i in range(n):
        if not g.evaluate("NUIT.zone.ouverte"):g.keyboard.press('t')
        g.evaluate("i=>document.querySelectorAll('#essais .cartes button')[i].click()",i);g.wait_for_timeout(500)
        print(i,g.evaluate("[document.querySelector('#nom').textContent,NUIT.scene,NUIT.zone.ouverte,NUIT.N?[NUIT.N.P.x|0,NUIT.N.P.y|0,NUIT.N.P.mode].join():'' ].join(' · ')"))
    g.keyboard.press('r');g.wait_for_timeout(300);g.screenshot(path='/tmp/z4.png')
    print('ERR',er);b.close()
