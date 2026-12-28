# zoom.py tableau t x0,y0,x1,y1 (en fraction) sortie [px] [W] : un détail, à la taille où on le verra
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
k=int(sys.argv[1]);t=float(sys.argv[2]);B=[float(v) for v in sys.argv[3].split(',')];px=int(sys.argv[5]) if len(sys.argv)>5 else 1920;W=int(sys.argv[6]) if len(sys.argv)>6 else 340
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('http://localhost:8123/essais/essai.html');g.wait_for_timeout(300)
    I=Image.open(io.BytesIO(base64.b64decode(g.evaluate("([k,t,W,px])=>FILM.image(k,t,W,px)",[k,t,W,px]).split(',')[1])));print('ERR',er);b.close()
w,h=I.size;I.crop((int(B[0]*w),int(B[1]*h),int(B[2]*w),int(B[3]*h))).save(sys.argv[4])
