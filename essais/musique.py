# musique.py : écoute le jeu tel qu'il tourne, en temps réel. À chaque seconde : le morceau, où il en est, et ce qu'on entend (musique / tout). Arguments : film | descente secondes | lieux
import sys
from playwright.sync_api import sync_playwright
quoi=sys.argv[1];duree=float(sys.argv[2]) if len(sys.argv)>2 else 30
ESPION='''(()=>{const C=AudioNode.prototype.connect;window.OREILLE=[];const M=AudioContext.prototype.createMediaElementSource;window.SONS=[];
AudioContext.prototype.createMediaElementSource=function(e){SONS.push(e);return M.call(this,e)};
AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination&&!(this.context instanceof OfflineAudioContext)){const n=this.context.createAnalyser();n.fftSize=32768;C.call(this,n);OREILLE.push(n)}return C.call(this,d,...a)}})()'''
LIRE='''()=>{const o=OREILLE[0];let r=-99;if(o){const b=new Float32Array(o.fftSize);o.getFloatTimeDomainData(b);let s=0;for(const x of b)s+=x*x;r=10*Math.log10(s/b.length+1e-10)}
return [NUIT.scene,NUIT.N?NUIT.N.m.sc.nom:'t='+NUIT.t.toFixed(1),SONS.map(e=>e.paused?'–':e.currentTime.toFixed(1)).join(' | '),r.toFixed(0)+' dB']}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport=dict(width=700,height=420));er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
    g.add_init_script(ESPION);g.goto('http://localhost:8123/index.html');g.wait_for_timeout(1500)
    def suivre(s,pas=1000):
        for _ in range(int(s*1000/pas)):
            g.wait_for_timeout(pas);print(*g.evaluate(LIRE),sep='   ')
    if quoi=='film':
        g.click('#commencer');suivre(4);g.evaluate("NUIT.film(56)");suivre(12)
        g.keyboard.press('p');suivre(3);g.keyboard.press('p');suivre(2);g.evaluate("NUIT.film(112)");suivre(20)
    elif quoi=='descente':
        g.keyboard.press('t');g.wait_for_timeout(1500)
        g.evaluate("n=>[...document.querySelectorAll('#essais .cartes button')].find(b=>b.querySelector('span').textContent===n).click()",'L’échelle et le canot');suivre(4)
        for nom,x,y in [('la grotte',600,620),('l’épaule',700,1500),('le sable',2300,2120),('les algues',3000,2060),('le chenal',3660,2205),('le bout',4460,2230)]:
            g.evaluate("([x,y])=>NUIT.N.P.poser(x,y,0,0)",[x,y]);g.evaluate("NUIT.N.lanterne(1)");print('→',nom);suivre(duree)
    else:
        g.keyboard.press('t');g.wait_for_timeout(1500)
        for nom in ['Les bancs de sable','La forêt d’algues','Les deux caisses','Le réveil']:
            g.evaluate("()=>NUIT.zone.ouverte||NUIT.essayer(true)");g.wait_for_timeout(300)
            g.evaluate("n=>[...document.querySelectorAll('#essais .cartes button')].find(b=>b.querySelector('span').textContent===n).click()",nom);print('→',nom);suivre(5)
        g.evaluate("[...document.querySelectorAll('#voisins button')].find(b=>b.textContent==='The Final Note').click()");suivre(8);g.screenshot(path='/tmp/mus/zone.png')
        g.evaluate("[...document.querySelectorAll('#voisins button')].find(b=>b.textContent==='aucune').click()");suivre(9)
    print('erreurs',er);b.close()
