import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class BridgeStep {
    constructor(scene, physicsWorld, position, targetY) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.isAnimating = false;
        this.isSpawned = false;
        this.targetY = targetY;
        this.animationSpeed = 0.05;

        // Afmetingen van de trede
        const width = 5;
        const height = 1;
        const depth = 5;

        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({ color: 0x4a4a4a, roughness: 0.9 });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(position.x, -10, position.z); // Start diep onder de grond
        this.mesh.receiveShadow = true;
        this.mesh.castShadow = true;

        const cannonBoxHalfExtents = new CANNON.Vec3(width / 2, height / 2, depth / 2);
        const shape = new CANNON.Box(cannonBoxHalfExtents);
        
        // Gebruik een kinematisch lichaam om het handmatig te verplaatsen
        this.body = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: shape });
        // Initialiseer de positie van het lichaam met de startpositie van de mesh
        this.body.position.copy(this.mesh.position);
        this.body.name = 'BridgeStep'; 
    }

    spawn() {
        if (this.isSpawned) return;
        this.isSpawned = true;
        this.isAnimating = true;
        this.scene.add(this.mesh);
        this.physicsWorld.addBody(this.body);
    }

    update() {
        if (this.isAnimating) {
            // Update de positie van de mesh
            this.mesh.position.y += (this.targetY - this.mesh.position.y) * this.animationSpeed;
            
            // Synchroniseer de Cannon.js body met de mesh-positie
            // Gebruik copy() om de positie van de body te updaten.
            this.body.position.copy(this.mesh.position);

            if (Math.abs(this.mesh.position.y - this.targetY) < 0.1) {
                this.isAnimating = false;
                this.mesh.position.y = this.targetY;
                
                // Zorg ervoor dat de body ook op de exacte eindpositie staat
                this.body.position.y = this.targetY;
                // Zet de body type naar STATIC zodat hij stabiel is als hij niet beweegt
                this.body.type = CANNON.Body.STATIC;
            }
        }
    }
}