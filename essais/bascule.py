# bascule.py image : la bascule et la corde, de bout en bout : elle noue la corde à la caisse, prend l'autre bout, traverse, tire, et s'envole
import sys,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET');g.evaluate("()=>COMMENCER('e5')");V=[]
    def vue():V.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate('()=>VOIR()').split(',')[1]))).convert('RGB'))
    print(g.evaluate("""()=>{const va=x=>{let n=0;while(Math.abs(N.P.x-x)>4&&n++<900)J(N.P.x<x?'r':'l',1/60);J('',.3)},prendre=()=>{J('d',.3);J('da',.1);J('',1)};
      J('',1);va(N.m.cordes[0].x[0]-5);prendre();va(87);J('a',.1);J('',1.2);const c=N.m.cordes[0];const noue=!!(c.att[0]?.b||c.att.at(-1)?.b);
      const fin=()=>{const c=N.m.cordes[0];return c.att[0]?c.x.at(-1):c.x[0]};let n=0;while(!N.P.bout&&n++<6){va(fin()-5);if(N.P.f<0)J('r',.05);prendre()}
      J('r',.5);J('ru',.2);J('r',.6);J('ru',1);J('r',.4);va(260);return [noue,!!N.P.bout,N.P.x,N.P.y]}"""));vue()
    print(g.evaluate("""()=>{let k=0;const L=[];while(N.m.corps[0].y<60&&k++<900){J('a',1/60);if(k%60==0)L.push([N.m.corps[0].x|0,N.P.x|0,Math.round(N.P.hale?.F||0)])}return [k,L]}"""));vue()
    print(g.evaluate("""()=>{let k=0,h=1e9;const L=[];J('',.02);while(k++<70){J(k>14?'ru':'',1/60);h=Math.min(h,N.P.y);if(k%8==0)L.push([N.m.corps[0].x|0,N.m.corps[0].y|0,N.P.x|0,N.P.y|0,N.P.mode])}return [h,L]}"""));vue();g.evaluate("()=>J('ru',1.5)");vue();print(g.evaluate("[N.P.x,N.P.y,N.P.mode]"))
    print('ERR',er);b.close()
S=Image.new('RGB',(1860,1100))
for i,q in enumerate(V):S.paste(q.resize((927,545)),(i%2*930,i//2*548))
S.save(sys.argv[1])
