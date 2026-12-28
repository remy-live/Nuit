# voir.py tableau "t0,t1,…" sortie [colonnes] [largeur W] : le tableau à ces instants
import sys,base64,io,os,subprocess,time
from playwright.sync_api import sync_playwright
from PIL import Image
k=int(sys.argv[1]);TS=[float(x) for x in sys.argv[2].split(',')];col=int(sys.argv[4]) if len(sys.argv)>4 else 3;W=int(sys.argv[5]) if len(sys.argv)>5 else 340
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':900,'height':640});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('http://localhost:8123/essais/essai.html');g.wait_for_timeout(300)
    I=[]
    for t in TS:
        d=g.evaluate("([k,t,W])=>FILM.image(k,t,W,1000)",[k,t,W]);I.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
    print('ERR',er);b.close()
w=1860//col;h=int(I[0].height*w/I[0].width);S=Image.new('RGB',(w*col,h*((len(I)+col-1)//col)))
for i,q in enumerate(I):S.paste(q.resize((w-3,h-3)),(i%col*w,i//col*h))
S.save(sys.argv[3]);print(S.size)
