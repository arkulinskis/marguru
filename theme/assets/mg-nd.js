/* mg-nd.js: the workbench (New Dawn, 2026-12-26). The eight stages of a playbook as eight objects on one bench. Under each
   object lie its prompts as sheets of paper: lime = done, white = still to do. The object of this week's one thing is
   lifted off its stack. Drawn with ND.stage (nd-stage.js, three.js r158); the eight buttons next to it (Python) do the
   same thing as a click on an object, and the .nd-still markup inside the element is the version without WebGL.

     MGBench.show(el, json, onPick)   first call builds it, later calls move things.
                                      json = {stages: [{id, done, total}], lift: stage id or ''} ; onPick(stage id) */
(function () {
  'use strict';
  if (window.MGBench) return;
  var IDS = ['strategy', 'maps', 'site', 'seo', 'gads', 'social', 'content', 'measure'];
  var INK = 0x111111, BLUE = 0x0057FF, LIME = 0xC7FF4A, WHITE = 0xFFFFFF, PALE = 0xBFD6FF, STEP = 0.085;

  function build(ctx, S) {
    var T = ctx.THREE, scene = ctx.scene, small = ctx.small, objs = {}, seg = small ? 20 : 32;
    var ramp = new T.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1);
    ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
    var mats = {};
    function mat(c) { return mats[c] || (mats[c] = new T.MeshToonMaterial({ color: c, gradientMap: ramp })); }
    var line = new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), rim = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });

    function rbox(w, h, d, r) {                        // rounded slab, w x h across, d thick, soft edges
      var b = Math.min(0.03, d / 3), s = new T.Shape(), x = -w / 2 + b, y = -h / 2 + b, X = w / 2 - b, Y = h / 2 - b; r = Math.max(0.01, r - b);
      s.moveTo(x + r, y); s.lineTo(X - r, y); s.quadraticCurveTo(X, y, X, y + r); s.lineTo(X, Y - r); s.quadraticCurveTo(X, Y, X - r, Y);
      s.lineTo(x + r, Y); s.quadraticCurveTo(x, Y, x, Y - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      var g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6 });
      g.center(); return g;
    }
    function hull(geo, t) {                            // the ink outline: the same shape, a little bigger, seen from inside
      geo.computeBoundingBox(); var b = geo.boundingBox, c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3());
      var g = geo.clone(); g.translate(-c.x, -c.y, -c.z); g.scale(1 + 2 * t / s.x, 1 + 2 * t / s.y, 1 + 2 * t / s.z); g.translate(c.x, c.y, c.z); return g;
    }
    function part(group, geo, color, pos, rot, t) {
      var m = new T.Mesh(geo, mat(color)); m.position.set(pos[0], pos[1], pos[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
      if (t !== 0) { var o = new T.Mesh(t === 'n' ? fat(geo, 0.035) : hull(geo, t || 0.035), line); m.add(o); }
      group.add(m); return m;
    }
    function fat(geo, t) { var g = geo.clone(), p = g.attributes.position, n = g.attributes.normal; for (var i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t); return g; }
    function cyl(a, b, h, s) { return new T.CylinderGeometry(a, b, h, s || seg); }
    function lathe(pts, soft) { var v = pts.map(function (p) { return new T.Vector2(p[0], p[1]); }); if (soft) v = new T.SplineCurve(v).getPoints(28).map(function (p) { p.x = Math.max(0.001, p.x); return p; }); return new T.LatheGeometry(v, seg); }

    var MAKE = {
      strategy: function (g) {                         // a light bulb
        part(g, lathe([[0.001, 1.34], [0.2, 1.31], [0.37, 1.18], [0.45, 0.98], [0.42, 0.77], [0.3, 0.6], [0.21, 0.47], [0.2, 0.4], [0.001, 0.4]].reverse(), true), LIME, [0, 0, 0], null, 0.04);
        part(g, cyl(0.21, 0.19, 0.26), WHITE, [0, 0.27, 0]); part(g, cyl(0.12, 0.07, 0.1), INK, [0, 0.08, 0], null, 0);
        part(g, new T.TorusGeometry(0.2, 0.025, 6, seg), INK, [0, 0.27, 0], [Math.PI / 2, 0, 0], 0);
      },
      maps: function (g) {                             // a map pin
        part(g, lathe([[0.001, 0], [0.09, 0.14], [0.3, 0.55], [0.43, 0.82], [0.45, 0.98], [0.39, 1.2], [0.22, 1.36], [0.001, 1.4]], true), BLUE, [0, 0, 0], null, 0.04);
        part(g, cyl(0.2, 0.2, 0.08), WHITE, [0, 0.95, 0.43], [Math.PI / 2, 0, 0]);
      },
      site: function (g) {                             // a web page with one button
        part(g, rbox(1.3, 0.98, 0.14, 0.08), WHITE, [0, 0.62, 0]); part(g, rbox(1.3, 0.2, 0.17, 0.08), BLUE, [0, 1.01, 0], null, 0);
        part(g, rbox(0.8, 0.09, 0.05, 0.03), INK, [-0.14, 0.74, 0.09], null, 0); part(g, rbox(0.55, 0.09, 0.05, 0.03), PALE, [-0.265, 0.57, 0.09], null, 0);
        part(g, rbox(0.46, 0.2, 0.08, 0.06), LIME, [-0.3, 0.33, 0.1], null, 0.025);
      },
      seo: function (g) {                              // a magnifying glass
        var h = new T.Group(); h.rotation.z = 0.72; h.position.set(0.08, 0.86, 0); g.add(h);
        part(h, new T.TorusGeometry(0.37, 0.085, 10, seg), BLUE, [0, 0, 0], null, 'n'); part(h, cyl(0.33, 0.33, 0.04), PALE, [0, 0, 0], [Math.PI / 2, 0, 0], 0);
        part(h, cyl(0.09, 0.105, 0.56, 14), LIME, [0, -0.74, 0]);
      },
      gads: function (g) {                             // a target
        [[0.62, 0.12, BLUE, 0], [0.44, 0.12, WHITE, 0.05], [0.25, 0.12, LIME, 0.1]].forEach(function (r, i) { part(g, cyl(r[0], r[0], r[1]), r[2], [0, 0.68, r[3]], [Math.PI / 2, 0, 0], i ? 0.022 : 0.04); });
        part(g, cyl(0.03, 0.03, 0.6, 8), INK, [0.18, 0.86, 0.4], [1.05, 0, -0.5], 0);
      },
      social: function (g) {                           // a megaphone
        var h = new T.Group(); h.rotation.z = -1.15; h.position.set(-0.32, 0.55, 0); g.add(h);
        part(h, lathe([[0.001, 0], [0.16, 0], [0.18, 0.3], [0.46, 0.92], [0.49, 0.95], [0.001, 0.86]]), LIME, [0, 0, 0], null, 0.04);
        part(h, cyl(0.17, 0.17, 0.16), BLUE, [0, -0.05, 0]); part(h, rbox(0.12, 0.4, 0.12, 0.05), INK, [0.22, 0.2, 0], [0, 0, 1.15], 0);
      },
      content: function (g) {                          // an envelope
        part(g, rbox(1.26, 0.86, 0.14, 0.07), WHITE, [0, 0.55, 0]);
        var s = new T.Shape(); s.moveTo(-0.6, 0.38); s.lineTo(0.6, 0.38); s.lineTo(0, -0.12); s.lineTo(-0.6, 0.38);
        part(g, new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), LIME, [0, 0.57, 0.07], null, 0.028); part(g, cyl(0.1, 0.1, 0.07), BLUE, [0, 0.47, 0.14], [Math.PI / 2, 0, 0], 0.02);
      },
      measure: function (g) {                          // a bar chart
        [[0.42, WHITE, -0.42], [0.8, BLUE, 0], [1.2, LIME, 0.42]].forEach(function (b) { part(g, rbox(0.32, b[0], 0.32, 0.05), b[1], [b[2], b[0] / 2 + 0.03, 0]); });
      }
    };

    // the bench: a cobalt slab with eight white pads and a hard shadow
    var W = 8.1, D = 5.1, bench = new T.Group(); scene.add(bench);
    var slabG = rbox(W, D, 0.42, 0.4); slabG.rotateX(-Math.PI / 2);
    var slab = new T.Mesh(slabG, mat(BLUE)), slabO = new T.Mesh(hull(slabG, 0.06), rim); slab.position.y = slabO.position.y = -0.22; bench.add(slab, slabO);
    var shade = new T.Mesh(new T.ShapeGeometry(new T.Shape()), new T.MeshBasicMaterial({ color: INK })); shade.geometry = rbox(W + 0.1, D + 0.1, 0.06, 0.4); shade.geometry.rotateX(-Math.PI / 2);
    shade.position.set(0.26, -0.62, 0.3); bench.add(shade);
    var padG = rbox(1.66, 2.1, 0.08, 0.16); padG.rotateX(-Math.PI / 2);
    var pads = new T.InstancedMesh(padG, new T.MeshToonMaterial({ color: WHITE, gradientMap: ramp }), 8), padsO = new T.InstancedMesh(hull(padG, 0.035), line, 8);
    var MAX = 60, sheetG = rbox(1.24, 1.32, 0.055, 0.05); sheetG.rotateX(-Math.PI / 2);
    var sheets = new T.InstancedMesh(sheetG, new T.MeshToonMaterial({ color: WHITE, gradientMap: ramp }), MAX), sheetsO = new T.InstancedMesh(hull(sheetG, 0.018), line, MAX);
    [pads, padsO, sheets, sheetsO].forEach(function (m) { m.frustumCulled = false; bench.add(m); });
    var M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), ONE = new T.Vector3(1, 1, 1), P = new T.Vector3(), white = new T.Color(WHITE), lime = new T.Color(LIME), pale = new T.Color(0xE3ECFF);

    IDS.forEach(function (id, i) {
      var g = new T.Group(), x = (i % 4 - 1.5) * 1.9, z = (i < 4 ? -1 : 1) * 1.2;
      MAKE[id](g); g.scale.setScalar(0.86); bench.add(g);
      M.makeTranslation(x, 0.04, z); pads.setMatrixAt(i, M); padsO.setMatrixAt(i, M);
      var hit = new T.Mesh(new T.BoxGeometry(1.7, 1.9, 1.85), new T.MeshBasicMaterial({ visible: false })); hit.position.set(x, 0.95, z); hit.userData.stage = id; bench.add(hit); ctx.pickables.push(hit);
      // the stage's number, painted on its pad
      var c = document.createElement('canvas'); c.width = c.height = 64; var k = c.getContext('2d'); k.fillStyle = '#111'; k.beginPath(); k.arc(32, 32, 31, 0, 7); k.fill();
      k.fillStyle = '#fff'; k.font = '700 40px "Space Grotesk", Arial, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(String(i + 1), 32, 35);
      var tag = new T.Mesh(new T.CircleGeometry(0.17, 24), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); tag.rotation.x = -Math.PI / 2; tag.position.set(x - 0.6, 0.095, z + 0.82); tag.material.map.colorSpace = T.SRGBColorSpace; bench.add(tag);
      objs[id] = { g: g, x: x, z: z, y: 0.1, i: i, up: 0, top: 0.1 };
    });
    padsO.instanceMatrix.needsUpdate = pads.instanceMatrix.needsUpdate = true;

    scene.add(new T.AmbientLight(0xffffff, 0.75));
    var key = new T.DirectionalLight(0xffffff, 2.1); key.position.set(-4, 8, 5); scene.add(key);
    var side = new T.DirectionalLight(0xdfe8ff, 0.7); side.position.set(6, 3, 2); scene.add(side);

    function apply() {
      var n = 0;
      S.data.stages.forEach(function (s) {
        var o = objs[s.id]; if (!o) return;
        var total = Math.min(8, s.total), done = Math.min(total, s.done);
        for (var j = 0; j < total && n < MAX; j++, n++) {
          E.set(0, ((o.i * 7 + j * 5) % 9 - 4) * 0.022, 0); Q.setFromEuler(E); P.set(o.x + ((j * 3 + o.i) % 5 - 2) * 0.012, 0.115 + j * STEP, o.z - 0.08);
          M.compose(P, Q, ONE); sheets.setMatrixAt(n, M); sheetsO.setMatrixAt(n, M); sheets.setColorAt(n, j < done ? lime : white);
        }
        o.top = 0.1 + total * STEP;
        pads.setColorAt(o.i, s.id === S.data.lift ? lime : s.total ? white : pale);
      });
      sheets.count = sheetsO.count = n; sheets.instanceMatrix.needsUpdate = sheetsO.instanceMatrix.needsUpdate = true;
      if (sheets.instanceColor) sheets.instanceColor.needsUpdate = true; pads.instanceColor.needsUpdate = true;
      if (ctx.still) pose(1, 0);
    }
    function pose(k, t) {
      IDS.forEach(function (id) {
        var o = objs[id], on = id === S.data.lift; o.up += ((on ? 1 : 0) - o.up) * k;
        o.g.position.set(o.x, o.top + 0.02 + o.up * (0.62 + Math.sin(t * 1.7) * 0.05), o.z - 0.08 + o.up * 0.12);
        o.g.rotation.y = -0.14 + o.up * Math.sin(t * 0.9) * 0.32; o.g.scale.setScalar(0.86 + o.up * 0.2);
      });
    }
    function tint() {
      var dark = getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim().toLowerCase() === '#0b1126';
      rim.color.set(dark ? 0xE8F0FF : INK); shade.material.color.set(dark ? 0x05080F : INK);
    }
    tint(); apply(); pose(1, 0);
    S.apply = apply; S.tint = tint;
    var seen = new MutationObserver(function () { tint(); if (S.h) S.h.redraw(); });
    seen.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    var mq = matchMedia('(prefers-color-scheme: dark)'), onMq = function () { tint(); if (S.h) S.h.redraw(); }; mq.addEventListener('change', onMq);
    return {
      frame: function (t, dt) { if (!ctx.still) pose(1 - Math.exp(-dt * 6), t); },
      pick: function (o) { if (o && o.userData.stage && S.pick) S.pick(o.userData.stage); },
      resize: function (w, h) {                        // the whole bench fits, whatever the shape of the box
        var a = w / h, dist = Math.max(12.4, 18.2 / a); ctx.camera.position.set(1.5, dist * 0.78, dist * 0.8); ctx.camera.lookAt(0.08, 0.42, 0.05);
      },
      dispose: function () { seen.disconnect(); mq.removeEventListener('change', onMq); S.apply = S.tint = null; ramp.dispose(); }
    };
  }

  window.MGBench = {
    show: function (el, json, onPick) {
      var S = el.__mgb || (el.__mgb = {}); S.data = JSON.parse(json); if (onPick) S.pick = onPick;
      if (!el.querySelector('.nd-still')) {
        var still = document.createElement('div'), IC = ['bulb', 'pin', 'globe', 'search', 'target', 'megaphone', 'mail', 'chart'];
        still.className = 'nd-still mgp-stillgrid'; still.setAttribute('aria-hidden', 'true');
        still.innerHTML = IC.map(function (i) { return '<span class="mgp-tile"><i class="ic ic-' + i + '"></i></span>'; }).join('');
        el.appendChild(still); el.classList.add('nd-stage');
      }
      el.querySelectorAll('.mgp-tile').forEach(function (t, i) { var s = S.data.stages[i]; if (!s) return; t.classList.toggle('up', s.id === S.data.lift); });
      if (S.h && !el.__nd) { S.h = null; S.apply = null; }
      if (!S.h && window.ND) S.h = window.ND.stage(el, { fov: 30, camera: [1.5, 8.4, 9.8], look: [0.08, 0.3, 0.12], build: function (ctx) { return build(ctx, S); } });
      else if (S.apply) { S.apply(); if (S.h) S.h.redraw(); }
    }
  };
})();
