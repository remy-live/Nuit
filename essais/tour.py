# tour.py de à : joue « Autour du phare » entre ces deux degrés : court à droite, saute aux bords, attend la rafale face au vent
import sys,base64,io,json
from playwright.sync_api import sync_playwright
from PIL import Image
V=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET');g.evaluate("COMMENCER('tour')")
    D=float(sys.argv[1]);F=float(sys.argv[2])
    r=g.evaluate("""async([D,F])=>{const {PAS,PLANCHES,cap,ou}=await import('./tour/plan.js');const {rafale}=await import('./tour/niveau.js');const {P,m,e}=N;if(D){const q=PAS.find(p=>D>=p[0]&&D<=p[1]);N.poserA(ou(D),q[2]+(q[3]-q[2])*(D-q[0])/(q[1]-q[0]))}
      const log=[];let t=0,der='',chutes=0;const bords=[...PAS.map(q=>[q[0],q[1],q[2],q[3]]),...PLANCHES.map(q=>[q[0],q[1],q[2],q[2]])];
      let sauts=0;let vu=0;
      while(t<150&&cap(P.x)<F){const d=cap(P.x);let k='r';
        const q=bords.filter(q=>d>=q[0]-1&&d<=q[1]+.5&&Math.abs(P.y-(q[2]+(q[3]-q[2])*(d-q[0])/(q[1]-q[0])))<14).sort((a,b)=>b[1]-a[1])[0];
        const au=P.sol&&P.mode==='libre';
        const suite=q&&bords.some(z=>z!==q&&z[0]<=q[1]+1&&z[1]>q[1]+1&&Math.abs(z[2]-q[3])<14);
        const ech=q&&m.sc.echelles.find(z=>Math.abs(z.x-P.x)<9&&Math.abs(z.y1-P.y)<14);
        if(ech||P.mode==='echelle'){k='u'}
        else if(P.mode==='corde'){k=(vu=(vu||0)+1/60)>1.2?'ru':'r';if(vu>1.2)vu=0}
        else if(au&&q&&!suite&&d>q[1]-3.2){k=(d>880&&d<900&&!(m.t%4.6>.2&&m.t%4.6<.5))?'':'ru'; }
        else if(!P.sol)k=(d>888&&d<926&&P.y>-306)?'u':'ru';
        J(k,1/60);t+=1/60;
        const c=(q?q[0]:'-')+':'+P.mode;if(c!==der){der=c;log.push([+t.toFixed(1),+d.toFixed(0),+P.y.toFixed(0),P.mode,q?q[0]:null].join(' '))}
        if(N.reveil){chutes++;N.reveil=0;log.push('  CHUTE '+d.toFixed(0)+' '+P.y.toFixed(0));if(chutes>4)break}}
      return {log,t,d:cap(P.x),y:P.y,fin:e.fin}}""",[D,F])
    print('\n'.join(r['log'][-60:]));print({k:v for k,v in r.items() if k!='log'},er);b.close()
