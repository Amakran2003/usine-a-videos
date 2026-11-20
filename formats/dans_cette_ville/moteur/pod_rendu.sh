#!/bin/bash
# Dans le pod RunPod (lancé par commun/gpu.py, image mcr.microsoft.com/playwright) : installe les pilotes graphiques et ffmpeg,
# vérifie que Chromium dessine sur le GPU NVIDIA, puis rend la vidéo en haute qualité dans /work/sortie.mp4.
# Usage : pod_rendu.sh <dossier_video> <morceaux_paralleles> [de_s] [a_s]
# État dans /work/etat (lu par gpu.py) : installation → gpu → rendu → fini, ou « erreur : … ». Journaux : /work/*.log
V="$1"; MORCEAUX="${2:-2}"; DE="${3:-}"; A="${4:-}"
etat() { echo "$*" > /work/etat; }
echec() { etat "erreur : $*"; exit 1; }
cd /work/ville || echec "dossier /work/ville absent"

etat installation
export DEBIAN_FRONTEND=noninteractive
{ apt-get update -q && apt-get install -y -q --no-install-recommends \
    libvulkan1 vulkan-tools libegl1 libgl1 libgles2 libglvnd0 libglx0 libopengl0 ffmpeg; } > /work/apt.log 2>&1 \
  || echec "installation des paquets (apt.log)"
{ npm init -y && npm install --no-audit --no-fund playwright@1.65.1; } > /work/npm.log 2>&1 || echec "installation de Playwright (npm.log)"

# pilotes NVIDIA montés par RunPod (NVIDIA_DRIVER_CAPABILITIES=all) : on force leur choix, sinon Chromium peut prendre le rendu logiciel
for f in /etc/vulkan/icd.d/nvidia_icd.json /usr/share/vulkan/icd.d/nvidia_icd.json; do [ -f "$f" ] && export VK_ICD_FILENAMES="$f" && break; done
[ -f /usr/share/glvnd/egl_vendor.d/10_nvidia.json ] && export __EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/10_nvidia.json
export __GLX_VENDOR_LIBRARY_NAME=nvidia

etat gpu
{ nvidia-smi -L; vulkaninfo --summary; ls -l /etc/vulkan/icd.d /usr/share/vulkan/icd.d /usr/share/glvnd/egl_vendor.d; } > /work/diag.log 2>&1
node formats/dans_cette_ville/moteur/gpu_sonde.js > /work/gpu.json 2> /work/sonde.log || echec "Chromium ne dessine pas sur le GPU (sonde.log)"
VILLE_GPU_ARGS="$(node -e 'process.stdout.write(JSON.stringify(require("/work/gpu.json").args))')"; export VILLE_GPU_ARGS

etat rendu
EXTRA=(); [ -n "$DE" ] && EXTRA+=(--from "$DE"); [ -n "$A" ] && EXTRA+=(--to "$A")
node formats/dans_cette_ville/moteur/render3d.js "$V" --gpu --hq --workers "$MORCEAUX" --out /work/sortie.mp4 "${EXTRA[@]}" > /work/rendu.log 2>&1 \
  || echec "rendu (rendu.log)"
sha256sum /work/sortie.mp4 | cut -d' ' -f1 > /work/sortie.sha256
etat fini
