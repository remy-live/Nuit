# cordes.py n s : elle vit s secondes sur chaque corde du jeu, touches tirées au sort, n fois. Elle ne doit la quitter que si on le demande, ou si le sol est sous ses pieds ; et jamais d'un à-coup.
import sys
from playwright.sync_api import sync_playwright
n=int(sys.argv[1]);s=int(sys.argv[2])
LIEUX=[('descente',618,289.6,"J('d',3);J('d',1+2.4*h())",1),('descente',710,1089,"J('r',.3);J('d',5);J('ru',.3);J('r',.5)",2)]
# et partout ailleurs : on la met en l'air contre un nœud de chaque corde, elle l'attrape
VOLE="const c=m.cordes[Math.floor(h()*m.cordes.length)];const n=1+Math.floor(h()*(c.x.length-2));P.poser(c.x[n]-3*P.f,c.y[n]+31,0,20);J('u',.25)"
LIEUX+=[(q,None,None,VOLE,3) for q in ('e5','f0','f1')]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET',timeout=15000);mal=0;tot=0
    for L in LIEUX:
        for k in range(n):
            r=g.evaluate("""([L,k,s])=>{let z=k*7919+13;const h=()=>((z=(z*1103515245+12345)&0x7fffffff)/0x7fffffff);const [q,x,y,js,saute]=L;COMMENCER(q);const {P,m}=N;if(x!=null)P.poser(x,y,0,0);if(!m.cordes.length)return ['rien'];J('',.3);eval(js);
              const R=[];let t=0,u='',avant=null,noeud=0;if(P.mode!=='corde')return saute===3?['rien']:['pas sur la corde '+P.mode+' '+P.x.toFixed(0)+','+P.y.toFixed(0)];
              if(h()<.5)P.f=-P.f;
              for(let i=0;i<s*60;i++){if(--t<=0){t=10+h()*60;u=['l','r','l','r','d','u','ld','rd',''][Math.floor(h()*9)]}
                if(i===90&&h()<.7){const c=P.etat?.c,a=c?.att.at(-1);if(a){a.use=99;a.calme=1e-3;a.tient??=1;noeud=1}}
                avant=[P.vx,P.vy,P.x,P.y];J(u,1/60);const dv=Math.hypot(P.vx-avant[0],P.vy-avant[1]);
                if(P.mode!=='corde'){const sol=m.sonde(P.x,P.y-12,P.x,P.y+92);if(P.mode==='echelle'||P.mode==='hisse'||sol)break;
                  R.push('LÂCHE '+(i/60).toFixed(1)+'s '+u+' → '+P.mode+' '+P.x.toFixed(0)+','+P.y.toFixed(0)+' f'+P.f+' dist '+m.dist(P.x,P.y-12).toFixed(1)+' nœud '+noeud);break}
                const sort=Math.hypot(P.vx,P.vy)-Math.hypot(avant[0],avant[1]);if(sort>45)R.push('À-COUP '+(i/60).toFixed(1)+'s '+avant.map(q=>q.toFixed(0))+' → '+P.vx.toFixed(0)+','+P.vy.toFixed(0));
                if(m.dist(P.x,P.y-12)<-1)R.push('DANS LA ROCHE '+P.x.toFixed(0)+','+P.y.toFixed(0)+' '+m.dist(P.x,P.y-12).toFixed(1))}
              return R}""",[list(L),k,s])
            if r==['rien']: continue
            tot+=1
            if r: mal+=1;print(L[0],L[4],k,r[:3])
        print('·',L[0],tot,flush=True)
    print(tot,'essais,',mal,'anomalies · ERR',er);b.close()
