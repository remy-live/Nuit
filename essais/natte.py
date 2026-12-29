# natte.py sortie : la nuque de près, au repos, en marche, en course et au demi-tour, en chemise et en ciré
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':752});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0")
    g.goto('http://localhost:8123/index.html');g.wait_for_timeout(400)
    I=[]
    for cire in (0,1):
        for quoi in ('repos','marche','course','tour'):
            u=g.evaluate("""([cire,quoi])=>{NUIT.entrer();NUIT.voile.a=0;const {N,I,rendu}=NUIT,{P,m}=N;P.cire=cire;m.lampe.feu=m.lampe.air=1;P.prendreLampe();const J=(k,s)=>{for(const q of 'lr')NUIT.presse(q,0);for(const q of k)NUIT.presse(q,1);for(let i=0;i<s*60;i++)NUIT.pas()};J('',.8);if(quoi=='marche')J('r',.75);if(quoi=='course'){N.e.vu=1;J('r',1.4)}if(quoi=='tour'){J('l',.6);J('r',.13)}
              const c=document.querySelector('#toile');c.width=5120;c.height=3008;rendu.saut=1;NUIT.peindre();const k=c.width/rendu.vw,x=(P.x-rendu.cx-P.f*3)*k,y=(P.y-35-rendu.cy)*k,w=20*k;
              const d=document.createElement('canvas');d.width=d.height=480;d.getContext('2d').drawImage(c,x-w/2,y-w/2,w,w,0,0,480,480);const u=d.toDataURL('image/png');c.width=1280;c.height=752;return u}""",[cire,quoi])
            I.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
    print('ERR',er);b.close()
S=Image.new('RGB',(482*4,964))
for i,q in enumerate(I):S.paste(q,(i%4*482,i//4*482))
S.save(sys.argv[1])
