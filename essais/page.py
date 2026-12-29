# la page comme on s'en sert : commencer, avancer, passer, jouer au clavier, mettre en pause, finir ; puis sur un téléphone, au doigt
import sys
from playwright.sync_api import sync_playwright
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']
with sync_playwright() as p:
    b=p.chromium.launch(args=A);er=[]
    def neuf(**k):
        g=b.new_context(**k).new_page();g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://localhost:8123/index.html');g.wait_for_timeout(500);return g
    E="()=>[document.documentElement.dataset.scene,document.documentElement.dataset.etat,document.documentElement.dataset.barre,NUIT.t.toFixed(1),NUIT.N&&NUIT.N.P.x.toFixed(0),NUIT.N&&!!NUIT.N.cine,document.querySelector('#nom').textContent]"
    g=neuf(viewport={'width':1280,'height':752})
    print('affiche',g.evaluate(E));g.screenshot(path='/tmp/s_affiche.png')
    g.click('#commencer');g.wait_for_timeout(1500);print('film',g.evaluate(E))
    g.keyboard.press('ArrowRight');g.wait_for_timeout(200);print('+2 s',g.evaluate(E));g.screenshot(path='/tmp/s_film.png')
    g.keyboard.press(' ');g.wait_for_timeout(200);print('pause',g.evaluate(E));g.keyboard.press(' ')
    g.keyboard.press('Enter');g.wait_for_timeout(2500);print('passer',g.evaluate(E))
    g.keyboard.down('ArrowLeft');g.wait_for_timeout(700);g.keyboard.up('ArrowLeft');g.wait_for_timeout(300);print('gauche',g.evaluate(E))
    g.keyboard.press('Escape');g.wait_for_timeout(200);print('pause',g.evaluate(E));g.screenshot(path='/tmp/s_pause.png');g.keyboard.press('p');g.wait_for_timeout(100);print('reprise',g.evaluate(E))
    g.keyboard.press('3');g.wait_for_timeout(400);print('chapitre 3',g.evaluate(E));g.keyboard.press('9');g.wait_for_timeout(400);print('chapitre 9',g.evaluate(E))
    g.evaluate("()=>{NUIT.film(NUIT.Film.duree-1)}");g.wait_for_timeout(5000);print('le film finit',g.evaluate(E))
    g.evaluate("()=>{NUIT.N.fini=1}");g.wait_for_timeout(600);print('fin',g.evaluate(E));g.screenshot(path='/tmp/s_fin.png')
    g.click('#fin [data-va=phare]');g.wait_for_timeout(500);print('rejouer',g.evaluate(E))
    g.keyboard.press('0');g.wait_for_timeout(1500);print('la descente',g.evaluate(E));g.keyboard.press('c');g.wait_for_timeout(3500);g.screenshot(path='/tmp/s_carte.png');g.keyboard.down('ArrowRight');g.wait_for_timeout(1200);g.keyboard.up('ArrowRight');print('revenue',g.evaluate(E),g.evaluate('document.documentElement.dataset.vue'))
    for nom,v in [('telephone',{'width':844,'height':390}),('debout',{'width':390,'height':844})]:
        g=neuf(viewport=v,has_touch=True,is_mobile=True,device_scale_factor=3)
        g.screenshot(path=f'/tmp/s_{nom}0.png');g.tap('#affiche [data-va=phare]');g.wait_for_timeout(4500);print(nom,g.evaluate(E))
        q=g.locator('#pad [data-k=l]').bounding_box();c=g.context.new_cdp_session(g)
        c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':q['x']+20,'y':q['y']+30}]});g.wait_for_timeout(600);c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});g.wait_for_timeout(300);print(' gauche',g.evaluate(E))
        g.screenshot(path=f'/tmp/s_{nom}.png')
        print(' déborde',g.evaluate("()=>document.documentElement.scrollWidth>innerWidth"))
    print('ERREURS',er);b.close()
