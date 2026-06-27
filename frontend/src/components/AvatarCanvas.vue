<script setup>
import { onMounted, ref } from "vue";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

const props = defineProps({
  talking: Boolean,
});

const canvasRef = ref(null);

onMounted(() => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f19);

  const camera = new THREE.PerspectiveCamera(
    45,
    canvasRef.value.clientWidth / canvasRef.value.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.5, 3);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(
    canvasRef.value.clientWidth,
    canvasRef.value.clientHeight
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  canvasRef.value.appendChild(renderer.domElement);

  // Lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(2, 4, 2);
  scene.add(dirLight);

  // Load model
  const loader = new GLTFLoader();
  let mixer;

  loader.load("/models/security_guard__rigged_3d_model.glb", (gltf) => {
    const model = gltf.scene;

    // scaling (adjust number if needed)
    model.scale.set(1.4, 1.4, 1.4);
    // place feet on ground
    model.position.set(0, 0, 0);
    scene.add(model);

    // Play first animation (idle)
    if (gltf.animations.length) {
      mixer = new THREE.AnimationMixer(model);
      const action = mixer.clipAction(gltf.animations[0]);
      action.play();
    }
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (mixer) mixer.update(clock.getDelta());
    renderer.render(scene, camera);
  }

  animate();
});
</script>

<template>
  <div ref="canvasRef" style="width: 100vw; height: 100vh;"></div>
</template>

<style scoped>
.avatar-canvas {
  width: 100%;
  flex: 1;
  min-height: 0;
  border-radius: 1rem;
  border: 1px solid #1f2937;
  overflow: hidden;
  background: radial-gradient(circle at top, #111827, #020617);
}
</style>
