// Mode haute qualité, pour le rendu sur GPU (RunPod) : activé par ?hq=1 (render3d.js --hq).
// - reflets doux d'une lumière d'ambiance (très faible : plus forte, elle efface les ombres du soleil) ;
// - occlusion ambiante (GTAO) : ombres douces dans les coins, sous les personnages, entre les blocs ;
// - ombres plus fines (carte 4096) ;
// - sur-échantillonnage ×2 (rendu en 2160x3840, réduit en 1080x1920 : bords lisses, détails nets) ;
// - couleurs un peu plus vives.
// Sans GPU (SwiftShader, sur le serveur), c'est plusieurs fois plus lent : le rendu normal reste celui de world.js.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const SS = 2;                                      // sur-échantillonnage
const AMBIANCE = 0.04;                             // force de la lumière d'ambiance (reflets doux ; plus fort, elle efface les ombres)
const HEMI = 1.0;                                  // la lumière du ciel ne change pas
const AO = { radius: 3.0, distanceExponent: 1.2, thickness: 3.0, scale: 1.3, samples: 16 };
const AO_DEBRUIT = { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 16 };
const AO_FORCE = 1.0;
const COULEURS = 'saturate(1.05) contrast(1.05)';         // les couleurs sont déjà ravivées par world.js (theme.vif) depuis le 19/11

export function activer(WD) {
  const { renderer, scene, camera, sun, W, H } = WD;
  const w = W * SS, h = H * SS;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; pmrem.dispose();
  scene.environmentIntensity = AMBIANCE;
  sun.shadow.mapSize.set(4096, 4096);
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }

  const cible = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, cible);
  composer.setPixelRatio(1); composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, w, h);
  ao.updateGtaoMaterial(AO); ao.updatePdMaterial(AO_DEBRUIT); ao.blendIntensity = AO_FORCE;
  // Le transparent (chiffres flottants, sprites, visages dessinés) ne fait pas d'ombre : sinon son rectangle entier entre dans
  // l'occlusion et devient un rectangle noir au-dessus des têtes (vu le 17/11 sur les niveaux de « Coincé au niveau 1 »).
  ao.overrideVisibility = function () {
    const cache = this._visibilityCache;
    this.scene.traverse(o => {
      cache.set(o, o.visible); const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (o.isPoints || o.isLine || o.isSprite || m?.transparent) o.visible = false;
    });
  };
  composer.addPass(ao);
  composer.addPass(new OutputPass());
  WD.setQuality({ render: () => composer.render(), ss: SS, grade: COULEURS, hemi: HEMI });
}
// Essayé et retiré (17/11) : la lueur (UnrealBloomPass) voilait toute l'image et éclaircissait les ombres ;
// une lumière d'ambiance plus forte (0,15 à 0,45) aussi.
