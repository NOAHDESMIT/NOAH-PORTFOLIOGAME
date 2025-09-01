import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { ExtrudeGeometry } from 'three';

export class SolidText {
    constructor(scene, physicsWorld, loadingManager) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.loadingManager = loadingManager;
        this.letters = [];
        this.font = null;
        this.textPointLight = new THREE.PointLight(0xffffff, 0);
        scene.add(this.textPointLight);

        this.properties = {
            text: 'NOAH',
            size: 4,
            height: 2,
            mass: 1,
            positionY: 5,
        };

        this._loadFont();
    }

    _loadFont() {
        const fontLoader = new FontLoader(this.loadingManager);
        const fontURL = '/fonts/Roboto_Regular.json';
        
        fontLoader.load(fontURL, (font) => {
            this.font = font;
            this.recreate();
        });
    }

    recreate() {
        if (!this.font) return;

        for (const letter of this.letters) {
            this.scene.remove(letter.mesh);
            this.physicsWorld.removeBody(letter.body);
        }
        this.letters = [];

        // Gebruik een mat wit materiaal
        const textMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff, // Spierwit
            roughness: 1,
            metalness: 0
        }); 
        const textWidth = this.properties.text.length * (this.properties.size * 1.25);
        const startX = -textWidth / 2;

        for (let i = 0; i < this.properties.text.length; i++) {
            const char = this.properties.text[i];
            
            const shapes = this.font.generateShapes(char, this.properties.size);
            const extrudeSettings = {
                steps: 2,
                depth: this.properties.height,
                bevelEnabled: false,
            };
            const geometry = new THREE.ExtrudeGeometry(shapes, extrudeSettings);
            geometry.center();

            const letterMesh = new THREE.Mesh(geometry, textMaterial);
            letterMesh.castShadow = true;
            
            const x = startX + (i * (this.properties.size * 1.25));
            letterMesh.position.set(x, this.properties.positionY, -10);
            this.scene.add(letterMesh);

            const letterBox = new THREE.Box3().setFromObject(letterMesh);
            const threeBoxSize = new THREE.Vector3();
            letterBox.getSize(threeBoxSize);
            const cannonBoxSize = new CANNON.Vec3(
                threeBoxSize.x / 2,
                threeBoxSize.y / 2,
                threeBoxSize.z / 2
            );
            
            const letterBody = new CANNON.Body({
                mass: this.properties.mass,
                position: new CANNON.Vec3().copy(letterMesh.position),
                shape: new CANNON.Box(cannonBoxSize),
            });
            this.physicsWorld.addBody(letterBody);

            this.letters.push({ mesh: letterMesh, body: letterBody });
        }
    }

    update() {
        // De pointlight wordt niet meer gebruikt in deze simpele belichting
        this.textPointLight.intensity = 0;

        for (const letter of this.letters) {
            letter.mesh.position.copy(letter.body.position);
            letter.mesh.quaternion.copy(letter.body.quaternion);
        }
    }
}