# planche.py sortie [pas] : tout le film en vignettes, tel qu'on le voit (fondus compris). Et deux contrôles : aucun nombre perdu dans les tracés, la même image deux fois pour le même instant.
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
pas=float(sys.argv[2]) if len(sys.argv)>2 else 4
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':640,'height':376});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.add_init_script("""window.requestAnimationFrame=()=>0;window.PERDUS=0;for(const n of ['moveTo','lineTo','translate','scale','rotate','arc','fillRect','quadraticCurveTo','bezierCurveTo'])
      {const f=CanvasRenderingContext2D.prototype[n];CanvasRenderingContext2D.prototype[n]=function(...a){if(a.some(v=>typeof v==='number'&&!Number.isFinite(v)))PERDUS++;return f.apply(this,a)}}""")
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(300);D=g.evaluate("NUIT.Film.duree")
    F="t=>{NUIT.film(t);NUIT.voile.a=0;NUIT.peindre();return document.querySelector('#toile').toDataURL('image/jpeg',.9)}"
    I=[];t=1;d=0
    while t<D:
        u=g.evaluate(F,t)
        if int(t)%3==1:
            g.evaluate(F,(t*7)%D);d+=u!=g.evaluate(F,t)
        I.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'));t+=pas
    print('ERR',er,'perdus',g.evaluate("PERDUS"),'différentes',d,'images',len(I));b.close()
c=5;w=1860//c;h=int(I[0].height*w/I[0].width);S=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for i,q in enumerate(I):S.paste(q.resize((w-3,h-3)),(i%c*w,i//c*h))
S.save(sys.argv[1])
