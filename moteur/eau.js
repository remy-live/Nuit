/* ═════════════ L'EAU ═════════════
   Une vraie simulation : les équations de l'eau peu profonde (Saint-Venant), colonne par colonne.
   Chaque colonne de 3 pixels retient un volume ; entre deux colonnes, une vitesse. La pesanteur pousse l'eau vers le plus bas,
   donc une eau laissée tranquille devient plate, toujours, et rien ne se perd : ce qui sort d'une colonne entre dans sa voisine.
   galeries : sous un plafond, l'eau se met en pression ; deux bassins reliés par un tunnel s'équilibrent (vases communicants)
   objets   : ils prennent la place de l'eau (le niveau monte), elle les porte (Archimède), et leur passage fait des vagues
   lumière  : une marée. Elle abaisse le « poids » de l'eau près d'elle ; l'eau s'y bombe, puis s'immobilise en équilibre
   gouttes  : gerbes et chutes sont des paquets d'eau en vol, qui rendent leur volume en retombant */
/* un tronçon de corps d'eau, [x, y, r, x, y, r] : à quelle distance de lui est ce point, comptée en épaisseurs. 1 : juste au bord. */
function auTroncon(x, y, [ax, ay, a, bx, by, b]) {
  const dx = bx - ax,
    dy = by - ay,
    k = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(x - ax - dx * k, y - ay - dy * k) / lp(a, b, k);
}
function Eau(m, sc, lire) {
  const { LW, LH, HT, dist } = m,
    DX = 3,
    X0 = -21,
    NC = Math.ceil((LW + 42) / DX),
    G = GRAV,
    FENTE = 0.1;
  const xc = c => X0 + (c + 0.5) * DX,
    colonne = x => cl(((x - X0) / DX) | 0, 0, NC - 1);
  /* ── les cases : dans chaque colonne, les vides entre un plafond et un sol ── */
  const sol = [],
    plaf = [],
    col = [],
    VIDE = [], // les cases sans fond : ce qui y tombe est perdu
    PREM = new Int32Array(NC + 1),
    fin = (x, y, d) => {
      let a = y - d,
        b = y;
      for (let i = 0; i < 7; i++) {
        const h = (a + b) / 2;
        if (dist(x, h) > 0 === dist(x, y - d) > 0) a = h;
        else b = h;
      }
      return (a + b) / 2;
    };
  for (let c = 0; c < NC; c++) {
    PREM[c] = sol.length;
    const x = cl(xc(c), -19, LW + 19);
    let y = HT + 10,
      libre = dist(x, y) > 0,
      haut = -1e4;
    for (; y < LH + 24; y += 1.5) {
      const l = dist(x, y) > 0;
      if (l && !libre) haut = fin(x, y, 1.5);
      if (!l && libre) {
        const bas = fin(x, y, 1.5);
        if (bas - haut > 4) {
          sol.push(bas);
          plaf.push(haut);
          col.push(c);
        }
      }
      libre = l;
    }
    if (libre) {
      VIDE.push(sol.length);
      sol.push(LH + 60);
      plaf.push(haut);
      col.push(c);
    }
  }
  PREM[NC] = sol.length;
  const N = sol.length,
    V = new Float64Array(N),
    Y = new Float64Array(N),
    YA = new Float64Array(N),
    YL = new Float64Array(N),
    VS = new Float32Array(N),
    PHI = new Float64Array(N),
    SORT = new Float64Array(N),
    NIV = new Float64Array(N).fill(NaN),
    GA = new Int32Array(N).fill(-1),
    DR = new Int32Array(N).fill(-1),
    VOIR = new Float32Array(N),
    RAI = new Float32Array(N),
    CLA = new Float32Array(N); // ce que la lune y appelle (clair.js)
  /* ── les passages d'une case à sa voisine : un seuil, un linteau ── */
  const A = [],
    B = [],
    SEUIL = [],
    OUV = [];
  for (let c = 0; c + 1 < NC; c++)
    for (let a = PREM[c]; a < PREM[c + 1]; a++)
      for (let b = PREM[c + 1]; b < PREM[c + 2]; b++) {
        const s = Math.min(sol[a], sol[b]),
          h = Math.max(plaf[a], plaf[b]);
        if (s - h < 2) continue;
        const e = A.length;
        A.push(a);
        B.push(b);
        SEUIL.push(s);
        OUV.push(s - h);
        /* au pied d'un mur percé, la voisine est celle du passage, pas le haut du mur : c'est par le plus bas que l'eau communique et que l'élan se transmet */ if (
          DR[a] < 0 ||
          s > SEUIL[DR[a]]
        )
          DR[a] = e;
        if (GA[b] < 0 || s > SEUIL[GA[b]]) GA[b] = e;
      }
  const NE = A.length,
    U = new Float64Array(NE),
    Q = new Float64Array(NE),
    HF = new Float64Array(NE),
    CHUTE = new Float64Array(NE),
    LEVE = new Float64Array(NE).fill(1e9),
    FERMES = new Set(); /* LEVE : de combien un vantail est levé */
  /* la surface d'une case : on la remplit depuis son sol. Là où un objet trempe, il reste moins de place (PLACE : la part de la profondeur
     du tableau qu'il occupe ; le reste de l'eau passe derrière lui), donc le niveau monte plus vite. Au-delà du plafond, c'est de la pression. */
  const PLACE = 0.6,
    TR = Array.from({ length: N }, () => []),
    RAT = new Float64Array(N).fill(1);
  function surface(k) {
    const T = TR[k],
      s = sol[k];
    let y = s,
      v = V[k];
    if (v <= 0) {
      RAT[k] = 1;
      return s;
    }
    if (!T.length) y = s - v / DX;
    else {
      const L = [plaf[k]];
      for (const t of T) {
        if (t[0] < s) L.push(t[0]);
        if (t[1] < s) L.push(t[1]);
      }
      L.sort((a, b) => b - a);
      for (const b of L) {
        let w = DX;
        const m1 = (y + b) / 2;
        for (const t of T) if (m1 > t[0] && m1 < t[1]) w -= t[2] * PLACE;
        w = Math.max(w, DX * 0.25);
        const c = (y - b) * w;
        if (v <= c) {
          y -= v / w;
          v = 0;
          break;
        }
        v -= c;
        y = b;
      }
      if (v > 0) y -= v / DX;
    }
    RAT[k] = Math.min(1, V[k] / (DX * (s - Math.max(y, plaf[k]))));
    if (y < plaf[k]) y = plaf[k] - (plaf[k] - y) / FENTE;
    return y;
  }
  for (const [x0, y0, x1, y1, net] of sc.eaux || [])
    for (let k = 0; k < N; k++) {
      const x = xc(col[k]),
        e = net ? 0 : 16;
      if (x <= x0 - e || x >= x1 + e || sol[k] <= y0) continue;
      if (plaf[k] < y0 && dist(x, Math.min(y0 + 1, sol[k] - 0.3)) > 0) V[k] = (sol[k] - y0) * DX;
      /* un boyau sous le niveau de l'eau est plein jusqu'à sa voûte */
      if (net && plaf[k] >= y0 && sol[k] < y1 + 3) V[k] = (sol[k] - plaf[k]) * DX;
    }
  let mouille = V.some(v => v > 0),
    HAUT = HT - 80;
  for (let k = 0; k < N; k++) Y[k] = YA[k] = YL[k] = surface(k);
  /* la case où se trouve un point, ou celle sur laquelle il tomberait */
  const caseEn = (x, y) => {
    const c = colonne(x);
    for (let k = PREM[c]; k < PREM[c + 1]; k++) if (y < sol[k] + 1.5) return y > plaf[k] - 3 ? k : -1;
    return -1;
  };
  const profond = k => sol[k] - Y[k];
  /* ce qui est posé à plat sur le sol, ou en travers d'une ouverture, retient l'eau comme un petit mur : elle ne passe que par-dessus.
     DESSUS : jusqu'où monte ce qui barre ce passage. */
  const DESSUS = new Float64Array(NE).fill(1e9),
    BARRES = new Set(), // les passages barrés, par paire de cases
    barres = [], // et par numéro, pour les rouvrir
    PAR = Array.from({ length: NC }, () => []); // les passages au bord droit de chaque colonne
  for (let e = 0; e < NE; e++) PAR[col[A[e]]].push(e);
  const seuil = e => Math.min(SEUIL[e], DESSUS[e]);
  /* l'eau prise sous ce qui glisse est chassée de part et d'autre */
  const SUINTE = 40;
  function chasser(b, l, haut, bas, dt) {
    const [c0, c1] = [colonne(b.x - l) + 1, colonne(b.x + l) - 1];
    let v = 0;
    for (let c = c0; c <= c1; c++)
      for (let k = PREM[c]; k < PREM[c + 1]; k++)
        if (V[k] > 0 && Math.abs(sol[k] - bas) < 2.6 && Y[k] > haut) {
          v += V[k];
          V[k] = 0;
        }
    const [g, d] = [caseEn(xc(c0 - 1), bas - 1), caseEn(xc(c1 + 1), bas - 1)],
      bords = [g, d].filter(k => k >= 0);
    if (v) for (const k of bords) V[k] += v / bords.length;
    /* et d'un bord à l'autre, elle suinte dessous : d'autant plus vite que l'un est plus haut (Torricelli), jamais plus que ce qui les met à niveau */
    if (b.fixe || bords.length < 2) return;
    const monte = k => Math.max(0, bas - surface(k)),
      e = monte(g) - monte(d),
      q = Math.min((Math.abs(e) * DX) / 2, SUINTE * Math.sqrt(Math.abs(e)) * dt);
    V[g] -= Math.sign(e) * q;
    V[d] += Math.sign(e) * q;
  }
  function barrages(dt) {
    for (const e of barres) DESSUS[e] = 1e9;
    barres.length = 0;
    BARRES.clear();
    for (const b of m.corps) {
      if (b.fantome || b.lampe || b.rond || b.creux || b.bete || Math.abs(b.w > b.h ? b.s : b.c) > 0.06) continue;
      if (!b.fixe && Math.abs(m.vitesse(b)[1]) > 14) continue;
      const [l, h] = b.w > b.h || Math.abs(b.s) < 0.5 ? [b.w / 2, b.h / 2] : [b.h / 2, b.w / 2],
        [haut, bas] = [b.y - h, b.y + h];
      /* rien n'est étanche sous une chose posée : l'eau s'y glisse et pousse, d'un bord à l'autre, comme la moyenne de ses deux bords. Assez pour la porter, et elle ne retient plus rien. */
      if (!b.fixe) {
        const cotes = [b.x - l - DX, b.x + l + DX].map(x => caseEn(x, bas - 1)).filter(k => k >= 0);
        if (cotes.reduce((v, k) => v + Math.max(0, bas - Y[k]), 0) > cotes.length * b.d * h * 2 * 1.1) continue;
      }
      for (let c = colonne(b.x - l), z = colonne(b.x + l); c <= z; c++) {
        const x = X0 + (c + 1) * DX;
        if (x < b.x - l || x > b.x + l) continue;
        for (const e of PAR[c]) {
          if (Math.abs(SEUIL[e] - bas) > 2.6 || SEUIL[e] - haut < 1) continue;
          DESSUS[e] = haut;
          barres.push(e);
          if (Math.min(Y[A[e]], Y[B[e]]) > haut) BARRES.add(cle2(A[e], B[e]));
        }
      }
      chasser(b, l, haut, bas, dt);
    }
  }
  /* deux cases voisines de part et d'autre d'un vantail fermé, ou d'une chose posée là */
  const cle2 = (a, b) => Math.min(a, b) * 65536 + Math.max(a, b),
    separe = (a, b) => (FERMES.size > 0 && FERMES.has(cle2(a, b))) || (BARRES.size > 0 && BARRES.has(cle2(a, b)));
  /* le niveau au point x, lissé entre les centres de deux colonnes voisines */
  const niv = (x, y) => {
    const k = caseEn(x, y);
    if (k < 0 || profond(k) < 0.8) return null;
    const u = (x - xc(col[k])) / DX,
      e = u > 0 ? DR[k] : GA[k];
    if (e < 0) return Y[k];
    const j = u > 0 ? B[e] : A[e];
    return profond(j) < 0.8 ? Y[k] : lp(Y[k], Y[j], Math.abs(u));
  };
  /* ── la lumière ── */
  const RAIS = 72;
  let pair = 0;
  function regarder(l) {
    const neuf = !l.vue;
    l.vue ??= new Float32Array(RAIS);
    /* ce qui flotte ne fait pas d'ombre à l'eau : elle passe autour */ const pres = m.corps.filter(
      b =>
        !b.lampe &&
        !b.fantome &&
        !b.clair &&
        b !== l.sur &&
        !b.oriane &&
        !(b.sub && b.d < 1) &&
        Math.hypot(b.x - l.x, b.y - l.y) < l.P + b.R,
    );
    for (let i = neuf ? 0 : pair; i < RAIS; i += neuf ? 1 : 2) {
      const a = (i / RAIS) * 6.2832,
        c = Math.cos(a),
        s = Math.sin(a);
      let d = 4;
      for (; d < l.P; d += 3.5) {
        const x = l.x + c * d,
          y = l.y + s * d;
        if (dist(x, y) < -1) break;
        let k = 0;
        for (const b of pres)
          if (m.contient(b, x, y, -1)) {
            k = 1;
            break;
          }
        if (k) break;
      }
      l.vue[i] = d;
    }
  }
  m.voit = (l, x, y) => {
    const dx = x - l.x,
      dy = y - l.y,
      i = Math.round((Math.atan2(dy, dx) / 6.2832 + 1) * RAIS) % RAIS;
    return Math.hypot(dx, dy) < l.vue[i] + 7;
  };
  /* l'eau est lente à s'éprendre : `p` croît tant qu'une lumière reste en place, moins haut si on la porte, et retombe en douceur quand elle s'en va. Longtemps immobile, elle porte plus loin. */
  const PORTE = 0.65,
    EPRIS = 0.8,
    OUBLI = 0.5,
    lueurs = (m.lueurs = []);
  function eprendre(dt) {
    pair ^= 1;
    for (const q of lueurs) q.s = null;
    for (const l of m.lumieres) {
      let q = null,
        D = l.lampe || l.torche ? 14 : 44;
      for (const o of lueurs) {
        const d = Math.hypot(o.x - l.x, o.y - l.y);
        if (!o.s && o.src === l.src && o.lampe === l.lampe && !!o.tache === !(l.lampe || l.torche) && d < D) {
          D = d;
          q = o;
        }
      }
      if (!q) {
        D = 0;
        lueurs.push(
          (q = {
            lampe: l.lampe,
            torche: l.torche,
            lune: l.lune,
            src: l.src,
            x: l.x,
            y: l.y,
            tache: !l.lampe && !l.torche,
            v: 0,
            p: l.torche ? 1 : 0,
          }),
        );
      }
      q.v += (D / dt - q.v) * 0.12;
      q.s = l;
      {
        const z = q.tache && D > 0 ? 0.12 : 1;
        q.x = lp(q.x ?? l.x, l.x, z);
        q.y = lp(q.y ?? l.y, l.y, z);
      }
      q.F = l.F;
      /* l'attraction porte plus loin que la clarté */ q.R = l.R * 1.3;
      q.sur = l.sur;
      const but = q.tache || q.torche ? 1 : (l.tenue ? PORTE : 1) / (1 + (q.v / 45) ** 2);
      q.p += (but - q.p) * (1 - Math.exp(-dt / (but > q.p ? (l.lampe ? EPRIS : 0.45) : OUBLI)));
    }
    for (let i = lueurs.length - 1; i >= 0; i--) {
      const q = lueurs[i];
      if (!q.s) {
        q.p *= Math.exp(-dt / OUBLI);
        if (q.p < 0.03) {
          lueurs.splice(i, 1);
          continue;
        }
      }
      q.loin = q.torche || q.tache ? 0 : cl((q.p - PORTE) / (1 - PORTE), 0, 1) ** 2;
      q.P = q.R * (1 + 1.1 * q.loin);
      if (q.s) {
        regarder(q);
        q.s.vue = q.vue;
      }
    }
  }
  /* de combien, en pixels, chaque lumière soulève l'eau à cet endroit. La pente reste sous 1 : elle allège l'eau, elle ne l'arrache pas. */
  const bosse = u => (u >= 1 ? 0 : (1 - u * u) ** 2);
  /* une limite sans angle : en dessous on ne la sent pas, au-dessus on ne la passe que de quelques pixels */
  const TOUT = 112,
    doux = (h, z) => (h < z ? h : z + 5 * (1 - Math.exp((z - h) / 5)));
  const COUV = new Uint8Array(N),
    CH = [],
    SOM = new Float64Array(N),
    PLA = new Float64Array(N),
    UN = new Float32Array(N);
  const VO = Array.from({ length: N }, () => []);
  for (let e = 0; e < NE; e++) {
    VO[A[e]].push(B[e]);
    VO[B[e]].push(A[e]);
  }
  const voisines = k => VO[k];
  /* les cases prises par la glace, et le dessus de cette glace. À son bord, une lumière ne dresse pas l'eau plus haut qu'elle : elle passerait par-dessus. */
  const GLACES = new Map();
  const bornerAuxGlaces = CIB => {
    for (const [g, haut] of GLACES)
      for (const k of VO[g]) if (!GLACES.has(k)) CIB[k] = Math.min(CIB[k], Math.max(0, BASE[k] - haut));
  };
  const BASE = new Float64Array(N).fill(NaN),
    PRES = new Uint8Array(N),
    CIB = new Float64Array(N),
    TMP = new Float64Array(N);
  function maree() {
    VOIR.fill(0);
    /* BASE : le niveau qu'aurait l'eau sans lumière. C'est sur lui qu'on se règle, pas sur la vague qui passe : sinon l'eau et l'aimant se renvoient la balle sans fin. */ for (
      let k = 0;
      k < N;
      k++
    ) {
      const v = YL[k] + PHI[k];
      BASE[k] = BASE[k] > -1e9 && V[k] > 0 ? BASE[k] + (v - BASE[k]) * 0.03 : v;
    } /* la lumière agit là où il y a de l'eau, et sur la rive toute proche : sinon l'eau resterait dressée au bord sans oser déborder */
    for (let k = 0; k < N; k++) PRES[k] = V[k] > DX ? 1 : 0;
    /* un film ne compte pas : il suit l'eau d'à côté */ for (let t = 0; t < 6; t++) {
      TMP.set(PRES);
      for (let k = 0; k < N; k++)
        if (!TMP[k])
          for (const j of VO[k])
            if (TMP[j] && !separe(k, j)) {
              PRES[k] = 1;
              /* à sec, ou presque, elle prend pour repère le niveau de l'eau voisine */ BASE[k] = BASE[j];
            }
    }
    /* une lumière ne soulève pas l'eau plus haut que son propre verre : elle s'y aplatit, à peine bombée. Les parts de toutes les lumières s'ajoutent, chacune sur ce que les autres laissent (deux moitiés font trois quarts) :
       deux lanternes tirent plus fort qu'une, sans jamais dresser un mur. Et la somme non plus ne noie personne : au-dessus de chaque lumière un plafond, bas sous le verre, qui se relève en s'écartant. */
    SOM.fill(1);
    PLA.fill(1e9);
    RAI.fill(0);
    for (const l of lueurs) {
      if (l.tache) continue;
      const c0 = colonne(l.x - l.P),
        c1 = colonne(l.x + l.P),
        R = l.P,
        /* une grande lampe tire plus fort qu'une petite */
        H = l.torche ? 0.4 * l.R : lp(32, 88, l.loin);
      for (let k = PREM[c0]; k < PREM[c1 + 1]; k++) {
        if (!PRES[k]) continue;
        const x = xc(col[k]),
          dx = x - l.x,
          y = Math.min(sol[k], BASE[k] - PHI[k]);
        const d = Math.hypot(dx, y - l.y);
        if (d >= R || l.y > y + 10) continue;
        let v = 0;
        /* la lumière voit la colonne d'eau si elle voit la place où l'eau peut monter, du niveau de repos jusque sous le verre. Rien là-dedans ne dépend du niveau du moment : si l'eau, en montant, changeait ce qui l'éclaire, elle tremblerait. La roche au bord ne compte pas pour de l'ombre. Sous une voûte, elle ne monte pas plus haut que la voûte : ce qui est au-dessus est une autre salle. */ const HM =
            plaf[k] + 2,
          Y0 = Math.max(HM, Math.min(BASE[k], sol[k]) - 2),
          Y1 = Math.min(Y0, Math.max(HM, l.y + 10));
        let n = 0;
        for (const q of [-6, 0, 6])
          for (const u of Y0 - Y1 < 4 ? [0] : [0, 0.5, 1]) {
            const Y2 = lp(Y0, Y1, u);
            if (u || q) {
              if (dist(x + q, Y2) <= 0) continue;
            }
            n++;
            if (m.voit(l, x + q, Y2)) v++;
          }
        if (!v) continue;
        v /= n;
        const z = Math.max(2, BASE[k] - l.y - 10);
        SOM[k] *= 1 - Math.min(1, doux(H * l.p * bosse(d / R) * v * cl((y + 10 - l.y) / 6, 0, 1), z) / TOUT);
        PLA[k] = Math.min(PLA[k], z + Math.max(0, Math.abs(dx) - 14) * 0.5);
      }
    }
    /* un rai aimante l'eau qu'il traverse, d'autant plus qu'il y entre ; celle qu'il ne fait que frôler, à peine. Plus il s'affaiblit, moins il tire. Dans une même nappe on garde le brin le plus fort ; deux nappes venues de deux miroirs s'ajoutent. */
    const RX = 96,
      HAUT_RAI = 56,
      HR = 92;
    let src = -1;
    const poser = () => {
      for (let k = 0; k < N; k++)
        if (UN[k]) {
          RAI[k] += UN[k];
          UN[k] = 0;
        }
    };
    for (const [x, y, f, s] of m.aimants) {
      if (s !== src) {
        poser();
        src = s;
      }
      const c0 = colonne(x - RX),
        c1 = colonne(x + RX);
      for (let k = PREM[c0]; k < PREM[c1 + 1]; k++) {
        if (!PRES[k] || y < plaf[k] - 2 || y > sol[k] + 3) continue;
        const e = y - YL[k];
        if (e < -HAUT_RAI) continue;
        const u = (xc(col[k]) - x) / RX,
          h =
            HR *
            Math.min(1, f) *
            (e < 0 ? 0.45 * bosse(Math.hypot(u, e / HAUT_RAI)) : bosse(Math.abs(u)) * (0.45 + 0.55 * Math.min(1, e / 32)));
        if (h > UN[k]) UN[k] = h;
      }
    }
    poser();
    for (let k = 0; k < N; k++) {
      VOIR[k] = doux((1 - SOM[k]) * TOUT, PLA[k]);
      /* couvert : l'eau touche vraiment le plafond en ce moment. Un tunnel qui se vide retrouve une surface, et l'eau s'y remet à couler. */ if (
        YL[k] <
        plaf[k] + 1.5
      )
        COUV[k] = 1;
      else if (YL[k] > plaf[k] + 4) COUV[k] = 0;
      if (m.clair && PRES[k]) CLA[k] += (m.clair.appel(xc(col[k]), Math.min(sol[k], BASE[k])) - CLA[k]) * 0.05;
      CIB[k] = PRES[k] ? VOIR[k] + RAI[k] + CLA[k] : 0;
    }
    bornerAuxGlaces(CIB);
    /* sous un plafond, l'eau n'a pas de surface à soulever, mais elle transmet : d'un bout à l'autre du passage plein, l'attraction varie peu à peu. Un puits étroit monte ainsi par le fond, et un tunnel qui se vide ne garde pas un mur d'eau. */
    const plein = k => COUV[k] && PRES[k];
    for (let k = 0; k < N; k++) {
      if (!plein(k)) continue;
      const g = GA[k],
        G0 = g >= 0 && B[g] === k ? A[g] : -1;
      if (G0 >= 0 && plein(G0) && DR[G0] >= 0 && B[DR[G0]] === k) continue;
      /* début d'un passage */ CH.length = 0;
      let q = k,
        e = -1;
      for (let n = 0; n < 400; n++) {
        CH.push(q);
        const d = DR[q];
        if (d < 0) break;
        q = B[d];
        if (!plein(q)) {
          e = q;
          break;
        }
      }
      const a = G0 >= 0 && PRES[G0] ? CIB[G0] : e >= 0 ? CIB[e] : 0,
        z = e >= 0 && PRES[e] ? CIB[e] : a;
      for (let n = 0; n < CH.length; n++) CIB[CH[n]] = lp(a, z, (n + 1) / (CH.length + 1));
    }
    /* un aimant n'a pas de bord : jamais plus raide que la peau de l'eau ne peut l'être, puis étalé d'une colonne à l'autre, sans angle. */
    const jointe = (k, j, e) => PRES[j] && YL[k] < SEUIL[e] + 11 && YL[j] < SEUIL[e] + 11 && !separe(k, j), // mais ni par-dessus une chute, ni à travers une porte
      /* un plafond à fleur d'eau, comme le dessous d'une corniche, ne coupe pas la nappe en deux. Au pied d'un puits, si : la surface est bien plus haut. */
      libre = (k, j) => !COUV[k] || YL[j] > plaf[k] - 12,
      lie = (k, j, e) => jointe(k, j, e) && libre(k, j) && libre(j, k),
      raide = (k, j) => (COUV[k] || COUV[j] ? 1.3 : 0.9) * DX;
    /* d'une colonne à l'autre, dans un sens puis dans l'autre */
    const longer = f => {
      for (let k = 0; k < N; k++) if (GA[k] >= 0 && jointe(k, A[GA[k]], GA[k])) f(k, A[GA[k]]);
      for (let k = N - 1; k >= 0; k--) if (DR[k] >= 0 && jointe(k, B[DR[k]], DR[k])) f(k, B[DR[k]]);
    };
    /* l'eau soulevée entraîne un peu sa voisine, même à l'ombre : au bord d'une ombre, le sommet reste sous la lumière */
    longer((k, j) => {
      const m0 = CIB[j] - 1.5 * raide(k, j);
      if (CIB[k] < m0) CIB[k] = m0;
    });
    longer((k, j) => {
      const m0 = CIB[j] + raide(k, j);
      if (CIB[k] > m0) CIB[k] = m0;
    });
    for (let t = 0; t < 9; t++) {
      TMP.set(CIB);
      for (let k = 0; k < N; k++) {
        if (!PRES[k]) continue;
        let v = TMP[k] * 2,
          w = 2;
        const g = GA[k],
          d = DR[k];
        if (g >= 0 && lie(k, A[g], g)) {
          v += TMP[A[g]];
          w++;
        }
        if (d >= 0 && lie(k, B[d], d)) {
          v += TMP[B[d]];
          w++;
        }
        CIB[k] = v / w;
      }
    }
    bornerAuxGlaces(CIB);
    /* l'eau se laisse gagner sans hâte, et se laisse aller de même */
    for (let k = 0; k < N; k++) {
      const d = CIB[k] - PHI[k];
      PHI[k] += d * (RAI[k] > VOIR[k] ? 0.03 : 0.06);
    }
  }
  /* ── un pas ── */
  /* BOUCHE : l'entrée et la sortie d'un tunnel, là où l'eau change de largeur d'un coup. Elle y laisse son élan en remous : c'est ce qui limite le débit. */
  const BOUCHE = new Float32Array(NE);
  for (let e = 0; e < NE; e++)
    if (plaf[A[e]] > -1e3 !== plaf[B[e]] > -1e3 || Math.abs(plaf[A[e]] - plaf[B[e]]) > 12) BOUCHE[e] = 0.75 / (2 * DX);
  const plein2 = e => cl((HF[e] / OUV[e] - 0.8) * 5, 0, 1),
    elan = (i, e) => {
      const w = Math.abs(plein2(i) - plein2(e));
      return w && HF[i] > 0.5 && HF[e] > 0.5 ? U[i] * lp(1, HF[i] / HF[e], w) : U[i];
    },
    LEVE_FERME = e => LEVE[e] <= 0.02;
  const RAIDE = 0.5,
    ECROULE = 0.22,
    RISEE = new Float32Array(N),
    APPUI = new Float32Array(N);
  /* ce que les ventilateurs font à la surface */
  function risees() {
    for (let k = 0; k < N; k++) {
      let x = 0,
        y = 0;
      if (V[k] > DX) [x, y] = m.ventEn(xc(col[k]), Y[k] - 2);
      RISEE[k] = (x - m.vent) * 2.6;
      APPUI[k] += (Math.min(16, y * Math.abs(y) * 0.022) - APPUI[k]) * 0.15;
    }
  }
  let tour = 0;
  function couler(dt) {
    for (let k = 0; k < N; k++) Y[k] = surface(k);
    /* le vent pousse toute la surface, et par rafales : c'est ce qui lève les vagues */ const vent = m.vent * 0.45,
      raf = m.vent * 2.6,
      sens = Math.sign(m.vent) || 1,
      jets = m.souffles?.length;
    for (let e = 0; e < NE; e++) {
      const a = A[e],
        b = B[e];
      if (V[a] <= 0 && V[b] <= 0) {
        U[e] = Q[e] = HF[e] = 0;
        continue;
      }
      /* z : l'altitude, vers le haut. Au bord d'une marche, l'eau ne sent que la marche, pas le vide en dessous. */
      const s = -seuil(e),
        za = -Y[a],
        zb = -Y[b],
        mi = s - DX,
        /* au bord d'une chute, c'est la lumière de là-haut qui compte, pas celle du fond */ fa = PHI[za < s - 11 ? b : a],
        fb = PHI[zb < s - 11 ? a : b],
        /* un jet d'air qui tombe sur l'eau y creuse ; de côté, il la pousse */ ea =
          Math.max(za, mi) - fa + (jets ? APPUI[a] : 0),
        eb = Math.max(zb, mi) - fb + (jets ? APPUI[b] : 0);
      /* l'élan passe d'une colonne à l'autre, mais pas par-dessus une chute : ce qui file là-haut ne pousse pas l'eau d'en bas. Et à la bouche d'un tunnel plein, c'est le débit qui se transmet, pas la vitesse :
         l'eau y file parce que c'est étroit, le bassin, lui, ne sent qu'une poussée large et douce. */
      const p = GA[a],
        q = DR[b];
      let u = U[e];
      /* une eau qui avance sur du sec garde la vitesse qu'elle avait */ if (!HF[e] && !LEVE_FERME(e)) {
        if (p >= 0 && U[p] > 0 && HF[p] > 0.02 && V[b] <= DX * 0.5) u = U[p];
        else if (q >= 0 && U[q] < 0 && HF[q] > 0.02 && V[a] <= DX * 0.5) u = U[q];
      }
      const g = p < 0 || (HF[p] <= 0 && V[A[p]] <= 0) ? u : SEUIL[p] < Y[a] - 3 ? 0 : elan(p, e),
        d = q < 0 || (HF[q] <= 0 && V[B[q]] <= 0) ? u : SEUIL[q] < Y[b] - 3 ? 0 : elan(q, e),
        u0 = u;
      u +=
        dt *
        ((G * (ea - eb)) / DX +
          vent +
          (jets ? RISEE[a] : 0) +
          (raf
            ? raf *
              Math.sin(xc(col[a]) * 0.055 - m.t * 2.3 * sens) *
              (0.6 + 0.4 * Math.sin(xc(col[a]) * 0.021 - m.t * 0.9 * sens + 1))
            : 0));
      u -= ((dt * (u0 > 0 ? u0 * (u0 - g) : u0 * (d - u0))) / DX) * 0.7;
      u += (dt * 70 * (g + d - 2 * u0)) / (DX * DX);
      const h = Math.min(OUV[e], LEVE[e], Math.max(0, (u > 0 ? za : zb) - s));
      if (h <= 0.02) {
        U[e] = Q[e] = HF[e] = 0;
        continue;
      }
      /* l'eau que la lumière tient est plus épaisse : elle glisse vers elle, elle ne ballotte pas */ /* dans un tunnel plein, elle frotte aussi au plafond */ u /=
        1 +
        dt *
          (0.55 +
            5 / (h + 0.3) +
            (h >= OUV[e] ? 0.6 + Math.abs(u) * (0.005 + BOUCHE[e]) : 0) +
            (PHI[a] + PHI[b]) * 0.045 +
            Math.max(FILTRE[a], FILTRE[b]));
      U[e] = cl(u, -280, 280);
      HF[e] = h;
      Q[e] = U[e] * h * RAT[u > 0 ? a : b] * dt;
    }
    /* une vague trop raide ne tient pas debout : passé une certaine pente, le haut s'écroule sur le bas. C'est ce qui arrondit le retour d'une vague contre un mur. */
    for (let e = 0; e < NE; e++) {
      const a = A[e],
        b = B[e],
        s = seuil(e);
      if (
        V[a] <= DX ||
        V[b] <= DX ||
        Y[a] < plaf[a] ||
        Y[b] < plaf[b] ||
        Y[a] > s ||
        Y[b] > s ||
        s - Math.min(Y[a], Y[b]) > LEVE[e]
      )
        continue;
      const d = Y[b] + PHI[b] - Y[a] - PHI[a],
        x = Math.abs(d) - RAIDE * DX;
      if (x > 0) Q[e] += Math.sign(d) * x * DX * ECROULE;
    }
    /* on ne prend pas à une colonne plus que ce qu'elle a */
    SORT.fill(0);
    for (let e = 0; e < NE; e++)
      if (Q[e] > 0) SORT[A[e]] += Q[e];
      else SORT[B[e]] -= Q[e];
    for (let e = 0; e < NE; e++) {
      let q = Q[e];
      if (!q) continue;
      const k = q > 0 ? A[e] : B[e],
        r = q > 0 ? B[e] : A[e];
      if (SORT[k] > V[k]) {
        q *= V[k] / SORT[k];
        U[e] *= 0.7;
      }
      V[k] -= Math.abs(q);
      const bord = seuil(e);
      if (Y[r] > bord + 11) {
        /* une vraie chute : l'eau quitte le bord et tombe */ CHUTE[e] += Math.abs(q);
        if (tour === 3 && (CHUTE[e] > 7 || (CHUTE[e] > 1 && HF[e] < 0.5))) {
          const s = q > 0 ? 1 : -1;
          goutte(
            X0 + (col[A[e]] + 1) * DX + s * 2,
            /* le dessus du paquet prolonge la surface qui déborde */ bord -
              Math.min(HF[e] * 0.5, Math.max(-1, HF[e] - 1 - Math.sqrt(CHUTE[e] / 3.1416) * 1.38)),
            U[e] * 0.8 + s * 8,
            4,
            CHUTE[e],
          );
          CHUTE[e] = 0;
        }
      } else V[r] += Math.abs(q);
    }
  }
  /* le niveau où l'eau se poserait s'il n'y avait pas de lumière, bassin par bassin */
  let tn = 0;
  const VU = new Uint8Array(N);
  function niveler() {
    if (tn++ % 8) return;
    VU.fill(0);
    NIV.fill(NaN);
    for (let k = 0; k < N; k++) {
      if (VU[k] || profond(k) < 2.5) continue;
      const L = [k];
      VU[k] = 1;
      let v = 0;
      for (let i = 0; i < L.length; i++) {
        const q = L[i];
        v += (sol[q] - Y[q]) * DX;
        for (const j of voisines(q))
          if (!VU[j] && !separe(q, j) && profond(j) >= 2.5) {
            VU[j] = 1;
            L.push(j);
          }
      }
      let a = HT - 10,
        b = LH + 24;
      for (let t = 0; t < 15; t++) {
        const y = (a + b) / 2;
        let w = 0;
        for (const q of L) w += cl(sol[q] - y, 0, sol[q] - plaf[q]) * DX;
        if (w > v) a = y;
        else b = y;
      }
      for (const q of L) NIV[q] = a;
    }
  }
  m.lit = (x, y) => {
    const c = colonne(x);
    if (y != null) {
      const k = caseEn(x, y);
      return k < 0 || isNaN(NIV[k]) ? null : NIV[k];
    }
    for (let k = PREM[c + 1] - 1; k >= PREM[c]; k--) if (!isNaN(NIV[k])) return NIV[k];
    return null;
  };
  /* ── les gouttes ── */
  const gouttes = [];
  function goutte(x, y, vx, vy, a) {
    if (a <= 0.01) return;
    if (gouttes.length > 800) {
      rendre(gouttes.shift());
    }
    gouttes.push({ x, y, vx, vy, a, n: ++nee });
  }
  let nee = 0,
    pas = 0; // pour savoir ce qu'une goutte touche en ce moment
  const rendre = q => {
    let k = caseEn(q.x, q.y);
    if (k < 0) {
      const c = colonne(q.x);
      k = PREM[c] < PREM[c + 1] ? PREM[c + 1] - 1 : -1;
    }
    if (k >= 0) {
      V[k] += q.a;
      mouille = true;
    }
  };
  /* ce qui tombe fort rejaillit : deux gouttelettes prises sur la goutte, une de chaque côté */
  function jaillir(q) {
    if (q.vy < 95) return;
    /* un filet n'a pas de quoi rejaillir : il s'écrase, comme la pluie */
    if (q.a < 4) {
      if (Math.random() < 0.6) (m.gouttesPluie ??= []).push({ x: q.x, y: q.y + 2, vx: 0, vy: 0, l: 0, t: 0.001 });
      return;
    }
    if (Math.random() > (q.a > 10 ? 0.75 : 0.3)) return;
    const u = Math.min(1, q.vy / 230),
      p = Math.min(3.2, q.a * 0.13);
    for (const s of [-1, 1]) {
      q.a -= p;
      goutte(q.x + s * 2, q.y - 2.5, q.vx * 0.3 + s * (22 + Math.random() * 62) * u, -(38 + Math.random() * 74) * u, p);
    }
  }
  /* une goutte sur un objet : dessus, elle court vers le bord le plus proche et en tombe ; sur le côté, elle coule le long */
  function ruisseler(q, b, dt) {
    const dx = q.x - b.x,
      dy = q.y - b.y;
    if (b.rond) {
      const d = Math.hypot(dx, dy) || 0.1;
      if (d >= b.r) return;
      q.x = b.x + (dx / d) * (b.r + 0.3);
      q.y = b.y + (dy / d) * (b.r + 0.3);
      q.sur = { b, nx: dx / d, ny: dy / d, pas };
      q.vx += ((dx < 0 ? -1 : 1) * 30 - q.vx) * 0.2;
      q.vy = Math.max(0, q.vy * 0.2);
      return;
    }
    const u = dx * b.c + dy * b.s,
      v = -dx * b.s + dy * b.c,
      ex = b.w / 2 - Math.abs(u),
      ey = b.h / 2 - Math.abs(v);
    if (ex <= 0 || ey <= 0) return;
    /* par où elle est entrée : la face qui regarde le ciel, si elle en est près */
    const faces = [
      [u < 0 ? -b.c : b.c, u < 0 ? -b.s : b.s, ex],
      [v < 0 ? b.s : -b.s, v < 0 ? -b.c : b.c, ey],
    ];
    /* une face serrée contre la roche ne laisse rien passer */
    const cout = ([nx, ny, e]) => e + ny * 3 + (dist(q.x + nx * (e + 1.4), q.y + ny * (e + 1.4)) < 1 ? 99 : 0);
    const [nx, ny, e] = faces.sort((p, r) => cout(p) - cout(r))[0];
    q.x += nx * (e + 0.3);
    q.y += ny * (e + 0.3);
    q.sur = { b, nx, ny, pas };
    if (ny < -0.6) {
      /* lancée, elle continue dans son sens ; arrêtée, elle va au bord le plus proche. Contre une paroi, ce bord-là est fermé : elle s'en va par l'autre. */
      const ferme = s => dist(b.x + s * (b.w / 2 + 2), q.y) < 1;
      let vers = Math.sign(Math.abs(q.vx) > 3 ? q.vx : dx) || 1;
      if (ferme(vers)) vers = -vers;
      if (ferme(vers)) {
        /* coincé d'un mur à l'autre, l'objet n'est pas un bouchon : elle s'infiltre, et goutte dessous */
        q.vx *= 0.9;
        q.vy = 0;
        q.prise = (q.prise || 0) + dt;
        if (q.prise > 0.5) {
          q.prise = 0;
          q.y = b.y + Math.abs((b.w / 2) * b.s) + Math.abs((b.h / 2) * b.c) + 1.5;
        }
        return;
      }
      q.vx += (vers * 46 + b.s * 60 - q.vx) * Math.min(1, dt * 5);
      q.vy = 0;
    } else {
      q.vx = nx * 4;
      q.vy = Math.max(q.vy * 0.8, 0);
    }
  }
  function voler(dt) {
    pas++;
    const solides = m.corps.filter(b => !b.fantome && !b.lampe && !b.bete && !b.creux && !b.oriane && b.mat !== 'corde');
    for (let i = gouttes.length - 1; i >= 0; i--) {
      const q = gouttes[i];
      /* ce qui tombe à la mer n'est plus que de la mer */
      if (q.a <= 0 || (m.mer && q.y > m.mer.y)) {
        gouttes.splice(i, 1);
        continue;
      }
      q.vy += G * dt;
      if (m.souffles?.length) {
        const [a, b] = m.ventEn(q.x, q.y);
        q.vx += (a * 6 - q.vx) * dt * (0.3 + Math.abs(a - m.vent) * 0.08);
        q.vy += (b * 9 - q.vy) * dt * Math.min(3, Math.abs(b) * 0.14);
      } else q.vx += (m.vent * 6 - q.vx) * dt * 0.3;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      for (const b of solides) if (Math.abs(q.x - b.x) < b.R && Math.abs(q.y - b.y) < b.R) ruisseler(q, b, dt);
      /* contre une pierre encore en place, elle s'arrête et coule le long */
      const bloc = m.murs?.length && m.blocEn(q.x, q.y);
      if (bloc) {
        const s = Math.sign(q.x - bloc.x) || 1;
        if (Math.abs(q.x - bloc.x) / bloc.w > Math.abs(q.y - bloc.y) / bloc.h || q.y > bloc.y) {
          q.x = bloc.x + s * (bloc.w / 2 + 1.2);
          q.vx = s * Math.abs(q.vx) * 0.1;
        }
      }
      let d = dist(q.x, q.y);
      if (d < 1.2) {
        /* contre la roche, elle glisse */ const [a, b] = m.pente(q.x, q.y);
        q.x += a * (1.3 - d);
        q.y += b * (1.3 - d);
        if (b < -0.6) {
          gouttes.splice(i, 1);
          q.y -= 2;
          jaillir(q);
          rendre(q);
          continue;
        }
        const v = q.vx * a + q.vy * b;
        if (v < 0) {
          q.vx -= a * v;
          q.vy -= b * v;
        }
      }
      const n = niv(q.x, q.y);
      if ((n != null && q.y > n) || q.y > LH + 20) {
        gouttes.splice(i, 1);
        if (n != null) jaillir(q);
        rendre(q);
        if (n != null && q.vy > 40) m.onde(q.x, -Math.min(26, q.a * q.vy * 0.012));
      }
    }
  }
  /* ── la pluie ── m.pluie : de 0 à 1. m.averse : [gauche, droite, haut], là où il pleut, si ce n'est pas partout. sc.attirance : la lumière attire aussi l'eau qui tombe, la pluie se rassemble sous elle, plus ou moins (de 0 à 1) ; un fanal l'appelle de deux fois plus loin que la lanterne. sc.recoltes : [gauche, droite, fois], là où elle vaut davantage (un bassin qui ramasse aussi l'eau des toits). Chaque goutte tombe pour de vrai, penchée par le vent, et laisse son eau là où elle s'arrête : dans un bassin, sur une pente, dans un seau. */
  const pluie = o0 => {
      const P = (m.gouttesPluie ??= []);
      const [g, d, haut] = m.averse || [-80, LW + 80, -24],
        attirance = m.sc.attirance || 0;
      o0.pl = (o0.pl || 0) + (((m.pluie || 0) * (d - g - 160)) / 320) * 8;
      while (o0.pl >= 1) {
        o0.pl--;
        const v = 210 + Math.random() * 50,
          vx = m.vent * 9;
        P.push({ x: g + Math.random() * (d - g), y: haut - Math.random() * 20, vx, vy: v, l: 5 + Math.random() * 4, t: 0 });
      }
      for (let i = P.length - 1; i >= 0; i--) {
        const q = P[i];
        if (q.t) {
          q.t += 1 / 60;
          if (q.t > 0.16) P.splice(i, 1);
          continue;
        }
        /* elle se rassemble en colonne sous la lumière : tirée vers elle, et d'autant plus freinée qu'elle va vite */
        if (attirance)
          for (const l of m.lumieres) {
            const R = l.torche ? 250 : 120,
              dx = l.x - q.x,
              e = Math.hypot(dx, l.y - q.y);
            if (e > R) continue;
            const f = attirance * (l.torche ? 1 : 0.45) * Math.min(1, 1.6 * (1 - e / R));
            q.vx += (f * (Math.max(-900, Math.min(900, dx * 40)) - q.vx * 11)) / 60;
          }
        q.x += q.vx / 60;
        q.y += q.vy / 60;
        const dedans = q.x > -18 && q.x < LW + 18;
        if (q.y > LH + 30) {
          P.splice(i, 1);
          continue;
        }
        if (!dedans) continue;
        let pose = 0,
          sur = null;
        const n = niv(q.x, q.y);
        if (n != null && q.y > n) {
          q.y = n;
          pose = 1;
          if (Math.random() < 0.14) m.onde(q.x, -2 - Math.random() * 3);
        } else if (dist(q.x, q.y) < 0.8) pose = 1;
        else
          for (const b of m.corps)
            if (!b.fantome && !b.lampe && Math.abs(q.x - b.x) < b.R && Math.abs(q.y - b.y) < b.R && m.contient(b, q.x, q.y, 0)) {
              pose = 2;
              sur = b;
              if (b.creux && b.c > 0.6 && (b.V || 0) < b.cap - 1) {
                b.V += EAU_PLUIE;
                pose = 3;
              }
              break;
            }
        if (pose) {
          q.t = 0.001;
          const part = EAU_PLUIE * (m.sc.recoltes?.find(([g, d]) => q.x > g && q.x < d)?.[2] ?? 1);
          if (pose === 2) {
            if (Math.random() < 0.34) {
              goutte(q.x, q.y, q.vx * 0.1 + (Math.random() - 0.5) * 20, 0, EAU_PLUIE * 3);
              ruisseler(gouttes.at(-1), sur, 0);
            }
            if (part > EAU_PLUIE) rendre({ x: q.x, y: q.y, a: part - EAU_PLUIE });
          }
          if (pose === 1 && q.y > (m.averse ? haut + 40 : 0) && dist(q.x, q.y) > -6)
            /* ce que le vent pousse dans l'épaisseur des murs, ou qui tombe sur leur sommet, coule ailleurs */ rendre({
              x: q.x,
              y: q.y - 1,
              a: part,
            });
        }
      }
    },
    EAU_PLUIE = 0.32;
  /* une gerbe : de l'eau prise de part et d'autre du choc, lancée vers le haut */
  function gerbe(x, w, v, q) {
    const n = Math.min(9, 2 + ((v / 45) | 0)),
      part = Math.min(q, v * 0.55) / n / 2;
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const X = x + s * (w + 2 + i * 0.8),
          k = caseEn(X, (niv(x, 1e9) ?? 0) + 1);
        const j = k >= 0 ? k : null;
        if (j == null || V[j] < part * 2) continue;
        V[j] -= part;
        const u = (i + 0.5) / n;
        /* chacune part à sa façon : une gerbe s'éparpille, elle ne fait pas un ruban */ const h = 0.55 + Math.random() * 0.75;
        goutte(
          X,
          Y[j] - 1.5,
          s * (10 + v * 0.36 * u * (0.4 + Math.random() * 1.2) + Math.random() * 14),
          -(v * (0.66 - 0.36 * u) * h + Math.random() * 16),
          part,
        );
      }
  }
  /* une impulsion à la surface : elle monte ici (v>0) ou se creuse, et l'onde part des deux côtés */
  m.onde = (x, v, y) => {
    const c = colonne(x);
    for (let k = PREM[c + 1] - 1; k >= PREM[c]; k--) {
      if (profond(k) < 2 || (y != null && (y > sol[k] + 2 || y < plaf[k]))) continue;
      const h = Math.min(profond(k), 40),
        q = cl((v * DX * 2.5) / h, -30, 30);
      let g = GA[k],
        d = DR[k];
      for (let i = 0; i < 3; i++) {
        const z = q * (1 - i * 0.3);
        if (g >= 0) {
          U[g] += z;
          g = GA[A[g]];
        }
        if (d >= 0) {
          U[d] -= z;
          d = DR[B[d]];
        }
      }
      return;
    }
  };
  /* ── les objets : ce qui trempe, colonne par colonne ── */
  /* la tranche verticale d'un objet à l'abscisse x */
  const tranche = (b, x) => {
    if (b.rond) {
      const q = b.r * b.r - (x - b.x) ** 2;
      if (q <= 0) return null;
      const z = Math.sqrt(q);
      return [b.y - z, b.y + z];
    }
    const w = b.w / 2,
      h = b.h / 2,
      dx = x - b.x;
    let a = -1e9,
      z = 1e9;
    /* |dx·c+dy·s|<w , |−dx·s+dy·c|<h */ for (const [p, q, l] of [
      [dx * b.c, b.s, w],
      [-dx * b.s, b.c, h],
    ]) {
      if (Math.abs(q) < 1e-6) {
        if (Math.abs(p) > l) return null;
        continue;
      }
      let u = (-l - p) / q,
        v = (l - p) / q;
      if (u > v) [u, v] = [v, u];
      if (u > a) a = u;
      if (v < z) z = v;
    }
    return z > a ? [b.y + a, b.y + z] : null;
  };
  /* des pierres entassées : l'eau s'infiltre entre elles. Une pierre seule ne la gêne pas ; un tas la retient, et la laisse filtrer. Plus il est serré, plus elle peine. */
  const SERRE = new Float32Array(N),
    FILTRE = new Float32Array(N);
  let tas = 0;
  function filtrer() {
    if (!tas) return;
    tas = 0;
    FILTRE.fill(0);
    SERRE.fill(0);
    for (const b of m.corps)
      if (b.mat === 'pierre' && b.tr)
        for (const [k, , t0, t1, w] of b.tr) SERRE[k] += Math.max(0, Math.min(t1, sol[k]) - Math.max(t0, Y[k])) * w;
    for (const k of pris) {
      const f = cl((SERRE[k] / DX / Math.max(1, profond(k)) - 0.4) / 0.55, 0, 1);
      if (f) FILTRE[k] = (5 * f * f) / (1.08 - f);
    }
  }
  /* une fente : tout au fond, l'eau s'en va dans les fissures de la roche, d'autant plus vite qu'elle est haute (Torricelli). Ce qui tombe dedans, ou en travers, la bouche :
     de chaque pierre, il ne passe que ce qu'elle laisse de libre, et un filet autour. Trop peu, et l'eau remonte.
     sc.fuites : { x0, x1 (ses bords), y0 (sa bouche), y1 (son fond), debit, grille (posée dessus, au ras de la bouche : l'eau s'y perd de vue) } */
  const FUITES = (sc.fuites || []).map(f => ({
      ...f,
      cases: sol.flatMap((s, k) => (xc(col[k]) > f.x0 && xc(col[k]) < f.x1 && Math.abs(s - f.y1) < 6 ? [k] : [])),
    })),
    FILET = 0.04;
  function fuir(f, dt) {
    let r = 1,
      v = 0,
      h = 0;
    for (const b of m.corps) {
      if (b.fantome || b.lampe || b.bete || b.fixe || b.mat === 'corde' || b.y + b.ly < f.y0 - 2 || b.y - b.ly > f.y1) continue;
      const w = Math.min(b.x + b.lx, f.x1) - Math.max(b.x - b.lx, f.x0);
      if (w > 0) r += Math.max(FILET, 1 - w / (f.x1 - f.x0)) ** -2;
    }
    for (const k of f.cases) {
      v += V[k];
      h = Math.max(h, profond(k));
    }
    if (v <= 0) return;
    const part = Math.min(1, (f.debit * Math.sqrt(h / r) * dt) / v);
    for (const k of f.cases) V[k] *= 1 - part;
  }
  /* avant de faire couler l'eau : la place que chaque objet prend, dans chaque colonne */
  const pris = [];
  function placer() {
    for (const k of pris) TR[k].length = 0;
    pris.length = 0;
    const un = b => {
      const xs = b.rond ? b.r : (b.w / 2) * Math.abs(b.c) + (b.h / 2) * Math.abs(b.s),
        ys = b.rond ? b.r : (b.w / 2) * Math.abs(b.s) + (b.h / 2) * Math.abs(b.c);
      b.lx = xs;
      b.ly = ys;
      b.tr = [];
      if (b.y + ys < HAUT - 14) return;
      for (let c = colonne(b.x - xs), z1 = colonne(b.x + xs); c <= z1; c++) {
        const a = Math.max(X0 + c * DX, b.x - xs),
          z = Math.min(X0 + (c + 1) * DX, b.x + xs),
          w = z - a;
        if (w <= 0.01) continue;
        const x = (a + z) / 2,
          t = tranche(b, x);
        if (!t) continue;
        const k = caseEn(xc(c), Math.min(t[1] - 0.5, b.y + ys - 1.6));
        if (k < 0) continue;
        t.push(b.oriane ? w * 0.35 : w);
        TR[k].push(t);
        pris.push(k);
        b.tr.push([k, x, t[0], t[1], w]);
      }
    };
    for (const b of m.corps)
      if (!b.fantome && !b.fixe) {
        un(b);
        if (b.mat === 'pierre') tas++;
      } else b.tr = null;
    for (const p of m.presences || []) {
      const z = (p.bain ??= { c: 1, s: 0, a: 0, oriane: 1 });
      z.x = p.x;
      z.y = p.y;
      z.w = p.w + 2;
      z.h = p.h;
      un(z);
    }
  }
  /* après : ce que l'eau rend à l'objet. Son poids d'eau, là où il trempe ; et de côté, la pente de l'eau qui n'est pas en équilibre.
     La lumière n'attire que l'eau. Ce qui flotte ne sent que la pente : quand l'eau se bombe sous la lumière, une caisse en redescend. */
  function tremper(b) {
    if (!b.tr?.length) return null;
    let A0 = 0,
      cx = 0,
      cy = 0,
      fx = 0,
      vx = 0,
      vy = 0;
    const haut = [],
      sous = [];
    for (const [k, x, t0, t1, w] of b.tr) {
      if (V[k] <= 0.05) continue;
      const s0 = Math.max(t0, Y[k]),
        s1 = Math.min(t1, sol[k]),
        h = s1 - s0;
      if (h <= 0) continue;
      const q = h * w,
        g = GA[k],
        d = DR[k],
        kg = g >= 0 ? A[g] : k,
        kd = d >= 0 ? B[d] : k;
      A0 += q;
      cx += q * x;
      cy += (q * (s0 + s1)) / 2;
      if (V[kg] > 0.4 && V[kd] > 0.4 && kg !== kd)
        fx += q * cl((Y[kd] - Y[kg]) / ((kg !== k && kd !== k ? 2 : 1) * DX), -1.2, 1.2);
      vx += (((g >= 0 ? U[g] : 0) + (d >= 0 ? U[d] : 0)) / 2) * q;
      vy += VS[k] * q;
      haut.push([x - w / 2, s0], [x + w / 2, s0]);
      sous.push([x - w / 2, s1], [x + w / 2, s1]);
    }
    if (A0 < 2) return null;
    return {
      A: A0,
      x: cx / A0,
      y: cy / A0,
      pente: fx / A0,
      vx: vx / A0,
      /* quand un front passe, le niveau saute ; l'eau elle-même ne monte pas si vite, et n'emporte rien à cette allure */
      vy: cl(vy / A0, -80, 80),
      part: A0 / (b.rond ? 3.1416 * b.r * b.r : b.w * b.h),
      p: [...haut, ...sous.reverse()],
    };
  }
  /* le poids d'une caisse est au fond : elle flotte à plat, sur la face la plus proche ; un contenant, l'ouverture en haut ; une planche, un radeau, toujours sur le long */
  const TOUR = Math.PI * 2,
    lester = (b, dt) => {
      const q = b.creux ? TOUR : Math.max(b.w, b.h) > 1.5 * Math.min(b.w, b.h) ? Math.PI : Math.PI / 2,
        o = !b.creux && b.h > b.w * 1.5 ? Math.PI / 2 : 0,
        A = b.a - o,
        e = A - Math.round(A / q) * q;
      b.B.setAngularVelocity(b.B.getAngularVelocity() * Math.exp(-dt * 1.5) - e * dt * 13 * Math.min(1, b.sub.part * 2));
    };
  /* un corps qui avance entraîne l'eau qu'il traverse */
  const entrainer = (z, s, v, f) => {
    for (const [k, , t0, t1, w] of z.tr) {
      const e = DR[k];
      if (e < 0 || HF[e] <= 1 || V[k] <= 1) continue;
      const h = Math.min(t1, sol[k]) - Math.max(t0, Y[k]);
      if (h > 0) U[e] += (v - U[e]) * Math.min(1, (h * w) / (DX * profond(k))) * f;
    }
  };
  function chocs() {
    for (const b of m.corps) {
      if (b.fantome || b.fixe) {
        b.sub = null;
        continue;
      }
      const s = b.sub;
      if (s) {
        const [vx, vy] = m.vitesse(b);
        if (Math.abs(vx) > 5) entrainer(b, s, vx, 0.03);
        if (!b.bain0 && b.vya > 70 && !b.lampe) {
          gerbe(b.x, b.lx, Math.min(260, b.vya), b.R * b.R * 0.16);
          m.sons.push('plouf');
        }
        b.bain0 = 1;
      } else b.bain0 = 0;
      b.vya = m.vitesse(b)[1];
    }
    for (const p of m.presences || []) {
      const s = tremper(p.bain ?? {});
      if (s) {
        entrainer(p.bain, s, p.vx, 0.035);
        if (!p.bain0 && p.vya > 70) gerbe(p.x, 5, Math.min(240, p.vya), 46);
      }
      p.bain0 = s ? 1 : 0;
      p.vya = p.vy;
    }
  }
  /* l'eau n'est jamais tout à fait immobile : une houle lente à sa peau, d'autant plus petite qu'il y a peu de fond */
  m.houle = (x, y = 0) => {
    const s = x + y * 0.8,
      t = m.t,
      k = 1 + Math.abs(m.vent) * 0.12;
    return (
      (Math.sin(s * 0.052 - t * 1.5) * 0.75 + Math.sin(s * 0.093 + t * 1.95 + 1) * 0.42 + Math.sin(s * 0.21 - t * 3.1) * 0.2) * k
    );
  };
  const calme = k => cl(profond(k) / 12, 0, 1);
  m.vague = (x, y) => {
    const k = y == null ? -1 : caseEn(x, y);
    return m.houle(x) * (k < 0 ? 1 : calme(k));
  };
  /* m.mer = { y, courant } : quand le lieu est repris par la mer, elle couvre tout jusqu'à la hauteur y. Trop grande pour être calculée goutte à goutte, elle est de l'eau comme l'autre pour tous ceux qui demandent où est l'eau : elle porte, elle mouille, elle éteint. */
  m.dedans = (x, y) => {
    if (m.mer && y > m.mer.y) return true;
    const n = niv(x, y);
    return n != null && y > n;
  };
  m.niveau = (x, y, h = 8) => {
    const n = niv(x, y),
      ici = n == null || n > y + h ? null : n - m.vague(x, y) * 0.9;
    return m.mer && m.mer.y <= y + h ? Math.min(ici ?? m.mer.y, m.mer.y) : ici;
  };
  let ploc = 1; /* le quart d'image où l'on est */
  const o = {
    get n() {
      return mouille ? 1 : 0;
    },
    V,
    Y,
    U,
    A,
    B,
    sol,
    plaf,
    PHI,
    HF,
    xc,
    col,
    gouttes,
    DX,
    volume() {
      let v = 0;
      for (let k = 0; k < N; k++) v += V[k];
      for (const q of gouttes) v += q.a;
      for (const q of m.billes) v += q.a;
      for (const b of m.corps) if (b.creux) v += (b.V || 0) + (b.reste || 0);
      for (const s of m.sabliers || []) v += s.V[0] + s.V[1];
      for (let e = 0; e < NE; e++) v += CHUTE[e];
      return v;
    },
    avant(dt) {
      if (m.pluie > 0 || m.gouttesPluie?.length) pluie(o);
      if (!mouille && !gouttes.length) return;
      eprendre(dt);
      maree();
      if (m.souffles?.length) risees();
      chocs();
      if ((ploc -= dt) < 0) {
        ploc = 0.8 + Math.random() * 1.8;
        m.onde(Math.random() * LW, 5 + Math.random() * 7);
      }
    },
    /* l'eau et les objets avancent ensemble, quatre fois par image : chacun sent la place que l'autre vient de prendre */
    sous(dt) {
      tour = (tour + 1) % 4;
      if (!mouille) return;
      placer();
      barrages(dt);
      filtrer();
      couler(dt);
      for (const k of VIDE) V[k] = 0;
      for (const f of FUITES) fuir(f, dt);
      for (const k of pris) Y[k] = surface(k);
      for (const b of m.corps) {
        b.sub = b.fantome || b.fixe ? null : tremper(b);
        if (b.sub && b.sub.part > 0.12 && !b.rond && !b.lampe && !b.bete && b.B.isAwake()) lester(b, dt);
      }
    },
    apres(dt) {
      if (!mouille && !gouttes.length) return;
      voler(dt);
      niveler();
      HAUT = LH + 30;
      for (let k = 0; k < N; k++) {
        /* un film trop mince pour couler sèche */ if (V[k] > 0 && V[k] < 0.12 * DX) {
          let vois = 0;
          for (const j of VO[k]) if (V[j] > V[k] * 2) vois = 1;
          if (!vois) V[k] = V[k] < 0.02 ? 0 : V[k] * 0.985;
        }
        const y = surface(k);
        VS[k] += ((y - YA[k]) / dt - VS[k]) * 0.4;
        YA[k] = Y[k] = y;
        YL[k] += (y - YL[k]) * 0.12;
        if (V[k] > 1 && y < HAUT) HAUT = y;
      }
    },
  };
  /* ── un terrain qui change ── un mur maçonné relève le fond des colonnes qu'il occupe. Là où il s'ouvre, elles retrouvent un sol et un plafond : les siens. */
  const SOL0 = Float64Array.from(sol),
    PLAF0 = Float64Array.from(plaf),
    MUR = []; // le mur maçonné qui porte cette case, s'il y en a un
  /* des cases dont le sol ou le plafond a changé : leurs passages aussi */
  function rouvrir(touches) {
    for (let e = 0; e < NE; e++) {
      const a = A[e],
        b = B[e];
      if (!touches.has(a) && !touches.has(b)) continue;
      SEUIL[e] = Math.min(sol[a], sol[b]);
      OUV[e] = Math.max(1e-6, SEUIL[e] - Math.max(plaf[a], plaf[b]));
      BOUCHE[e] = plaf[a] > -1e3 !== plaf[b] > -1e3 || Math.abs(plaf[a] - plaf[b]) > 12 ? 0.75 / (2 * DX) : 0;
      const q = cle2(a, b);
      if (OUV[e] < 2) FERMES.add(q);
      else FERMES.delete(q);
    }
    if (V.some(v => v > 0)) mouille = true;
  }
  /* la glace prise est un plafond : dessous, l'eau reste en charge. bas : jusqu'où elle descend, haut : son dessus ; sans rien, la case retrouve son plafond */
  o.gelee = k => GLACES.has(k);
  o.couvrir = (cases, bas, haut) => {
    for (const k of cases) {
      if (bas == null) GLACES.delete(k);
      else GLACES.set(k, haut);
      plaf[k] = bas == null ? PLAF0[k] : Math.min(bas, sol[k] - 0.5);
      BASE[k] = NaN;
    }
    rouvrir(new Set(cases));
  };
  o.barrer = (mur, vides, debut) => {
    const { x0, y0, x1, y1 } = mur,
      mi = (y0 + y1) / 2,
      touches = new Set();
    for (let c = colonne(x0 - DX); c <= colonne(x1 + DX); c++) {
      const x = xc(c);
      if (x <= x0 || x >= x1) continue;
      for (let k = PREM[c]; k < PREM[c + 1]; k++) {
        if (SOL0[k] < mi || PLAF0[k] > mi) continue;
        touches.add(k);
        MUR[k] = mur;
        /* le trou le plus bas, et d'abord celui qu'il y a dessous s'il ne descend pas jusqu'au sol ; à défaut, le dessus du mur */
        const L = [...vides(x), [y1, SOL0[k]]]
          .map(([a, b]) => [Math.max(a, PLAF0[k]), Math.min(b, SOL0[k])])
          .filter(([a, b]) => b - a > 2.5);
        const [a, b] = L.at(-1) || [y0, y0];
        plaf[k] = a;
        sol[k] = b;
        if (debut) {
          V[k] = 0;
          Y[k] = YA[k] = YL[k] = b;
        } else if (V[k] <= 0) Y[k] = YA[k] = YL[k] = b;
        BASE[k] = NaN;
      }
    }
    rouvrir(touches);
  };
  /* la hauteur d'eau au-dessus d'un point : c'est elle qui pousse */
  o.pression = (x, y) => {
    const k = caseEn(x, y);
    return k < 0 || V[k] <= 0.05 ? 0 : Math.max(0, y - Y[k]);
  };
  /* la vitesse de l'eau à cet endroit, et de quoi la ralentir : j, un élan */
  o.vitesse = (x, y) => {
    const k = caseEn(x, y);
    if (k < 0 || V[k] < 1 || y < Y[k] || y > sol[k]) return null;
    const g = GA[k],
      d = DR[k];
    return ((g >= 0 ? U[g] : 0) + (d >= 0 ? U[d] : 0)) / 2;
  };
  o.freiner = (x, y, j, max) => {
    const k = caseEn(x, y);
    if (k < 0 || V[k] < 1) return;
    const u = cl(j / V[k], -max, max) / 2;
    for (const e of [GA[k], DR[k]]) if (e >= 0 && HF[e] > 0.5) U[e] += u;
  };
  /* une arrivée d'eau, avec sa vitesse */
  o.verserA = (x, y, q, v) => {
    const k = caseEn(x, y);
    if (k < 0 || q <= 0) return;
    const L = [k, ...VO[k]];
    for (const j of L) V[j] += q / L.length;
    for (const e of [GA[k], DR[k]]) if (e >= 0) U[e] += (v - U[e]) * 0.2;
    mouille = true;
  };
  /* les passages que coupe une plaque verticale, et ce qui filtre dessous */
  o.passages = (x, y0, y1) => {
    const L = [];
    let c = Math.round((x - X0) / DX) - 1;
    for (let e = 0; e < NE; e++) if (col[A[e]] === c && SEUIL[e] > y0 && SEUIL[e] - OUV[e] < y1) L.push(e);
    return L;
  };
  o.lever = (L, h) => {
    for (const e of L) {
      LEVE[e] = h;
      const k = cle2(A[e], B[e]);
      if (h < 3) FERMES.add(k);
      else FERMES.delete(k);
    }
    mouille = true;
  };
  /* la hauteur d'eau au-dessus d'un tuyau, et ce qu'on y prend */
  o.charge = (x, y, ys) => {
    const k = caseEn(x, y);
    return k < 0 || profond(k) < 0.12 ? 0 : Math.max(0, ys - Y[k]);
  };
  /* la nappe sous un point : la première case où il y a de l'eau, en descendant ; et ce qu'on lui ôte */
  o.nappe = (x, y) => {
    const c = colonne(x);
    for (let k = PREM[c]; k < PREM[c + 1]; k++)
      if (V[k] > 0.2 && sol[k] > y) return { k, x: xc(c), haut: Y[k], calme: YL[k], fond: sol[k] };
    return null;
  };
  o.nappes = (xa, xb, y) => {
    const L = [];
    for (let c = colonne(xa - DX); c <= colonne(xb + DX); c++) {
      const q = xc(c) >= xa && xc(c) < xb && o.nappe(xc(c), y);
      if (q) L.push(q);
    }
    return L;
  };
  /* ce qu'une lumière lâche retombe en gouttes : il y en a autant qu'il faut */
  o.lacher = ({ x, y, vx, vy, a }) => {
    gouttes.push({ x, y, vx, vy, a, lache: 0.5 });
    mouille = true;
  };
  o.oter = (k, q) => {
    const t = Math.min(V[k], q);
    V[k] -= t;
    return t;
  };
  o.remettre = (k, q) => {
    V[k] += q;
  };
  /* la part de la profondeur du bassin qu'occupe un objet */
  o.PLACE = PLACE;
  o.puiser = (x, y, q) => {
    const k = caseEn(x, y);
    if (k < 0) return 0;
    let p = 0;
    for (const j of [k, ...VO[k]]) {
      const t = Math.min(V[j] * 0.7, q - p);
      if (t > 0) {
        V[j] -= t;
        p += t;
      }
    }
    return p;
  };
  /* vider : l'eau s'en va par le fond, de partout où l'on regarde ; brasser : une grande poussée de côté, comme si on inclinait le bassin */
  m.vider = (xa, xb, part) => {
    for (let k = PREM[colonne(xa)]; k < PREM[colonne(xb) + 1]; k++) V[k] *= 1 - part;
  };
  m.brasser = (xa, xb, v) => {
    for (let e = 0; e < NE; e++) {
      const x = xc(col[A[e]]);
      if (x > xa && x < xb && HF[e] > 1) U[e] += v;
    }
  };
  /* de l'eau qu'on verse */
  m.verse = (x, y, vx = 0, vy = 0, a = 13) => {
    goutte(x, y, vx, vy, a);
    mouille = true;
  };
  /* ── ce qu'on dessine : le dessus de chaque nappe, puis son fond, un peu dans la roche ── */
  const vus = new Uint8Array(N);
  /* jusqu'où la nappe peut passer derrière une paroi sans ressortir de l'autre côté. sc.nu : la roche n'est pas repeinte devant l'eau, qui s'arrête donc au ras de la pierre. */
  const DEDANS = m.sc.nu ? 0.4 : 3;
  const epais = (x, s, y0, y1) => {
    if (m.sc.nu) return DEDANS;
    let e = 9;
    for (const y of [y0 + 1, (y0 + y1) / 2, y1 - 2])
      for (let i = 2; i < e; i++)
        if (i > 2 && dist(x + s * (i + 2), y) > 0) {
          e = i - 1;
          break;
        }
    return Math.max(1.5, e);
  };
  /* où s'arrête vraiment ce qui porte cette case, du côté s : le bord d'un mur, l'arête d'un rocher. Une colonne, elle, peut dépasser. */
  const arete = (k, s) => {
    if (MUR[k]) return s > 0 ? MUR[k].x1 : MUR[k].x0;
    const x = xc(col[k]);
    let u = 0;
    while (u < DX && dist(x + s * u, sol[k] + 1.5) <= 0) u += 0.25;
    return x + s * u;
  };
  /* au bord d'une chute, le bout de la nappe, de la surface au dessous. Un filet s'arrête à l'arête et s'y arrondit ; une eau épaisse qui court passe le bord et commence à plonger. */
  const levre = (k, e, s, h) => {
    const q = cl((h - 0.9) / 1.8, 0, 1) * cl(Math.abs(e < 0 ? 0 : U[e]) / 30, 0, 1),
      x = arete(k, s),
      y = sol[k];
    return [
      [lp(-0.9, 2.5, q), y - h * lp(0.94, 0.9, q)],
      [lp(-0.1, 5.6, q), y - h * lp(0.6, 0.6, q)],
      [lp(0.4, 6.5, q), y + lp(0.3, 1, q)],
      [lp(-0.2, 5, q), y + 3],
    ].map(([u, v]) => [x + s * u, v]);
  };
  /* le bout de la langue glisse avec l'eau qui entre dans la colonne suivante : il ne saute pas d'une colonne à l'autre */
  const nez = j => 0.5 + DX * cl(profond(j) * 2, 0, 1);
  /* sous une grille, l'eau se perd de vue : pour l'œil, le fond est à la grille */
  const GRILLES = new Map(FUITES.flatMap(f => (f.grille ? f.cases.map(k => [k, f.y0]) : []))),
    fond = k => GRILLES.get(k) ?? sol[k],
    visible = k => (GRILLES.has(k) ? Math.max(0, fond(k) - Y[k]) : profond(k)),
    SOUS_LE_PLAFOND = m.sc.nu ? 0.4 : -2;
  m.contours = (xa, xb) => {
    const L = [],
      c0 = Math.max(0, colonne(xa) - 3),
      c1 = Math.min(NC - 1, colonne(xb) + 3);
    vus.fill(0);
    const MIN = 0.5;
    for (let k0 = PREM[c0]; k0 < PREM[c1 + 1]; k0++) {
      if (vus[k0] || visible(k0) < MIN) continue;
      const R = [];
      let k = k0;
      while (k >= 0 && !vus[k] && visible(k) >= MIN && col[k] <= c1) {
        vus[k] = 1;
        R.push(k);
        /* la suite de la nappe : la colonne voisine, sauf si l'eau y tombe d'un rebord */ let w = -1;
        for (const j of VO[k])
          if (
            col[j] === col[k] + 1 &&
            !separe(k, j) &&
            !vus[j] &&
            visible(j) >= MIN &&
            !(fond(k) < Y[j] - 5 || fond(j) < Y[k] - 5) &&
            (w < 0 || visible(j) > visible(w))
          )
            w = j;
        k = w;
      }
      const n = R.length,
        /* couvert : l'eau touche le plafond, à un filet d'air près */ cv = R.map(k => plaf[k] > -1e3 && Y[k] < plaf[k] + 3);
      /* une bulle prise entre deux parties pleines, plus courte qu'un pas et tout contre le plafond, ne se voit pas. Un trou dans la glace, lui, s'ouvre sur le ciel. */
      const bulle = k => plaf[k] > -1e3 && Y[k] < plaf[k] + 10;
      const /* un linteau : d'un côté l'eau monte contre le mur, de l'autre elle passe dessous. La surface s'y coupe net. */ linteau =
          i =>
            i > 0 &&
            i < n &&
            ((plaf[R[i]] > plaf[R[i - 1]] + 1 && Y[R[i - 1]] < plaf[R[i]]) ||
              (plaf[R[i - 1]] > plaf[R[i]] + 1 && Y[R[i]] < plaf[R[i - 1]]));
      for (let i = 0, p = -9; i < n; i++) {
        const t = linteau(i);
        if (!cv[i] && !t) continue;
        if (i - p < 9) for (let q = p + 1; q < i; q++) if (bulle(R[q])) cv[q] = true;
        p = cv[i] ? i : i - 1;
      }
      const y = R.map((k, i) => (cv[i] ? plaf[k] + SOUS_LE_PLAFOND : Math.min(Y[k], fond(k)))),
        seul = i => cv[i] || cv[i - 1] || cv[i + 1] || linteau(i) || linteau(i + 1);
      for (let i = 1, p = y[0]; i < n - 1; i++) {
        if (seul(i)) {
          p = y[i];
          continue;
        }
        /* une pointe d'une seule colonne n'est pas une vague */ const q = y[i],
          a = Math.min(p, y[i + 1]),
          b = Math.max(p, y[i + 1]);
        p = q;
        y[i] = Math.max(a - 0.6, Math.min(b + 0.6, q));
      }
      /* au bout de la nappe non plus */
      if (n > 2 && !seul(0)) y[0] = Math.max(y[0], y[1] - 6);
      if (n > 2 && !seul(n - 1)) y[n - 1] = Math.max(y[n - 1], y[n - 2] - 6);
      /* deux passes de lissage : la grille ne se voit pas */ for (let t = 0; t < 2; t++) {
        let p = y[0];
        for (let i = 1; i < n - 1; i++) {
          const q = y[i];
          if (!seul(i) && Math.abs(p - 2 * q + y[i + 1]) < 5) y[i] = (p + 2 * q + y[i + 1]) / 4;
          p = q;
        }
      }
      /* une langue d'eau qui avance sur du sec a le nez rond, pas un escalier */ const front = (i, s) => {
        const k = R[i];
        return VO[k].some(j => col[j] === col[k] + s && Math.abs(fond(j) - fond(k)) < 4 && visible(j) < MIN);
      };
      for (const [s, i0] of [
        [1, n - 1],
        [-1, 0],
      ])
        if (front(i0, s))
          for (let t = 0; t < 5; t++)
            for (let u = 1; u < 8; u++) {
              const i = i0 - s * u;
              if (i < 1 || i > n - 2 || cv[i] || linteau(i) || linteau(i + 1)) break;
              y[i] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4;
            }
      /* là où le fond se dérobe, l'eau ne tombe pas d'une marche : elle garde sa vitesse et décrit une courbe avant de rejoindre le bassin d'en bas */
      for (const s of [1, -1])
        for (let i = s > 0 ? 0 : n - 1; i + s >= 0 && i + s < n; i += s) {
          const k = R[i],
            q = R[i + s];
          if (cv[i] || cv[i + s] || fond(q) < fond(k) + 5 || y[i + s] < y[i] + 1.5) continue;
          const e = s > 0 ? DR[k] : GA[k],
            u = Math.max(70, Math.abs(e < 0 ? 0 : U[e]) * 1.2),
            o = i - s,
            p0 = o >= 0 && o < n && !cv[o] ? cl((y[i] - y[o]) / DX, 0, 0.6) : 0.2;
          for (let t = 1; t < 14; t++) {
            const j = i + s * t;
            if (j < 0 || j >= n || cv[j]) break;
            const d = t * DX,
              h = y[i] + p0 * d + (G * d * d) / (2 * u * u);
            if (h >= y[j]) {
              /* elle se fond dans le bassin */ for (let v = 0; v < 4; v++)
                for (let w = -2; w < 4; w++) {
                  const c = j + s * w;
                  if (c > 0 && c < n - 1 && !cv[c] && !cv[c - 1] && !cv[c + 1]) y[c] = (y[c - 1] + 2 * y[c] + y[c + 1]) / 4;
                }
              break;
            }
            y[j] = h;
          }
        }
      const l = [],
        a = R[0],
        z = R[n - 1],
        xg = X0 + col[a] * DX,
        xd = X0 + (col[z] + 1) * DX,
        /* où finit la nappe : au mur, elle y entre à la hauteur h où elle arrive ; sur la rive, elle meurt sur le sol */
        bord = (k, e, j, h) => {
          if (e < 0 || (plaf[k] > -1e3 && Y[k] < plaf[k]) || fond(j) < Y[k] - 0.4) return h;
          return Math.max(h, Math.min(fond(k), fond(j)) - 0.2);
        },
        /* la hauteur dessinée de la surface : la houle s'y ajoute là où l'eau est calme et profonde */
        dessus = i => y[i] - (cv[i] ? 0 : calme(R[i]) * m.houle(xc(col[R[i]])));
      const verse = (k, s) =>
          VO[k].some(j => col[j] === col[k] + s && fond(j) > fond(k) + 5 && !(V[j] > 0 && Y[j] < fond(k) + 5) && !separe(k, j)),
        va = verse(a, -1),
        vz = verse(z, 1),
        ha = fond(a) - y[0],
        hz = fond(z) - y[n - 1];
      /* ce qu'il y a d'eau sous chaque point, lissé : le trait de la surface en dépend. Un film de pluie ne porte pas le même qu'un bassin. */
      const fd = R.map(visible);
      for (let t = 0; t < 4; t++) {
        let p = fd[0];
        for (let i = 1; i < n - 1; i++) {
          const q = fd[i];
          fd[i] = (p + 2 * q + fd[i + 1]) / 4;
          p = q;
        }
      }
      if (va) l.push(...levre(a, GA[a], -1, ha).reverse());
      else {
        /* contre une paroi, elle passe derrière la roche ; contre ce qui la retient, derrière lui */ const j =
            GA[a] < 0 ? -1 : A[GA[a]],
          tenue = j >= 0 && DESSUS[GA[a]] < Y[a],
          e = tenue ? 3 : j < 0 || fond(j) < Y[a] - 5 ? epais(xg, -1, Y[a], fond(a)) : nez(j);
        l.push([xg - e, tenue ? dessus(0) : bord(a, GA[a], j < 0 ? 0 : j, dessus(0))]);
      }
      for (let i = 0; i < n; i++) {
        const k = R[i],
          x = xc(col[k]),
          h = dessus(i);
        /* au linteau, le trait s'arrête net contre le mur et reprend de l'autre côté ; sous un même plafond, la surface s'en détache en douceur */ if (
          linteau(i)
        ) {
          const X = x - DX / 2 + (plaf[k] > plaf[R[i - 1]] ? 2 : -2),
            q = l.at(-1),
            o = l.at(-2),
            f = i < n - 1 && !cv[i] && plaf[k] < plaf[R[i - 1]] ? cl(h - y[i + 1], -3, 3) * 0.8 : 0;
          l.push(
            [X, q[1] + (o && !cv[i - 1] && plaf[k] > plaf[R[i - 1]] ? cl(q[1] - o[1], -3, 3) * 0.8 : 0), cv[i - 1]],
            [X, h + f, 1],
          );
          l.push([x, h, cv[i], fd[i]]);
        } else l.push([x, h, cv[i] && cv[i - 1], fd[i]]);
      }
      if (vz) {
        l.push(...levre(z, DR[z], 1, hz));
        l.haut = l.length;
      } else {
        const j = DR[z] < 0 ? -1 : B[DR[z]],
          tenue = j >= 0 && DESSUS[DR[z]] < Y[z],
          e = tenue ? 3 : j < 0 || fond(j) < Y[z] - 5 ? epais(xd, 1, Y[z], fond(z)) : nez(j);
        l.push([xd + e, tenue ? dessus(n - 1) : bord(z, DR[z], j < 0 ? 0 : j, dessus(n - 1))]);
        /* là s'arrête la surface ; le reste touche la roche */ l.haut = l.length;
        l.push([xd + e, fond(z) + DEDANS]);
      }
      for (let i = n - 1; i >= 0; i--) {
        const x = xc(col[R[i]]),
          b = fond(R[i]) + DEDANS,
          p = i < n - 1 ? fond(R[i + 1]) + DEDANS : b;
        /* une marche du fond se dessine dans la roche, pas dans l'eau ; ou juste à sa place, si l'on voit la pierre */
        const m0 = m.sc.nu ? -DX / 2 : 3;
        if (p > b + 4) l.push([x - m0, p], [x - m0, b]);
        else if (b > p + 4) {
          const X = xc(col[R[i + 1]]) + m0;
          l.push([X, p], [X, b]);
        }
        l.push([x, b]);
      }
      l.push([l[0][0], fond(a) + DEDANS]);
      /* les points ajoutés au bord prennent la profondeur de leur voisin */ for (let i = l.haut - 2; i >= 0; i--)
        l[i][3] ??= l[i + 1][3];
      for (let i = 1; i < l.haut; i++) l[i][3] ??= l[i - 1][3];
      for (let i = 0; i < l.haut; i++) l[i][3] ??= 0;
      L.push(l);
    }
    paquets(L, xa, xb);
    return L;
  };
  /* ce qui n'est pas de l'eau épaisse. Un peu d'eau qui file s'étire en filets, comme la pluie ; un peu d'eau sur une chose n'y fait qu'un film. Une grosse goutte, elle, reste une goutte.
     de 0 à 1 : à quel point elle file */
  const file = q => cl((4.8 - q.a) / 1.4, 0, 1) * cl((Math.hypot(q.vx, q.vy) - 40 - 12 * q.a) / 50, 0, 1);
  /* les gouttes posées sur la même face d'une chose ne font qu'un film : [son milieu, sa direction, sa moitié, son épaisseur, la face] */
  function films(D) {
    const F = new Map();
    for (const q of D) {
      const { b, nx, ny } = q.sur,
        cle = b.rond ? q : `${m.corps.indexOf(b)} ${Math.round(nx * 9)} ${Math.round(ny * 9)}`;
      if (!F.has(cle)) F.set(cle, { b, nx, ny, L: [] });
      const u = (q.x - b.x) * -ny + (q.y - b.y) * nx,
        e = 1.4 + 1.7 * Math.sqrt(q.a);
      F.get(cle).L.push([u - e, u + e, q.a]);
    }
    const S = [];
    for (const { b, nx, ny, L } of F.values()) {
      const l = b.rond ? b.r * 0.5 : Math.abs(nx * b.c + ny * b.s) > 0.7 ? b.h / 2 : b.w / 2,
        h = b.rond ? b.r : Math.abs(nx * b.c + ny * b.s) > 0.7 ? b.w / 2 : b.h / 2;
      L.sort((p, r) => p[0] - r[0]);
      const U = [];
      for (const [u, v, a] of L) {
        const p = U.at(-1);
        if (p && u < p[1] + 1) {
          p[1] = Math.max(p[1], v);
          p[2] += a;
        } else U.push([u, v, a]);
      }
      for (const [u0, v0, a] of U) {
        const u = Math.max(-l, u0),
          v = Math.min(l, v0);
        if (v - u < 0.8) continue;
        /* au ras de la chose, à ses deux bouts ; un peu plus épais au milieu */
        const P = (t, e) => [b.x - ny * t + nx * (h + e), b.y + nx * t + ny * (h + e)],
          e = cl((a / (v - u)) * 1.3, 0.5, 1.5),
          r = Math.min(2.6, (v - u) / 3);
        S.push([P(u, 0), P(u + r, e), P(v - r, e), P(v, 0)]);
      }
    }
    return S;
  }
  /* les gouttes, et les corps faits d'eau, se fondent entre eux : un champ, dont on suit le bord */
  function paquets(L, xa, xb) {
    const vues = gouttes.filter(q => q.x > xa - 10 && q.x < xb + 10),
      posees = vues.filter(q => q.a < 7 && q.sur && pas - q.sur.pas < 6),
      volent = vues.filter(q => !posees.includes(q));
    L.films = films(posees);
    L.filets = volent.map(q => [q, file(q)]).filter(([, f]) => f > 0);
    const D = [...volent.filter(q => file(q) < 1), ...m.billes.filter(q => q.x > xa - 10 && q.x < xb + 10)],
      E = (m.corpsDEau || []).filter(q => !q.fini && q.x > xa - 90 && q.x < xb + 90).map(q => q.troncons());
    if (!D.length && !E.length) return;
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const q of D) {
      x0 = Math.min(x0, q.x);
      x1 = Math.max(x1, q.x);
      y0 = Math.min(y0, q.y);
      y1 = Math.max(y1, q.y);
    }
    for (const K of E)
      for (const [ax, ay, a, bx, by, b] of K) {
        x0 = Math.min(x0, ax - a, bx - b);
        x1 = Math.max(x1, ax + a, bx + b);
        y0 = Math.min(y0, ay - a, by - b);
        y1 = Math.max(y1, ay + a, by + b);
      }
    x0 -= 11;
    y0 -= 11;
    /* la maille : fine de près ; quand on recule, elle grandit, pour que ce ne soit jamais plus long à peindre */
    const C = Math.max(2.5, Math.sqrt(((x1 + 11 - x0) * (y1 + 11 - y0)) / 40000)),
      W = Math.ceil((x1 + 11 - x0) / C) + 1,
      H = Math.ceil((y1 + 11 - y0) / C) + 1;
    /* une goutte seule s'étire dans sa course ; au milieu des autres, elle reste ronde et la masse est lisse */ for (const q of D) {
      if (q.l) continue;
      let n = 0;
      for (const o of D) if (o !== q && Math.abs(o.x - q.x) < 9 && Math.abs(o.y - q.y) < 9) n++;
      q.seul = Math.max(0, 1 - n / 4);
    }
    const F = new Float32Array(W * H);
    for (const q of D) {
      const r = 1.1 + Math.sqrt(q.a / 3.1416) * 1.38,
        v = Math.hypot(q.vx, q.vy),
        al = 1 + Math.min(1, v / 220) * (q.seul ?? 1),
        k = q.n ? 1 - file(q) : 1,
        /* immobile, elle n'a pas de sens : celui de sa chute */
        [c, s] = v > 0.01 ? [q.vx / v, q.vy / v] : [0, 1],
        i0 = Math.max(1, ((q.x - r * 2 - x0) / C) | 0),
        i1 = Math.min(W - 2, ((q.x + r * 2 - x0) / C + 1) | 0),
        j0 = Math.max(1, ((q.y - r * 2 - y0) / C) | 0),
        j1 = Math.min(H - 2, ((q.y + r * 2 - y0) / C + 1) | 0);
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const dx = x0 + i * C - q.x,
            dy = y0 + j * C - q.y,
            a = (dx * c + dy * s) / al,
            b = (-dx * s + dy * c) * Math.sqrt(al),
            e = (a * a + b * b) / (r * r * 2);
          if (e < 1) F[j * W + i] += (1 - e) ** 2 * k;
        }
    }
    /* un corps ne s'ajoute pas à lui-même : là où deux de ses tronçons se touchent, il n'enfle pas */
    for (const K of E) {
      const T = new Map();
      for (const q of K) {
        const R = Math.max(q[2], q[5]) * 1.5,
          i0 = Math.max(1, ((Math.min(q[0], q[3]) - R - x0) / C) | 0),
          i1 = Math.min(W - 2, ((Math.max(q[0], q[3]) + R - x0) / C + 1) | 0),
          j0 = Math.max(1, ((Math.min(q[1], q[4]) - R - y0) / C) | 0),
          j1 = Math.min(H - 2, ((Math.max(q[1], q[4]) + R - y0) / C + 1) | 0);
        for (let j = j0; j <= j1; j++)
          for (let i = i0; i <= i1; i++) {
            const e = auTroncon(x0 + i * C, y0 + j * C, q) ** 2 / 2;
            if (e < 1) T.set(j * W + i, Math.max(T.get(j * W + i) || 0, (1 - e) ** 2));
          }
      }
      for (const [k, v] of T) F[k] += v;
    }
    suivre(F, W, H, x0, y0, C, 0.32, L);
  }
  function suivre(F, W, H, x0, y0, C, ISO, L) {
    const S0 = new Map(),
      P = new Map(),
      cle = (i, j, k) => {
        const q = (j * W + i) * 2 + k;
        if (!P.has(q)) {
          const a = F[j * W + i],
            b = k ? F[(j + 1) * W + i] : F[j * W + i + 1],
            t = (ISO - a) / (b - a);
          P.set(q, k ? [x0 + i * C, y0 + (j + t) * C] : [x0 + (i + t) * C, y0 + j * C]);
        }
        return q;
      };
    for (let j = 0; j < H - 1; j++)
      for (let i = 0; i < W - 1; i++) {
        const q =
          (F[j * W + i] > ISO ? 1 : 0) |
          (F[j * W + i + 1] > ISO ? 2 : 0) |
          (F[(j + 1) * W + i + 1] > ISO ? 4 : 0) |
          (F[(j + 1) * W + i] > ISO ? 8 : 0);
        if (!q || q === 15) continue;
        const s = (a, b) => S0.set(cle(...a), cle(...b)),
          h = [i, j, 0],
          d = [i + 1, j, 1],
          b = [i, j + 1, 0],
          g = [i, j, 1];
        switch (q) {
          case 1:
            s(h, g);
            break;
          case 2:
            s(d, h);
            break;
          case 3:
            s(d, g);
            break;
          case 4:
            s(b, d);
            break;
          case 5:
            s(h, d);
            s(b, g);
            break;
          case 6:
            s(b, h);
            break;
          case 7:
            s(b, g);
            break;
          case 8:
            s(g, b);
            break;
          case 9:
            s(h, b);
            break;
          case 10:
            s(g, h);
            s(d, b);
            break;
          case 11:
            s(d, b);
            break;
          case 12:
            s(g, d);
            break;
          case 13:
            s(h, d);
            break;
          case 14:
            s(g, h);
            break;
        }
      }
    while (S0.size) {
      const d = S0.keys().next().value;
      let k = d;
      const l = [];
      while (S0.has(k)) {
        l.push(P.get(k));
        const z = S0.get(k);
        S0.delete(k);
        k = z;
      }
      if (l.length > 3) {
        /* la grille ne se voit pas : le bord d'une grande masse est lissé */ const n = l.length;
        if (n > 16)
          for (let t = 0; t < 3; t++) {
            const c = l.map(p => [p[0], p[1]]);
            for (let i = 0; i < n; i++) {
              const p = c[(i + n - 1) % n],
                q = c[(i + 1) % n];
              l[i] = [(p[0] + 2 * c[i][0] + q[0]) / 4, (p[1] + 2 * c[i][1] + q[1]) / 4];
            }
          }
        l.goutte = 1;
        L.push(l);
      }
    }
  }
  return o;
}
