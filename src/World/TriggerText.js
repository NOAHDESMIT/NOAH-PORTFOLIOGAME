import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { ExtrudeGeometry } from 'three';

export class TriggerText {
    constructor(scene, physicsWorld, initialText = 'PROJECTEN', onLoadCallback) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.font = null;
        this.group = new THREE.Group();
        this.letters = [];
        this.isPhysicsActive = false;
        this.isFading = false;
        this.destroying = false; 

        this.textProperties = {
            text: initialText,
            size: 3.0106,
            height: 0.5,
            baseY: 0
        };
        this.hoverAmplitude = 0.2872;
        this.hoverSpeed = 0.002;
        this.rotationY = -1.6;

        this.spacing = {
            proportional: 0.804,
            constant: 0.843
        };
        
        this.tSpacing = 0.9498; 

        this._loadFont(onLoadCallback);
    }

    _loadFont(onLoadCallback) {
        const fontLoader = new FontLoader();
        const fontURL = '/fonts/Roboto_Regular.json';
        fontLoader.load(fontURL, (font) => {
            this.font = font;
            if (onLoadCallback) {
                onLoadCallback();
            }
        });
    }

    recreate(newText, newSize, newHeight, x = 0, y = 0, z = 0, rotationY = -1.6) {
        if (!this.font) return;
        if (this.group) {
            this.scene.remove(this.group);
            this.letters = [];
        }

        this.group = new THREE.Group();
        this.textProperties = {
            text: newText,
            size: newSize,
            height: newHeight,
            baseY: y
        };
        
        this.rotationY = rotationY;
        
        const baseMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xffffff, 
            roughness: 0.8,
            transparent: true,
            opacity: 1.0,
        });
        
        let cursorX = 0;
        for (let i = 0; i < this.textProperties.text.length; i++) {
            const letter = this.textProperties.text[i];
            const shapes = this.font.generateShapes(letter, this.textProperties.size);
            const extrudeSettings = {
                steps: 2,
                depth: this.textProperties.height,
                bevelEnabled: true,
                bevelThickness: 0.05,
                bevelSize: 0.02,
                bevelOffset: 0,
                bevelSegments: 5
            };
            const geometry = new ExtrudeGeometry(shapes, extrudeSettings);
            geometry.computeBoundingBox();
            
            const letterMesh = new THREE.Mesh(geometry, baseMaterial.clone());
            letterMesh.castShadow = true;
            
            const letterWidth = geometry.boundingBox.max.x - geometry.boundingBox.min.x;
            letterMesh.position.x = cursorX - letterWidth / 2;
            
            let spacing = this.spacing.constant + letterWidth * this.spacing.proportional;

            if (i === this.textProperties.text.length - 3) { 
                spacing = letterWidth * this.tSpacing; 
            }
            
            cursorX += spacing;
            
            this.letters.push({ mesh: letterMesh, body: null });
            this.group.add(letterMesh);
        }

        const textWidth = cursorX;
        this.group.position.x = x - textWidth / 2;
        this.group.position.y = y;
        this.group.position.z = z;
        
        this.scene.add(this.group);
        this.group.visible = true;
    }

    createPhysicsBodies() {
        // ...
    }

    startFadingAndDestroying() {
        // ...
    }

    update() {
        const yOffset = Math.sin(Date.now() * this.hoverSpeed) * this.hoverAmplitude;
        this.group.position.y = this.textProperties.baseY + yOffset;
        this.group.rotation.y = this.rotationY; 
    }

    show() {
        if (this.group) {
            this.group.visible = true;
        }
    }
    
    hide() {
        if (this.group) {
            this.group.visible = false;
        }
    }
}