# tableau.py nom "t,…" sortie [col] : un tableau du phare (galerie, seuil, sortie) à ces instants
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
n=sys.argv[1];TS=[float(x) for x in sys.argv[2].split(',')];col=int(sys.argv[4]) if len(sys.argv)>4 else 2
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(300)
    g.evaluate("async n=>{const {GALERIE,SORTIE,AMPOULE,CIRE}=await import('/phare/tableaux.js');window.Q=n=='cire'?{...CIRE,feu:1}:n=='sortie'?SORTIE:n=='ampoule'?{...AMPOULE,feu:1}:n=='seuil'?{...GALERIE,seuil:1}:GALERIE;NUIT.entrer();NUIT.basculer()}",n)
    I=[]
    for t in TS:
        d=g.evaluate("([t,n])=>{NUIT.voile.a=0;NUIT.N.cine={...Q,t,cire:0};NUIT.peindre();return document.querySelector('#toile').toDataURL('image/jpeg',.93)}",[t,n]);I.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
    print('ERR',er);b.close()
w=1860//col;h=int(I[0].height*w/I[0].width);S=Image.new('RGB',(w*col,h*((len(I)+col-1)//col)))
for i,q in enumerate(I):S.paste(q.resize((w-3,h-3)),(i%col*w,i//col*h))
S.save(sys.argv[3])
