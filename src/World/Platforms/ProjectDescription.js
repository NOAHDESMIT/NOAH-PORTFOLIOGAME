// ProjectDescription.js
import * as THREE from 'three';

export class ProjectDescription {
    constructor(scene, textContent, position) {
        this.scene = scene;
        this.textContent = textContent;
        this.position = position;
        this.mesh = null;
        this.create2DText();
    }

    create2DText() {
        const width = 1024;
        const height = 512;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        
        context.fillStyle = '#FFFFFF';
        context.font = 'bold 48px Arial'; // Grotere lettergrootte voor leesbaarheid
        context.textAlign = 'left';
        
        const lines = this.textContent.split('\n');
        const lineHeight = 60; // Afstand tussen de regels
        let yOffset = 80;

        lines.forEach((line) => {
            context.fillText(line, 40, yOffset);
            yOffset += lineHeight;
        });

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide,
            alphaTest: 0.1
        });
        
        // Pas de verhouding van de plane aan om de tekst correct weer te geven
        const geometry = new THREE.PlaneGeometry(5 * (width / height), 5);
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        
        this.scene.add(this.mesh);
        this.mesh.visible = false;
    }
}