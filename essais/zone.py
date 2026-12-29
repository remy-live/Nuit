# zone.py : chaque rubrique de la zone d’essais en image, puis chaque vignette, d’un clic ; et, pendant un essai, la barre des voisins
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1000,'height':760});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:300]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT');g.wait_for_timeout(500);g.keyboard.press('t')
    N=g.evaluate("document.querySelectorAll('#essais .rubriques button').length")
    for i in range(N):
        g.evaluate("i=>document.querySelectorAll('#essais .rubriques button')[i].click()",i);g.wait_for_timeout(7000 if i<4 else 3000);g.screenshot(path=f'/tmp/zr{i}.png')
    n=g.evaluate("document.querySelectorAll('#essais .cartes button').length")
    for i in range(n):
        if not g.evaluate("NUIT.zone.ouverte"):g.keyboard.press('t')
        g.evaluate("i=>document.querySelectorAll('#essais .cartes button')[i].click()",i);g.wait_for_timeout(300)
        print(i,g.evaluate("[document.querySelector('#essais').querySelectorAll('.cartes button')[%d].querySelector('span').textContent,document.querySelector('#nom').textContent,document.querySelector('#voisins').hidden?'—':document.querySelector('#voisins [aria-pressed=true]').textContent,NUIT.scene,NUIT.zone.ouverte].join(' · ')"%i))
    # les voisins : N, B, un clic ; et la même place d'une version à l'autre
    g.keyboard.press('t');g.evaluate("document.querySelectorAll('#essais .cartes button')[5].click()");g.wait_for_timeout(400)
    g.keyboard.down('ArrowRight');g.wait_for_timeout(1800);g.keyboard.up('ArrowRight');g.wait_for_timeout(300);x=g.evaluate("NUIT.N.P.x");g.mouse.move(500,300);g.wait_for_timeout(100);g.screenshot(path='/tmp/zv0.png')
    g.keyboard.press('n');g.wait_for_timeout(1900);g.mouse.move(520,300);g.wait_for_timeout(100);print('N :',g.evaluate("document.querySelector('#nom').textContent"),'décalage',round(g.evaluate("NUIT.N.P.x")-x,1));g.screenshot(path='/tmp/zv1.png')
    g.keyboard.press('b');g.wait_for_timeout(200);print('B :',g.evaluate("document.querySelector('#nom').textContent"))
    g.click('#voisins button >> nth=0');g.wait_for_timeout(200);print('clic :',g.evaluate("document.querySelector('#nom').textContent"))
    print('ERR',er);b.close()
