# film.py "cle:t,cle:t…" (approche/3:t : avec la mer n° 3) sortie [colonnes] : le film, tableau par tableau, à ces instants (approche hublot chambre lampe vide reflux yeux vitre)
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
L=[(a,float(t)) for a,t in (q.split(':') for q in sys.argv[1].split(','))];col=int(sys.argv[3]) if len(sys.argv)>3 else 2;V=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.NUIT')
    for c,t in L:
        u=g.evaluate("""async([c,t])=>{const {Film,TABLEAUX}=await import('./film/film.js');const {MER}=await import('./film/mers.js');MER.choix=+(c.split('/')[1]||0);c=c.split('/')[0];const i=TABLEAUX.findIndex(q=>q.cle===c),k=document.createElement('canvas');k.width=1280;k.height=752;Film.peindreUn({i,t},k,200*1280/752);return k.toDataURL('image/png')}""",[c,t])
        V.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
    print('ERR',er);b.close()
w=1860//col;h=int(752*w/1280);S=Image.new('RGB',(w*col,h*((len(V)+col-1)//col)))
for i,q in enumerate(V):S.paste(q.resize((w-3,h-3)),(i%col*w,i//col*h))
S.save(sys.argv[2])
