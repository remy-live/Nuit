# decor.py n… (sans rien : tous) : entre dans ces décors, y marche au clavier ; dit les erreurs et la durée d'une image
import sys,io
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1100,'height':620});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT');g.wait_for_timeout(300)
    D=g.evaluate("async()=>{const {FOND,PORT,VILLES}=await import('/decors/decors.js');window.DECORS=[...FOND,...PORT,...VILLES];return DECORS.map(q=>q.nom)}")
    for i in map(int,sys.argv[1:] or range(len(D))):
        g.evaluate("i=>NUIT.allerA(DECORS[i])",i);g.wait_for_timeout(900)
        x0=g.evaluate("NUIT.N.P.x");g.keyboard.down('ArrowRight');g.wait_for_timeout(2500);g.keyboard.up('ArrowRight')
        print(i,D[i],'marche',round(g.evaluate("NUIT.N.P.x")-x0),g.evaluate("(()=>{const t=performance.now();let n=0;while(performance.now()-t<400){NUIT.peindre();n++}return 'image '+((performance.now()-t)/n).toFixed(1)})()"))
        # la vue est un nombre, et l'image montre quelque chose
        v=g.evaluate("NUIT.rendu.vh");c=len(set(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((80,45)).getdata()))
        if not v or v!=v or c<60:print('   VIDE',v,c)
    print('ERR',er);b.close()
