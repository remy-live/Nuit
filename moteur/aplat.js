/* ═════════════ DU VOLUME, MONTRÉ À PLAT ═════════════
   Des formes en trois dimensions, dessinées comme le reste du jeu : trois tons par matière, bord net, une ombre portée,
   et un trait seulement là où une chose passe devant une autre. C'est la carte graphique qui remplit ; ici, aucune texture, aucun dégradé.
   Repère de la vue : x à droite, y en haut, z vers nous. */
const Aplat = (() => {
  let gl,
    cv,
    P1,
    P2,
    P3,
    vao,
    vb,
    fbo,
    fbs,
    fbs2,
    TX = {},
    W = 0,
    H = 0,
    mort = 0;
  const OM = 1024;
  const pr = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.bindAttribLocation(p, 0, 'p');
    gl.bindAttribLocation(p, 1, 'n');
    gl.bindAttribLocation(p, 2, 'm');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name.replace('[0]', '');
      U[n] = gl.getUniformLocation(p, n);
    }
    return { p, U };
  };
  function init() {
    cv = document.createElement('canvas');
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) {
      mort = 1;
      return;
    }
    P1 = pr('in vec3 p;uniform mat4 O;void main(){gl_Position=O*vec4(p,1.);}', 'void main(){}');
    P2 = pr(
      `in vec3 p;in vec3 n;in vec3 m;uniform mat4 V,O,O2;uniform mat3 R;uniform float decal;out vec3 N,Q;out vec4 S,S2;flat out vec2 M;void main(){gl_Position=V*vec4(p,1.);/* ce qui est sous un tissu recule d'un rien : le tissu le couvre toujours */gl_Position.z+=m.z;N=R*n;Q=R*p;S=O*vec4(p+n*decal,1.);S2=O2*vec4(p+n*decal,1.);M=m.xy;}`,
      `in vec3 N,Q;in vec4 S,S2;flat in vec2 M;uniform vec3 T[132];uniform float vide;uniform vec3 L,C;uniform bool deux;uniform vec2 seuil;uniform sampler2DShadow sh,sh2;float vu(sampler2DShadow m,vec4 q){vec3 s=q.xyz/q.w*.5+.5;float o=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)o+=texture(m,vec3(s.xy+vec2(x,y)*.0011,s.z-.0035));return o/9.;}uniform vec4 feu;layout(location=0)out vec4 c;layout(location=1)out vec4 i;
      void main(){vec3 n=normalize(N);vec3 l=L;float a=1.;if(feu.w>0.){vec3 d=feu.xyz-Q;l=normalize(d);}float k=dot(n,l);bool o=vu(sh,S)<.5;int t;/* une lumière : clair, moyen, et l'ombre portée. Deux lumières : ce que le ciel ne voit pas est à l'ombre ; le reste est clair si le soleil le voit. */if(deux)t=dot(n,C)<seuil.y||vu(sh2,S2)<.5?2:k>seuil.x&&!o?0:1;else t=o?2:k>seuil.x?0:k>seuil.y?1:2;int b=int(M.x+.5)*3;/* une chose vide cache ce qui est derrière elle, et ne se voit pas */c=vec4(T[b+t],abs(M.x-vide)<.5?0.:1.);/* une chose nue n'a pas de contour : ses pointes restent des pointes */i=vec4(abs(M.y)/255.,gl_FragCoord.z,M.x/255.,M.y<0.?.75:1.);}`,
    );
    P3 = pr(
      'in vec3 p;out vec2 u;void main(){u=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}',
      `in vec2 u;uniform sampler2D C,I;uniform vec2 px;uniform float trait;uniform float bord,chair;uniform vec3 encre;out vec4 o;void main(){vec4 c=texture(C,u);vec4 a=texture(I,u);if(c.a<.5){/* le contour, à l'encre */if(bord>0.)for(int k=0;k<16;k++){float t=float(k)*.3927;for(int j=1;j<=2;j++){vec2 q=u+vec2(cos(t),sin(t))*px*bord*float(j)*.5;if(texture(C,q).a>.5&&texture(I,q).a>.9){o=vec4(encre,1.);return;}}}o=vec4(0.);return;}float e=0.;for(int k=0;k<8;k++){float t=float(k)*.7854;vec4 b=texture(I,u+vec2(cos(t),sin(t))*px*trait);/* le trait appartient à ce qui est derrière *//* un doigt devant un autre, une main devant un objet : un trait. La paume qui devient doigt : rien, sauf s'il y a un vide entre eux. */if(b.a>.5&&b.y<a.y-.0002){float ia=floor(a.x*255.+.5),ib=floor(b.x*255.+.5),g=a.y-b.y;/* sur la chair d'un visage, pas de trait : les tons suffisent. Sauf sous un bord de chapeau. */if(abs(ia-chair)<.5&&(ib<10.5||b.a<.9))continue;bool soude=ia<9.5&&ib<9.5&&(ia<.5||ib<.5||ia==ib);if(ia!=ib&&!soude||g>(soude?.0085:.012))e+=1.;}}if(e>.5)c.rgb=bord>0.?encre:c.rgb*.52;o=vec4(c.rgb,1.);}`,
    );
    vao = gl.createVertexArray();
    vb = gl.createBuffer();
    fbo = gl.createFramebuffer();
    [fbs, TX.s] = carteOmbre();
    [fbs2, TX.s2] = carteOmbre();
  }
  function carteOmbre() {
    const f = gl.createFramebuffer(),
      t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, OM, OM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
      [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    return [f, t];
  }
  function taille(w, h) {
    if (w === W && h === H) return;
    W = cv.width = w;
    H = cv.height = h;
    for (const k of ['c', 'i', 'd']) if (TX[k]) gl.deleteTexture(TX[k]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    const t = (k, f, F, ty, at) => {
      TX[k] = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, TX[k]);
      gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, F, ty, null);
      for (const [a, b] of [
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, TX[k], 0);
    };
    t('c', gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.COLOR_ATTACHMENT0);
    t('i', gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.COLOR_ATTACHMENT1);
    t('d', gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.DEPTH_ATTACHMENT);
    gl.getExtension('EXT_color_buffer_float');
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  }
  /* une forme → des triangles, avec ses normales ; douces sur la peau et le tissu, franches sur ce qui a des arêtes */
  function sommets(formes, mats, prof, vue) {
    let n = 0;
    for (const f of formes) n += f.T.length * 3;
    const A = new Float32Array(n * 9);
    let o = 0;
    const met = (p, q, m, i) => {
      A[o++] = p[0];
      A[o++] = p[1];
      A[o++] = p[2];
      A[o++] = q[0];
      A[o++] = q[1];
      A[o++] = q[2];
      A[o++] = m;
      A[o++] = i;
      A[o++] = rc;
    };
    let rc = 0;
    for (const f of formes) {
      rc = (f.recul || 0) / prof;
      const mi = mats.indexOf(f.mat),
        Nf = f.T.map(([a, b, c]) => {
          const p = f.P[a],
            q = f.P[b],
            r = f.P[c],
            x = q[0] - p[0],
            y = q[1] - p[1],
            z = q[2] - p[2],
            u = r[0] - p[0],
            v = r[1] - p[1],
            w = r[2] - p[2];
          return [y * w - z * v, z * u - x * w, x * v - y * u];
        });
      let Nv = null;
      if (!f.dur) {
        Nv = f.P.map(() => [0, 0, 0]);
        f.T.forEach((t, i) => {
          for (const k of t) {
            Nv[k][0] += Nf[i][0];
            Nv[k][1] += Nf[i][1];
            Nv[k][2] += Nf[i][2];
          }
        });
      }
      const nz = q => {
        const l = Math.hypot(q[0], q[1], q[2]) || 1;
        return [q[0] / l, q[1] / l, q[2] / l];
      };
      if (Nv) {
        Nv = f.N || Nv.map(nz);
        /* le bord d'un ton est une courbe, pas un escalier : on adoucit les normales, pas la forme */ if (f.doux) {
          const V = (f.vois ??= (() => {
            const V = f.P.map(() => new Set());
            for (const t of f.T)
              for (let i = 0; i < 3; i++) {
                V[t[i]].add(t[(i + 1) % 3]);
                V[t[i]].add(t[(i + 2) % 3]);
              }
            return V.map(s => [...s]);
          })());
          for (let n = 0; n < f.doux; n++)
            Nv = Nv.map((q, i) => {
              let a = q[0],
                b = q[1],
                c = q[2];
              for (const j of V[i]) {
                a += Nv[j][0];
                b += Nv[j][1];
                c += Nv[j][2];
              }
              return nz([a, b, c]);
            });
        }
      }
      f.T.forEach((t, i) => {
        const nf = Nv ? null : nz(Nf[i]);
        /* une facette vue exactement par la tranche ne couvre rien : on la réduit à un point, sinon la carte peut lui inventer un pixel */
        const tranche = Math.abs(Nf[i][0] * vue[0] + Nf[i][1] * vue[1] + Nf[i][2] * vue[2]) < 1e-3;
        for (const j of t) {
          const k = tranche ? t[0] : j;
          met(
            f.P[k],
            Nv ? Nv[k] : nf,
            f.mats ? mats.indexOf(f.mats[i]) : mi,
            (f.part ? f.id + f.part[t[0]] : f.id) * (f.nu ? -1 : 1),
          );
        }
      });
    }
    return A;
  }
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  /* o : R la rotation de la vue (3x3, lignes), centre, echelle (pixels par unité), w h, tons {matière:[clair,moyen,ombre]}, soleil [x,y,z] vers la lumière, dans la vue */
  function dessiner(formes, o) {
    if (mort) return null;
    if (!gl) {
      init();
      if (mort) return null;
    }
    const ss = o.ss || 2,
      w = Math.round(o.w * ss),
      h = Math.round(o.h * ss);
    taille(w, h);
    /* seulement les matières qui servent : la carte graphique n'a que 44 places */
    const servies = new Set(formes.flatMap(f => [f.mat, ...(f.mats || [])]).concat(o.vide || [])),
      noms = Object.keys(o.tons).filter(k => servies.has(k)),
      prof = o.prof || 60,
      /* ce qui est sous un tissu ne fait pas d'ombre dessus : on le range à la fin, la passe d'ombre s'arrête avant */ dessus =
        formes.filter(f => !f.recul && !f.sansOmbre),
      A = sommets([...dessus, ...formes.filter(f => f.recul || f.sansOmbre)], noms, prof, o.R.slice(6)),
      n = A.length / 9,
      no = dessus.reduce((s, f) => s + f.T.length * 3, 0);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, A, gl.STREAM_DRAW);
    for (const [i, s, d] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 3, 24],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, s, gl.FLOAT, false, 36, d);
    }
    const R = o.R,
      c = o.centre || [0, 0, 0],
      k = o.echelle,
      mat = (M, sx, sy, sz, dx = 0, dy = 0) => {
        const t = [0, 1, 2].map(i => -(M[i * 3] * c[0] + M[i * 3 + 1] * c[1] + M[i * 3 + 2] * c[2]));
        return new Float32Array([
          M[0] * sx,
          M[3] * sy,
          -M[6] * sz,
          0,
          M[1] * sx,
          M[4] * sy,
          -M[7] * sz,
          0,
          M[2] * sx,
          M[5] * sy,
          -M[8] * sz,
          0,
          t[0] * sx + dx,
          t[1] * sy + dy,
          -t[2] * sz,
          1,
        ]);
      };
    const V = mat(R, (2 * k) / o.w, (2 * k) / o.h, 1 / prof, ((o.dx || 0) * 2) / o.w, ((o.dy || 0) * 2) / o.h);
    /* la lumière regarde la scène d'où elle est */
    const ray = o.rayon || 22,
      vers = Z => {
        const X = nz3(cr([0, 1, 0.01], Z)),
          Y = cr(Z, X),
          RL = [X, Y, Z].map(a => [0, 1, 2].map(j => a[0] * R[j] + a[1] * R[3 + j] + a[2] * R[6 + j])).flat();
        return mat(RL, 1 / ray, 1 / ray, 1 / prof);
      },
      L = nz3(o.soleil || [-0.5, 0.62, 0.6]),
      OL = vers(L),
      CI = o.ciel && nz3(o.ciel),
      OC = CI ? vers(CI) : OL;
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, OM, OM);
    gl.useProgram(P1.p);
    for (const [f, O] of CI
      ? [
          [fbs, OL],
          [fbs2, OC],
        ]
      : [[fbs, OL]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(P1.U.O, false, O);
      gl.drawArrays(gl.TRIANGLES, 0, no);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, w, h);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [0, 1, 0, 0]);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(P2.p);
    gl.uniformMatrix4fv(P2.U.V, false, V);
    gl.uniformMatrix4fv(P2.U.O, false, OL);
    gl.uniformMatrix4fv(P2.U.O2, false, OC);
    gl.uniform1f(P2.U.vide, o.vide ? noms.indexOf(o.vide) : -9);
    gl.uniform1f(P2.U.decal, o.decal || 0.16);
    gl.uniform1i(P2.U.deux, CI ? 1 : 0);
    gl.uniform3fv(P2.U.C, CI || L);
    gl.uniformMatrix3fv(P2.U.R, false, new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]));
    gl.uniform3fv(P2.U.T, new Float32Array(noms.flatMap(m => o.tons[m].flatMap(hex))));
    gl.uniform3fv(P2.U.L, L);
    gl.uniform2fv(P2.U.seuil, o.seuil || [0.38, -0.12]);
    gl.uniform4fv(P2.U.feu, o.feu ? [...o.feu, 1] : [0, 0, 0, 0]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, TX.s);
    gl.uniform1i(P2.U.sh, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, TX.s2);
    gl.uniform1i(P2.U.sh2, 1);
    gl.drawArrays(gl.TRIANGLES, 0, n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P3.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, TX.c);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, TX.i);
    gl.uniform1i(P3.U.C, 0);
    gl.uniform1i(P3.U.I, 1);
    gl.uniform2f(P3.U.px, 1 / w, 1 / h);
    gl.uniform1f(P3.U.trait, (o.trait || 1.1) * ss);
    gl.uniform1f(P3.U.bord, (o.bord || 0) * ss);
    gl.uniform1f(P3.U.chair, o.chair ?? -9);
    gl.uniform3fv(P3.U.encre, hex('#110022'));
    plein();
    return cv;
  }
  let vq = null;
  const plein = () => {
    if (!vq) {
      vq = gl.createVertexArray();
      gl.bindVertexArray(vq);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    }
    gl.bindVertexArray(vq);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    nz3 = p => {
      const l = Math.hypot(...p) || 1;
      return p.map(x => x / l);
    };
  return {
    dessiner,
    get mort() {
      return mort;
    },
  };
})();
