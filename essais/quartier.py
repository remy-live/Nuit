# quartier.py partie image.png [départ] : la maquette du quartier, d'une traite, par un robot ; une image à chaque étape
# quartier.py hasard n s : on joue n'importe comment pendant s secondes ; elle doit toujours pouvoir finir
import sys,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
JS="""
window.O=()=>{const o=N.ou();return `${o.x.toFixed(1)},${o.y.toFixed(1)} rue ${o.rue}${o.enRoute?' en route':''} ${N.P.mode} flamme ${N.m.lampe.feu} feux ${N.m.torches.map(t=>+t.feu).join('')} herse ${N.e.herse.toFixed(1)} but ${N.but?.nom}`};
window.VA=(x,max=14)=>{let n=0,f=0,x0=0;while(Math.abs(N.ou().x-x)>.12&&n++<max*60){J(N.ou().x<x?'r':'l',1/60);if(Math.abs(N.P.x-x0)<.3)f++;else f=0;x0=N.P.x;if(f>25){J((N.ou().x<x?'r':'l')+'u',.3);f=0}}J('',.25);return O()};
window.POUSSE=(x,max=16)=>{const s=N.ou().x<x?'r':'l';let n=0;while((s==='r'?N.ou().x<x:N.ou().x>x)&&n++<max*60)J(s,1/60);J('',.3);return O()};
window.PASSE=k=>{J(k,.1);let n=0;while((N.ou().enRoute||N.P.large)&&n++<900)J('',1/60);J('',.2);return O()};
window.AGIT=()=>{J('',.05);J('a',.05);J('',1.4);return O()};
window.HISSE=(x,s)=>{let n=0,y=N.ou().y;while(N.ou().y<y+x&&n++<9){J(s,.15);J(s+'u',.5);J('',.7)}return O()};
window.TIRE=x=>{J('l',.12);J('',.1);J('a',.05);J('',.3);let n=0;while(N.ou().x<x&&n++<600)J('r',1/60);J('',.2);J('a',.05);J('',.4);return O()+' caisse '+N.m.corps.filter(b=>b.k==='caisse').map(b=>((b.x-80)/23.5).toFixed(1)).join()};
0;
"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET',timeout=8000);g.evaluate(JS)
    V=[]
    def vue(c=0): V.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate('c=>VOIR(c)',c).split(',')[1]))).convert('RGB'))
    def dire(*q): print(*q,flush=True)
    if sys.argv[1]=='partie':
        d=sys.argv[3] if len(sys.argv)>3 else 'q0'
        g.evaluate('q=>COMMENCER(q)',d)
        L=[]
        if d=='q0': L+=['POUSSE(10)','VA(5)',"HISSE(1,'l')",'VA(2)','*','POUSSE(11.5,30)','*',"HISSE(1,'r')","HISSE(1.5,'r')",'*','VA(14.9)',"PASSE('u')",'*','VA(21.6)',"PASSE('d')",'*']
        if d in('q0','q1'): L+=['VA(25.9)','*','VA(27.6)',"PASSE('u')",'*','VA(26.6)','TIRE(27.9)','VA(27.6)','*',"HISSE(1,'l')","J('',.3),O()","HISSE(1.5,'r')",'*','VA(28.7)',"PASSE('u')",'*']
        if d!='q3': L+=['VA(37.2)','*','AGIT()',"J('',2.4),O()",'VA(28.6)',"PASSE('d')",'VA(26)','VA(27.6)',"PASSE('d')",'VA(24.8)',"J('r',.12),J('',.2),O()",'AGIT()','*','VA(32.6)',"PASSE('u')",'*','VA(38.6)',"PASSE('d')"]
        L+=['VA(40.6)','*',"HISSE(1.5,'r')",'VA(41.9)','AGIT()',"J('',9),O()",'*',"J('',9),O()",'*',"J('ru',.5),J('r',.2),J('',.6),O()",'*',"HISSE(1.5,'r')",'VA(48.4)','AGIT()','*','J("",4),O()','!']
        for q in L:
            if q=='*': vue()
            elif q=='!': vue(1)
            else: dire(f'{q:18s}',g.evaluate('()=>('+q+')'))
    else:
        n,duree=int(sys.argv[2]),float(sys.argv[3])
        for i in range(n):
            r=g.evaluate('''([i,s])=>{COMMENCER('q'+i%4);let a=i*7919+13;const H=()=>(a=(a*16807)%2147483647)/2147483647;let t=0;while(t<s){const k=['r','l','r','l','ru','lu','u','d','a','','rd'][H()*11|0],d=.1+H()*1.6;J(k,d);t+=d}J('',1);
              const o=N.ou(),{P,m}=N;const mal=[];if(o.x<-.5||o.x>51.2)mal.push('dehors');if(o.y<-1.2||o.y>12)mal.push('hauteur');if(!isFinite(P.x))mal.push('NaN');
              for(const b of m.corps)if(b.k==='caisse'){const u=(b.x-80)/23.5;if(!isFinite(b.x)||b.y>30)mal.push('caisse perdue '+u)}
              /* elle répond encore */const x0=P.x,y0=P.y;J('l',.5);J('r',.8);J('',.3);const bouge=Math.abs(P.x-x0)+Math.abs(P.y-y0);return [mal.join(),O(),bouge.toFixed(0)]}''',[i,duree])
            if r[0] or i%6==0: dire(i,*r)
    dire('ERR',er);b.close()
if not V: sys.exit()
c=3;w=1860//c;h=int(V[0].height*w/V[0].width);S=Image.new('RGB',(w*c,h*((len(V)+c-1)//c)))
for i,q in enumerate(V):S.paste(q.resize((w-3,h-3)),(i%c*w,i//c*h))
S.save(sys.argv[2])
