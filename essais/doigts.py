# doigts.py : la manette au téléphone, à plusieurs doigts
from playwright.sync_api import sync_playwright
import subprocess
subprocess.run(['/tmp/srv.sh'])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); er = []
    for nom, v in [('couche', (844, 390)), ('debout', (390, 844)), ('petit', (360, 640)), ('mini', (320, 568))]:
        g = b.new_context(viewport={'width': v[0], 'height': v[1]}, has_touch=True, is_mobile=True, device_scale_factor=2).new_page()
        g.on('pageerror', lambda e: er.append(str(e)[:300]))
        g.goto('http://localhost:8123/index.html'); g.wait_for_function('()=>window.NUIT'); g.tap('#affiche [data-va=phare]'); g.wait_for_timeout(2500)
        g.evaluate("()=>{NUIT.entrer(true);const P=NUIT.N.P;P.poser(5400,2140,0,0)}"); g.wait_for_timeout(400)
        B = {q: g.locator(s).bounding_box() for q, s in {'l': '.croix [data-k=l]', 'r': '.croix [data-k=r]', 'haut': '.croix [data-k=u]', 'saut': '.gestes [data-k=u]', 'a': '.gestes [data-k=a]'}.items()}
        print(nom, {k: [round(q[i]) for i in ('x', 'y', 'width', 'height')] for k, q in B.items()})
        c = g.context.new_cdp_session(g); D = {}
        # à la fin d'un toucher, on nomme le doigt qui se lève, pas ceux qui restent
        def env(t, L): c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': B[k]['x'] + B[k]['width'] / 2, 'y': B[k]['y'] + B[k]['height'] / 2, 'id': i} for i, k in L]})
        def pose(i, k): D[i] = k; env('touchStart', D.items())
        def leve(i): env('touchEnd', [(i, D.pop(i))])
        def etat(): return g.evaluate("()=>[...document.querySelectorAll('#pad .on')].map(q=>q.ariaLabel).join(' + ')+' · vy '+NUIT.N.P.vy.toFixed(0)+' x '+NUIT.N.P.x.toFixed(0)+' '+NUIT.N.P.mode")
        pose(1, 'l'); g.wait_for_timeout(450); pose(2, 'saut'); g.wait_for_timeout(120); print('  court et saute :', etat()); g.screenshot(path=f'/tmp/d_{nom}.png')
        leve(2); g.wait_for_timeout(900); print('  retombe, court encore :', etat()); leve(1)
        pose(1, 'haut'); g.wait_for_timeout(60); pose(2, 'saut'); g.wait_for_timeout(60); leve(2); g.wait_for_timeout(60); print('  la flèche tient encore :', etat()); leve(1); g.wait_for_timeout(60); print('  plus rien :', etat())
    print('ERR', er); b.close()
