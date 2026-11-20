// Dans le pod RunPod (pod_rendu.sh) : trouve les options de Chromium qui dessinent WebGL sur la carte NVIDIA, pas en logiciel.
// Sortie : {"args": [...], "gpu": "ANGLE (NVIDIA, Vulkan …)"} ; code 1 si aucune ne marche (le détail de chaque essai est sur stderr).
// Les réglages essayés en premier sont ceux vérifiés par d'autres sur RunPod (ANGLE sur Vulkan, sans écran).
const { chromium } = require('playwright');

const BASE = ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-gpu', '--enable-gpu-rasterization', '--disable-dev-shm-usage'];
const ESSAIS = [
  ['--use-angle=vulkan', '--enable-features=Vulkan', '--use-vulkan', '--disable-vulkan-surface'],
  ['--use-gl=angle', '--use-angle=gl-egl'],
  ['--use-gl=egl'],
];
const LOGICIEL = /swiftshader|llvmpipe|lavapipe|software/i;

function carte() {
  const g = document.createElement('canvas').getContext('webgl2');
  if (!g) return 'PAS DE WEBGL2';
  const d = g.getExtension('WEBGL_debug_renderer_info');
  return String(d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
}

(async () => {
  for (const e of ESSAIS) {
    const args = [...BASE, ...e]; let b = null;
    try {
      b = await chromium.launch({ channel: 'chromium', args });
      const gpu = await (await b.newPage()).evaluate(carte);
      console.error(`${e.join(' ')} -> ${gpu}`);
      if (/nvidia/i.test(gpu) && !LOGICIEL.test(gpu)) { console.log(JSON.stringify({ args, gpu })); await b.close(); process.exit(0); }
    } catch (err) {
      console.error(`${e.join(' ')} -> ${String(err.message || err).split('\n')[0]}`);
    } finally {
      if (b) await b.close().catch(() => {});
    }
  }
  process.exit(1);
})();
