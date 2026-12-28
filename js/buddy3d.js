/*
 * BUDDY 3D — "Bé Trâu", the water buffalo companion, built in code with
 * three.js (assets/lib, MIT). No model file, so it works from file://.
 *
 * Buddy3D.mount(box)   moves the one buffalo into `box`; loads three.js on first
 *                      use. Resolves to false when the device cannot show 3D.
 * Buddy3D.react(mood)  "happy" | "think" | "wave" | "celebrate"
 * Dragging sideways turns it; it faces the child again after a moment.
 */
const Buddy3D = (() => {
  const SECONDS = { happy: 1.5, think: 1.5, wave: 1.5, celebrate: 2.6 };
  const STAND_Y = 1.3, ARM_REST = .45;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loading, buffalo, action = null;
  let turn = 0, dragX = null, dragged = 0, releasedAt = 0;

  function load() {
    return loading ??= new Promise(resolve => {
      const s = document.createElement('script');
      s.src = 'assets/lib/three.min.js';
      s.onload = () => resolve(Boolean(window.THREE));
      s.onerror = () => resolve(false);
      document.head.append(s);
    });
  }

  function wireDrag(canvas) {
    canvas.onpointerdown = e => { dragX = e.clientX; dragged = 0; canvas.setPointerCapture(e.pointerId); };
    canvas.onpointermove = e => {
      if (dragX === null) return;
      turn += (e.clientX - dragX) * .025;
      dragged += Math.abs(e.clientX - dragX);
      dragX = e.clientX;
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      dragX = null;
      releasedAt = performance.now();
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));   // come back the short way
    };
    canvas.addEventListener('click', e => { if (dragged > 6) e.stopPropagation(); });
  }

  /** A tube that gets thinner towards its end. */
  function horn(points, radius) {
    const steps = 28, sides = 14, curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(curve, steps, radius, sides), pos = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i <= steps; i++) {
      const middle = curve.getPointAt(i / steps), size = 1 - .93 * (i / steps) ** 1.4;
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j;
        v.fromBufferAttribute(pos, k).sub(middle).multiplyScalar(size).add(middle);
        pos.setXYZ(k, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    return g;
  }

  function build() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
    camera.position.set(0, 2.05, 7);
    camera.lookAt(0, 1.95, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c7b0, 1.9));
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(3, 5, 5);
    scene.add(sun);

    const paint = (color, roughness = .6) => new THREE.MeshStandardMaterial({ color, roughness });
    const hide = paint(0x77707f), light = paint(0xd9c3bd), dark = paint(0x2f2830, .35), pink = paint(0xf29aa8);
    const white = paint(0xffffff, .2), straw = paint(0xf3dfa8), strawLine = paint(0xcfae68), red = paint(0xe5484d), hornColor = paint(0x4b4148, .4);
    const add = (parent, geometry, material, x, y, z, sx = 1, sy = sx, sz = sx) => {
      const m = new THREE.Mesh(geometry, material);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      parent.add(m);
      return m;
    };
    const pivot = (parent, x, y, z) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    };
    const ball = new THREE.SphereGeometry(1, 32, 22), sides = [-1, 1];

    const shadow = add(scene, new THREE.CircleGeometry(.75, 32),
      new THREE.MeshBasicMaterial({ color: 0x17375e, transparent: true, opacity: .18 }), 0, .2, 0);
    shadow.rotation.x = -Math.PI / 2;

    const root = pivot(scene, 0, STAND_Y, 0);
    add(root, ball, hide, 0, -.4, 0, .62, .64, .55);
    add(root, ball, light, 0, -.42, .2, .42, .47, .4);
    const scarf = add(root, new THREE.TorusGeometry(.4, .1, 12, 32), red, 0, .08, .04);
    scarf.rotation.x = Math.PI / 2;

    const head = pivot(root, 0, .75, .05);
    add(head, ball, hide, 0, 0, 0, .8, .72, .7);
    add(head, ball, light, 0, -.3, .5, .5, .34, .36);
    sides.forEach(s => add(head, ball, dark, s * .18, -.2, .83, .06, .045, .03));
    add(head, new THREE.TorusGeometry(.14, .026, 10, 24, Math.PI), dark, 0, -.36, .84).rotation.z = Math.PI;
    sides.forEach(s => add(head, ball, pink, s * .56, -.14, .5, .12, .09, .06));
    const eyes = sides.map(s => {
      const eye = pivot(head, s * .33, .14, .6);
      add(eye, ball, dark, 0, 0, 0, .15, .18, .09);
      add(eye, ball, white, .05, .07, .08, .05);
      return eye;
    });
    const ears = sides.map(s => {
      const ear = pivot(head, s * .7, .06, -.02);
      add(ear, ball, hide, s * .26, 0, 0, .3, .15, .08);
      add(ear, ball, pink, s * .27, 0, .05, .2, .08, .05);
      return ear;
    });
    sides.forEach(s => add(head, horn([[s * .4, .42, 0], [s * .85, .5, -.04], [s * 1.2, .82, -.06], [s * 1.18, 1.22, -.02], [s * .9, 1.42, .04]], .17), hornColor, 0, 0, 0));

    // Non la, the Vietnamese conical hat
    const hat = pivot(head, 0, .66, 0);
    hat.rotation.set(-.08, 0, -.07);
    add(hat, new THREE.ConeGeometry(.66, .5, 40), straw, 0, .25, 0);
    [.2, .4, .6, .8].forEach(t => {
      add(hat, new THREE.TorusGeometry(.66 * (1 - t) + .004, .009, 6, 40), strawLine, 0, .5 * t, 0).rotation.x = Math.PI / 2;
    });

    const arms = sides.map(s => {
      const arm = pivot(root, s * .5, -.14, .12);
      add(arm, new THREE.CapsuleGeometry(.12, .26, 6, 14), hide, 0, -.2, 0);
      add(arm, new THREE.CylinderGeometry(.12, .14, .15, 18), dark, 0, -.44, 0);
      return arm;
    });
    sides.forEach(s => {
      add(root, new THREE.CapsuleGeometry(.15, .12, 6, 14), hide, s * .27, -.88, .04);
      add(root, new THREE.CylinderGeometry(.15, .18, .15, 18), dark, s * .27, -1.03, .06);
    });
    const tail = pivot(root, 0, -.5, -.5);
    const tailPath = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(.25, .05, -.3), new THREE.Vector3(.5, -.3, -.3));
    add(tail, new THREE.TubeGeometry(tailPath, 14, .04, 8), hide, 0, 0, 0);
    add(tail, ball, dark, .52, -.36, -.3, .09, .14, .09);

    return { renderer, scene, camera, shadow, root, head, eyes, ears, arms, tail, start: performance.now(), w: 0, h: 0 };
  }

  /** t = seconds for the idle motion; p = progress 0..1 of the running reaction. */
  function pose(t, name, p) {
    const { root, head, eyes, ears, arms, tail, shadow } = buffalo, swell = Math.sin(p * Math.PI);
    const ease = p * p * (3 - 2 * p);
    let jump = 0, spin = 0, tilt = Math.sin(t * 1.3) * .04, nod = 0, left = ARM_REST, right = ARM_REST, reachL = 0, reachR = 0, droop = 0;
    if (name === 'happy' || name === 'celebrate') {
      const big = name === 'celebrate', up = Math.min(1, swell * 2);
      jump = big ? Math.abs(Math.sin(p * Math.PI * 2)) * .4 : swell * .35;
      spin = ease * Math.PI * (big ? 4 : 2);
      left = right = ARM_REST + up * 1.9;
      reachL = reachR = -up * .5;
    } else if (name === 'think') {
      tilt = swell * .3;
      nod = swell * .12;
      droop = swell * .5;
      right = ARM_REST - swell * .6;
      reachR = -swell * 1.9;            // hoof to the chin
    } else if (name === 'wave') {
      right = ARM_REST + swell * 1.9 + Math.sin(t * 14) * .3 * swell;
      reachR = -swell * .5;
      tilt = -swell * .12;
    }
    root.position.y = STAND_Y + jump;
    root.scale.y = 1 + Math.sin(t * 2.2) * .012;     // breathing
    root.rotation.y = -.18 + turn + spin;
    shadow.scale.setScalar(1 - jump * .6);
    head.rotation.set(nod, 0, tilt);
    arms[0].rotation.set(reachL, 0, -left);
    arms[1].rotation.set(reachR, 0, right);
    tail.rotation.z = Math.sin(t * 2.6) * .3;
    ears.forEach((ear, i) => {
      const s = i ? 1 : -1, flick = (t + i * 1.7) % 4 < .3 ? Math.sin(t * 40) * .25 : 0;
      ear.rotation.z = -s * (.15 + droop) + flick;
    });
    eyes.forEach(e => { e.scale.y = t % 3.2 < .12 ? .1 : 1; });
  }

  function frame() {
    requestAnimationFrame(frame);
    const b = buffalo, canvas = b.renderer.domElement, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;               // not on this screen
    if (w !== b.w || h !== b.h) {
      b.w = w;
      b.h = h;
      b.renderer.setSize(w, h, false);
      b.camera.aspect = w / h;
      b.camera.updateProjectionMatrix();
    }
    const now = performance.now(), t = (now - b.start) / 1000;
    let p = 0;
    if (action) {
      p = (now - action.at) / 1000 / SECONDS[action.name];
      if (p >= 1) action = null;
    }
    if (dragX === null && turn && now - releasedAt > 1200) turn = Math.abs(turn) < .01 ? 0 : turn * .9;
    pose(calm && !action ? .5 : t, action?.name, p);
    b.renderer.render(b.scene, b.camera);
  }

  async function mount(box) {
    if (!await load()) return false;
    if (!buffalo) {
      try { buffalo = build(); } catch { loading = Promise.resolve(false); return false; }   // no WebGL
      wireDrag(buffalo.renderer.domElement);
      requestAnimationFrame(frame);
    }
    box.append(buffalo.renderer.domElement);
    return true;
  }
  function react(name) {
    if (buffalo) action = SECONDS[name] ? { name, at: performance.now() } : null;
  }
  return { mount, react };
})();
