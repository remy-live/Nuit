# toutes.py : on ouvre chaque essai de la zone dans la vraie page, on laisse tourner, et on relève les erreurs
from playwright.sync_api import sync_playwright
import subprocess,sys
subprocess.run(['/tmp/srv.sh'])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':640,'height':360});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('()=>window.NUIT');g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
    n=g.evaluate("()=>NUIT.zone.essais.length");mal=0
    for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 0,min(n,int(sys.argv[2]) if len(sys.argv)>2 else n)):
        r=g.evaluate("""i=>{const q=NUIT.zone.essais[i],nom=q.nom;if(q.mer!=null||q.tableau!=null)return [nom,''];try{NUIT.allerA(q);for(let k=0;k<40&&NUIT.scene==='jeu';k++)NUIT.pas();for(let k=0;k<2;k++)NUIT.peindre();return [nom,'']}catch(e){return [nom,String(e).slice(0,160)]}}""",i)
        if r[1] or er: mal+=1;print(i,r[0],r[1],er[:1]);er.clear()
    print(n,'essais, en erreur :',mal);b.close()
