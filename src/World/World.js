import * as THREE from 'three';

export class World {
    constructor(scene) {
        // --- HEMEL & SFEER ---
        scene.background = new THREE.Color(0xffffff); // Een heldere, witte achtergrond
        scene.fog = new THREE.Fog(0xffffff, 30, 120);

        // --- AMBIENTLIGHT voor zachte, egale verlichting ---
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); // Zachte witte kleur, lage intensiteit
        scene.add(ambientLight);

        // --- DIRECTIONALLIGHT als de zon ---
        const sunLight = new THREE.DirectionalLight(0xffffff, 0.8); // Helderdere intensiteit
        sunLight.position.set(50, 50, 50);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.left = -25;
        sunLight.shadow.camera.right = 25;
        sunLight.shadow.camera.top = 25;
        sunLight.shadow.camera.bottom = -25;
        scene.add(sunLight);
    }
}