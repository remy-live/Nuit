# traits.py salle n [graine] : joue une salle au hasard et cherche les traits verticaux que l'eau dessinerait (une pointe étroite et haute)
import sys,base64,io,json
from playwright.sync_api import sync_playwright
JS=open('/home/claude/w/jeu/essais/traits.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://localhost:8123/essais/lieu.html');g.wait_for_function('window.PRET',timeout=15000)
    g.evaluate(JS)
    s=sys.argv[1];n=int(sys.argv[2]);d=int(sys.argv[3]) if len(sys.argv)>3 else 1
    R=[]
    for i in range(d,d+n):
        r=g.evaluate("([s,i])=>TRAITS(s,i)",[s,i]);R.append(r)
        if r['image']:open(f'/tmp/trait-{s}-{i}.png','wb').write(base64.b64decode(r['image'].split(',')[1]))
        if r['long']:open(f'/tmp/long-{s}-{i}.png','wb').write(base64.b64decode(r['long'].split(',')[1]))
        print(s,i,'pire',round(r['pire'],1),'à',r['ou'],'t',r['t'],'dure',r['dure'],'vol %.1f–%.1f'%tuple(r['vol']),r['journal'][-90:] if r['pire']>99 else '',flush=True)
    print('ERR',er);b.close()
