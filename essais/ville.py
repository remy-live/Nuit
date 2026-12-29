# ville.py : dans la page : elle monte par la première ruelle, passe derrière les maisons, change de style en route sans bouger, redescend par la seconde
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1100,'height':620});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT');g.keyboard.press('t');g.wait_for_timeout(300)
    g.evaluate("[...document.querySelectorAll('#essais .cartes button')].find(b=>b.textContent.startsWith('En couleurs')).click()");g.wait_for_timeout(500)
    X="NUIT.N.ou().ou.toFixed(1)+(NUIT.N.ou().derriere?' derrière':' devant')+' · '+document.querySelector('#nom').textContent"
    def jusque(u,k='ArrowRight'):
        g.keyboard.down(k)
        for _ in range(200):
            if (g.evaluate("NUIT.N.ou().ou")-u)*(1 if k=='ArrowRight' else -1)>=0:break
            g.wait_for_timeout(50)
        g.keyboard.up(k);g.wait_for_timeout(500)
    jusque(12.6);print(g.evaluate(X));g.keyboard.press('ArrowUp',delay=80);g.wait_for_timeout(3500);print(g.evaluate(X))
    jusque(22);print(g.evaluate(X));g.screenshot(path='/tmp/vi0.png');g.keyboard.press('n');g.wait_for_timeout(2200);print(g.evaluate(X));g.keyboard.press('n');g.wait_for_timeout(2200);print(g.evaluate(X));g.screenshot(path='/tmp/vi1.png')
    jusque(33.6);print(g.evaluate(X));g.keyboard.press('ArrowDown',delay=80);g.wait_for_timeout(3500);print(g.evaluate(X));jusque(38);print(g.evaluate(X));g.screenshot(path='/tmp/vi2.png')
    print('ERR',er);b.close()
