# recul.py lieu [x,y] n image : le recul à la molette, en n images, de la vue normale à l'image d'ensemble. lieu comme dans lieu.py
import sys,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET');g.evaluate('q=>COMMENCER(q)',sys.argv[1])
    if ',' in sys.argv[2]:
        g.evaluate("([x,y])=>{N.P.changer?.('libre');N.P.poser(x,y,0,0);J('',.5)}",[float(v) for v in sys.argv[2].split(',')]);sys.argv.pop(2)
    n=int(sys.argv[2]);I=[]
    for i in range(n):
        d=g.evaluate("u=>{window.RENDU&&(RENDU.loupe=(RENDU.ampleur||1)**u);return VOIR(0)}",i/(n-1));I.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
    print(er,g.evaluate("[RENDU.vh|0,RENDU.ampleur]"));b.close()
c=3;w=620;h=int(I[0].height*w/I[0].width);S=Image.new('RGB',(w*c,h*((n+c-1)//c)))
for i,q in enumerate(I):S.paste(q.resize((w-3,h-3)),(i%c*w,i//c*h))
S.save(sys.argv[3])
