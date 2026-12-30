# zone.py : la zone d'essais au téléphone, dossier par dossier, puis chaque essai d'un clic ; et, pendant un essai, ses voisins
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:300]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT');g.wait_for_timeout(500);g.screenshot(path='/tmp/zd-affiche.png')
    ou="[...document.querySelectorAll('#essais .chemin button')].map(b=>b.textContent).join(' › ')";long="(()=>{const e=document.querySelector('#essais');return (e.scrollHeight/e.clientHeight).toFixed(1)+' écran'})()"
    g.tap('#affiche [data-essais]');g.wait_for_timeout(300);g.screenshot(path='/tmp/zd-0.png');print(g.evaluate(ou),g.evaluate(long))
    vu=0
    def ouvrir(k):
        global vu
        g.tap(f"#essais .liste > :not([hidden]) .dossiers button >> nth={k}");g.wait_for_timeout(200);print(' ',g.evaluate(ou),'·',g.evaluate(long),'·',g.evaluate("document.querySelectorAll('#essais .liste > :not([hidden]) .cartes button').length"),'cartes')
        n=g.evaluate("document.querySelectorAll('#essais .liste > :not([hidden]) .dossiers button').length")
        if n==0 or vu<2: g.wait_for_timeout(1500);vu+=1;g.screenshot(path=f'/tmp/zd-{vu}.png')
        for i in range(n):ouvrir(i)
        g.evaluate("[...document.querySelectorAll('#essais .chemin button')].at(-2).click()")
    for k in range(g.evaluate("document.querySelectorAll('#essais .dossiers button').length")):ouvrir(k)
    g.tap("#essais .moment");g.wait_for_timeout(500);print('moment :',g.evaluate("[NUIT.scene,document.querySelector('#nom').textContent,[...document.querySelectorAll('#voisins .rayon:first-child button')].map(b=>b.textContent).join(', ')].join(' · ')"))
    g.screenshot(path='/tmp/zd-essai.png');g.keyboard.press('b');g.wait_for_timeout(300);print('B :',g.evaluate("document.querySelector('#nom').textContent"))
    g.keyboard.press('t');g.wait_for_timeout(300);print('la zone rouvre à :',g.evaluate(ou));g.reload();g.wait_for_function('window.NUIT');g.wait_for_timeout(300);g.tap('#affiche [data-essais]');print('la page rechargée :',g.evaluate(ou))
    g.reload();g.wait_for_function('window.NUIT');g.wait_for_timeout(300);g.tap('#moment');g.wait_for_timeout(400);print('depuis l’affiche :',g.evaluate("[NUIT.scene,document.querySelector('#nom').textContent].join(' · ')"))
    print('ERR',er);b.close()
