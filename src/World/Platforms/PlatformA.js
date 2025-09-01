import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class PlatformA {
    constructor(scene, physicsWorld) {
        // VISUELE MESH
        const material = new THREE.MeshStandardMaterial({
            color: 0x444444, // Donkergrijs
            roughness: 1,  // Volledig mat
            metalness: 0,  // Niet metaal
        });
        const geometry = new THREE.BoxGeometry(25, 2, 35);
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.receiveShadow = true;
        scene.add(this.mesh);

        // FYSICA BODY
        const shape = new CANNON.Box(new CANNON.Vec3(12.5, 1, 17.5));
        this.body = new CANNON.Body({ type: CANNON.Body.STATIC, shape: shape });
        physicsWorld.addBody(this.body);
    }
}