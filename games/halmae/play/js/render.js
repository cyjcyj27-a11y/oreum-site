// 그리기 바탕: 렌더러·장면·빛·하늘·카메라. 그림자 빛은 해 하나.
(function () {
  const R = (window.RND = {});
  R.init = function (canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    R.prBase = Math.min(window.devicePixelRatio || 1, 1.5);
    r.setPixelRatio(R.prBase);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    R.renderer = r;
    const s = (R.scene = new THREE.Scene());
    R.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 220);
    const skyG = new THREE.SphereGeometry(180, 32, 16);
    const skyM = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#86b9e0') }, mid: { value: new THREE.Color('#fde6c0') }, bot: { value: new THREE.Color('#d9c9a0') } },
      vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vp; void main(){ float h = normalize(vp).y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h*1.5,0.0,1.0),0.8)) : mix(mid, bot, clamp(-h*4.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); }',
    });
    R.sky = new THREE.Mesh(skyG, skyM); R.sky.renderOrder = -1; s.add(R.sky);
    s.fog = new THREE.Fog('#f2dcb6', 38, 120);
    R.hemi = new THREE.HemisphereLight('#fff1dc', '#8a6e52', 1.15); s.add(R.hemi);
    const sun = (R.sun = new THREE.DirectionalLight('#fff0d4', 2.3));
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 90;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    s.add(sun); s.add(sun.target);
    R.sunDir = new THREE.Vector3(-0.45, 0.82, 0.38).normalize();
    const fill = new THREE.DirectionalLight('#d6e2ff', 0.5); fill.position.set(10, 6, -12); s.add(fill);
    R.resize();
    window.addEventListener('resize', R.resize);
    return R;
  };
  R.setLow = function (low) {
    R.low = low;
    R.renderer.setPixelRatio(low ? Math.min(R.prBase, 1) * 0.85 : R.prBase);
    R.sun.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
    if (R.sun.shadow.map) { R.sun.shadow.map.dispose(); R.sun.shadow.map = null; }
    R.resize();
  };
  R.resize = function () {
    const w = window.innerWidth, h = window.innerHeight;
    R.renderer.setSize(w, h, false);
    R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
  };
  R.follow = function (p) {
    R.sun.position.set(p.x + R.sunDir.x * 40, p.y + R.sunDir.y * 40, p.z + R.sunDir.z * 40);
    R.sun.target.position.set(p.x, p.y, p.z);
    R.sky.position.set(p.x, 0, p.z);
  };
  R.render = function () { R.renderer.render(R.scene, R.camera); };
  R.shot = function (name) {
    R.render();
    const d = R.renderer.domElement.toDataURL('image/png');
    return fetch('/save?name=' + encodeURIComponent(name || 'shot.png'), { method: 'POST', body: d }).then((r) => r.text());
  };
})();
