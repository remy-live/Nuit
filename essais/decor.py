# decor.py n… (sans rien : tous) : entre dans ces décors par la zone d'essais, y marche au clavier, recule ; dit les erreurs et la durée d'une image
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1100,'height':620});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT');g.wait_for_timeout(300);g.keyboard.press('t');g.wait_for_timeout(1500)
    for i in sys.argv[1:] or range(g.evaluate("document.querySelectorAll('#essais .cartes button').length&&[...document.querySelectorAll('#essais section')].slice(0,3).flatMap(s=>[...s.querySelectorAll('.cartes button')]).length")):
        if not g.evaluate("NUIT.zone.ouverte"):g.keyboard.press('t');g.wait_for_timeout(200)
        g.evaluate("i=>[...document.querySelectorAll('#essais section')].slice(0,3).flatMap(s=>[...s.querySelectorAll('.cartes button')])[i].click()",int(i));g.wait_for_timeout(900)
        x0=g.evaluate("NUIT.N.P.x");g.keyboard.down('ArrowRight');g.wait_for_timeout(2500);g.keyboard.up('ArrowRight')
        print(i,g.evaluate("document.querySelector('#nom').textContent"),'marche',round(g.evaluate("NUIT.N.P.x")-x0),g.evaluate("(()=>{const t=performance.now();let n=0;while(performance.now()-t<400){NUIT.peindre();n++}return 'image '+((performance.now()-t)/n).toFixed(1)})()"),g.evaluate("(()=>{const t=performance.now();let n=0;while(performance.now()-t<300){NUIT.pas();n++}return 'pas '+((performance.now()-t)/n).toFixed(2)})()"))
        # la vue est un nombre, et l'image montre quelque chose
        v=g.evaluate("NUIT.rendu.vh");c=len(set(__import__('PIL.Image').Image.open(__import__('io').BytesIO(g.screenshot())).convert('RGB').resize((80,45)).getdata()))
        if not v or v!=v or c<60:print('   VIDE',v,c)
        g.screenshot(path=f'/tmp/dz{i}.png');g.keyboard.press('c');g.wait_for_timeout(2600);g.screenshot(path=f'/tmp/dz{i}c.png');g.keyboard.press('c')
    print('ERR',er);b.close()
