import * as THREE from 'three';
import * as CANNON from 'cannon-es';

// Voeg de TextureLoader globaal toe
const textureLoader = new THREE.TextureLoader();

export class InteractiveRectangle {
    constructor(scene, physicsWorld, position, githubUrl, name, initialScale, imagePath) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.githubUrl = githubUrl;
        this.isHovered = false;
        this.name = name;
        
        this.initialScale = initialScale.clone();
        
        this.hoverScale = new THREE.Vector3(
            this.initialScale.x,
            this.initialScale.y + 2,
            this.initialScale.z + 2
        );

        // Laad de textuur met het meegegeven pad
        const texture = textureLoader.load(imagePath);
        
        // Creëer het materiaal en pas de textuur toe
        const material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.8
        });
        
        // Mesh aanmaken
        const geometry = new THREE.BoxGeometry(12, 1.2, 0.5);
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
        this.mesh.scale.copy(this.initialScale);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        
        // Physics body aanmaken
        const halfExtents = new CANNON.Vec3(6, 0.6, 0.25);
        const shape = new CANNON.Box(halfExtents);
        this.body = new CANNON.Body({ type: CANNON.Body.STATIC, shape: shape });
        this.body.position.copy(position);
        this.body.name = 'InteractiveRectangle';
    }

    onPlayerEnter() {
        if (!this.isHovered) {
            this.isHovered = true;
            console.log(`Speler in de buurt van ${this.name}!`);
        }
    }

    onPlayerLeave() {
        if (this.isHovered) {
            this.isHovered = false;
            console.log(`Speler is weg van ${this.name}.`);
        }
    }
    
    triggerAction() {
        if (this.isHovered) {
            console.log(`Actie geactiveerd! Opening: ${this.githubUrl}`);
            window.open(this.githubUrl, '_blank');
        }
    }

    spawn() {
        this.scene.add(this.mesh);
        this.physicsWorld.addBody(this.body);
    }
    
    update() {
        const targetScale = this.isHovered ? this.hoverScale : this.initialScale;
        
        this.mesh.scale.lerp(targetScale, 0.1);

        this.body.shapes.forEach(shape => {
            if (shape.type === CANNON.Shape.types.BOX) {
                shape.halfExtents.x = this.mesh.scale.x * 6;
                shape.halfExtents.y = this.mesh.scale.y * 0.6;
                shape.halfExtents.z = this.mesh.scale.z * 0.25;
            }
        });
    }
}