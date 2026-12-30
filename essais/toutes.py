# toutes.py : on ouvre chaque essai de la zone dans la vraie page, on laisse tourner, et on relève les erreurs
from playwright.sync_api import sync_playwright
import subprocess,sys
subprocess.run(['/tmp/srv.sh'])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':640,'height':360});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate("()=>{window.requestAnimationFrame=()=>0}");g.click('#affiche [data-essais]');g.wait_for_timeout(600)
    n=g.evaluate("()=>document.querySelectorAll('#essais .cartes button').length");mal=0
    for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 0,min(n,int(sys.argv[2]) if len(sys.argv)>2 else n)):
        r=g.evaluate("""i=>{const b=document.querySelectorAll('#essais .cartes button')[i],nom=b.textContent.slice(0,40);try{b.click();for(let k=0;k<40&&NUIT.scene==='jeu';k++)NUIT.pas();for(let k=0;k<2;k++)NUIT.peindre();return [nom,'']}catch(e){return [nom,String(e).slice(0,160)]}}""",i)
        if r[1] or er: mal+=1;print(i,r[0],r[1],er[:1]);er.clear()
    print(n,'essais, en erreur :',mal);b.close()
