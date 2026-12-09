<script setup>
import { onMounted, onBeforeUnmount, ref } from "vue";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

const props = defineProps({
  talking: Boolean,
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

        // Get the bones' names
        if (child.isBone) console.log(child.name);
      });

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
    if (mixer) mixer.update(delta);

    // Bob up and down while talking
    if (modelRef.value) {
      if (props.talking) {
        modelRef.value.position.y = Math.sin(elapsed * 12) * 0.04;
      } else {
        modelRef.value.position.y = 0;
      }
    }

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
