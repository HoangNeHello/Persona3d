<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { SplitNode } from "three/webgpu";

const props = defineProps({
  talking: Boolean,
  wordCount: Number,
});

const canvasRef = ref(null);
const actionRef = ref(null);
const modelRef = ref(null);

let animFrameId;
let rendererInstance;

onMounted(() => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f19);

  const w = canvasRef.value.clientWidth;
  const h = canvasRef.value.clientHeight;

  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 1.5, 3);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  rendererInstance = renderer;
  canvasRef.value.appendChild(renderer.domElement);

  // Orbit: drag to rotate, scroll to zoom, no panning
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 1.5;
  controls.maxDistance = 6;
  controls.target.set(0, 1, 0);
  controls.update();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(2, 4, 2);
  scene.add(dirLight);

  const loader = new GLTFLoader();
  let mixer;
  let modelMeshes = [];

  // Add motion to the bones
  let spineBone, headBone;
  let breath = 0; // For the spine
  let headTurn = 0; // For the head

  // Nodding animation
  let nod = 0; // Offset currently applied to the head
  let nodStrength = 0; // Jumps to 1 on each word, then fades
  watch(() => props.wordCount, () => (nodStrength = 1));

  loader.load(
    "/models/security_guard__rigged_3d_model.glb",
    (gltf) => {
      const model = gltf.scene;
      model.scale.set(1, 1, 1);
      model.position.set(0, 0, 0);
      scene.add(model);
      modelRef.value = model;

      model.traverse((child) => {
        if (child.isMesh) modelMeshes.push(child);
      });

      // Assign the bones
      spineBone = model.getObjectByName("mixamorigSpine2_04");
      headBone = model.getObjectByName("mixamorigHead_06");

      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(model);
        const action = mixer.clipAction(gltf.animations[0]);
        action.play();
        actionRef.value = action;
      }
    },
    undefined,
    (err) => console.error("Failed to load 3D model:", err)
  );

  // Click on model: burst reaction then return to normal speed
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  renderer.domElement.addEventListener("click", (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    if (raycaster.intersectObjects(modelMeshes).length > 0 && actionRef.value) {
      actionRef.value.timeScale = 4;
      setTimeout(() => {
        if (actionRef.value) actionRef.value.timeScale = props.talking ? 2.0 : 1.0;
      }, 800);
    }
  });

  const clock = new THREE.Clock();
  let elapsed = 0;

  function animate() {
    animFrameId = requestAnimationFrame(animate);
    const delta = clock.getDelta();
    elapsed += delta;
    controls.update();
    
    // Remove last frame's offset
    if (spineBone) spineBone.rotation.x -= breath;
    if (headBone) headBone.rotation.y -= headTurn;
    if (headBone) headBone.rotation.x -= nod;

    if (mixer) mixer.update(delta);

    // Add this frame's offset
    breath = Math.sin(elapsed * 1.5) * 0.01; // One breath every 4 seconds
    headTurn = Math.sin(elapsed * 0.5) * 0.08; // Turn head over roughly 12 seconds
    nodStrength *= Math.exp(-delta * 10); nod = nodStrength * 0.08; // Fades out quickly
    

    if (spineBone) spineBone.rotation.x += breath;
    if (headBone) headBone.rotation.y += headTurn; // Human: nod the head
    if (headBone) headBone.rotation.x += nod; else if (modelRef.value) modelRef.value.position.y = nod; // No head bone: Twitch the whole body

    // Bob up and down while talking
    // if (modelRef.value) {
    //   if (props.talking) {
    //     modelRef.value.position.y = Math.sin(elapsed * 12) * 0.04;
    //   } else {
    //     modelRef.value.position.y = 0;
    //   }
    // }

    renderer.render(scene, camera);
  }

  animate();
});

onBeforeUnmount(() => {
  cancelAnimationFrame(animFrameId);
  rendererInstance?.dispose();
});
</script>

<template>
  <div ref="canvasRef" class="canvas-container"></div>
</template>

<style scoped>
.canvas-container {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  cursor: grab;
}

.canvas-container:active {
  cursor: grabbing;
}

.canvas-container :deep(canvas) {
  width: 100% !important;
  height: 100% !important;
  display: block;
}
</style>
