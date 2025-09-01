import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { InteractiveRectangle } from './InteractiveRectangle.js';


// Importeer beide afbeeldingen met de correcte paden
import labspotImage from '../../assets/images/labspot.png';



export class PlatformB {
    constructor(scene, physicsWorld) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.isAnimating = false;
        this.isSpawned = false;
        this.targetY = 0;
        this.animationSpeed = 5;
        this.onAnimationCompleteCallback = null;
        this.interactiveRectangles = [];
        
        // // Timer variabelen voor de animatie
        // this.animationTimer = 0;
        // this.animationInterval = 200; // Wissel om de 20 frames (ongeveer 0.33 seconde)
        // this.currentTextureIndex = 0;
        // this.textures = [
        //     new THREE.TextureLoader().load(labspotImage),
        //     new THREE.TextureLoader().load(labspot1Image),
        // ];

        // Afmetingen voor de THREE.BoxGeometry
        const width = 25;
        const height = 2;
        const depth = 35;

        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.9 });
        this.mesh = new THREE.Mesh(geometry, material);

        this.mesh.position.set(36, -5, 0);
        this.mesh.scale.set(1, 1, 1);
        this.mesh.receiveShadow = true;

        // Bepaal de halfExtents voor de Cannon.js box
        const cannonBoxHalfExtents = new CANNON.Vec3(12.5, 1, 17.5);

        // Creëer de fysieke body met de berekende afmetingen
        const shape = new CANNON.Box(cannonBoxHalfExtents);
        this.body = new CANNON.Body({ type: CANNON.Body.STATIC, shape: shape });

        this.body.position.set(36, 0, 0);
        this.body.name = 'PlatformB';

        // Creëer de individuele interactieve rechthoeken
        const rectanglesData = [
            {
                position: new THREE.Vector3(52, 5.6, 10),
                scale: new THREE.Vector3(0.1, 6, 30),
                rotation: new THREE.Euler(0, -0.0015, -0.4407),
                url: 'https://github.com/jouwgebruikersnaam/project1',
                imagePath: labspotImage
            },
            {
                position: new THREE.Vector3(52, 6, -10),
                scale: new THREE.Vector3(0.1, 6, 30),
                rotation: new THREE.Euler(0, -0.0015, -0.4407),
                url: 'https://github.com/jouwgebruikersnaam/project2',
                
            },
            {
                 position: new THREE.Vector3(35, 6, -21),
                scale: new THREE.Vector3(0.1, 6, 30),
                rotation: new THREE.Euler(0, 1.57840734641021, -0.4407),
                url: 'https://github.com/jouwgebruikersnaam/project3',
                
            },
        ];

        // Maak de rechthoek-objecten en voeg ze toe aan de array
        rectanglesData.forEach((data, index) => {
            const rect = new InteractiveRectangle(
                this.scene,
                this.physicsWorld,
                data.position,
                data.url,
                `Project ${index + 1}`,
                data.scale,
                data.imagePath
            );
            rect.mesh.rotation.copy(data.rotation);
            this.interactiveRectangles.push(rect);
        });
        
        // Bewaar een referentie naar de eerste rechthoek voor de animatie
        this.animatedRectangle = this.interactiveRectangles[0];

       
    }

    setAnimationSpeed(speed) {
        this.animationSpeed = speed;
    }

    onAnimationComplete(callback) {
        this.onAnimationCompleteCallback = callback;
    }

    spawn() {
        if (this.isSpawned) return;
        this.isSpawned = true;
        this.isAnimating = true;
        this.scene.add(this.mesh);
        this.physicsWorld.addBody(this.body);

        this.interactiveRectangles.forEach(rect => rect.spawn());
    }

    update() {
        if (this.isAnimating) {
            this.mesh.position.y += (this.targetY - this.mesh.position.y) * this.animationSpeed;
            this.body.position.y = this.mesh.position.y;
            
           
            

            if (Math.abs(this.mesh.position.y - this.targetY) < 0.1) {
                this.isAnimating = false;
                this.mesh.position.y = this.targetY;
                this.body.position.y = this.targetY;
                if (this.onAnimationCompleteCallback) {
                    this.onAnimationCompleteCallback();
                }
            }
        }

        // Update elke interactieve rechthoek
        this.interactiveRectangles.forEach(rectangle => rectangle.update());

        // Controleer of de textures array bestaat en niet leeg is
        if (this.textures && this.textures.length > 0) {
            // Update de animatie van de eerste rechthoek
            this.animationTimer++;
            if (this.animationTimer >= this.animationInterval) {
                this.animationTimer = 0;
                this.currentTextureIndex = (this.currentTextureIndex + 1) % this.textures.length;
                this.animatedRectangle.mesh.material.map = this.textures[this.currentTextureIndex];
                this.animatedRectangle.mesh.material.needsUpdate = true;
            }
        }
    }
}