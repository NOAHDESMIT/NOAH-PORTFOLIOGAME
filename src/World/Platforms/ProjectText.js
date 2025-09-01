import * as THREE from 'three';

export class ProjectText {
    constructor(scene, title, textContent, position) {
        this.scene = scene;
        this.title = title;
        this.textContent = textContent;
        this.position = position;
        this.mesh = null;
        this.create2DText();
    }

    create2DText() {
        const width = 800;
        const height = 400;

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        
        // Teken de witte rand
        context.strokeStyle = '#FFFFFF';
        context.lineWidth = 10;
        context.strokeRect(5, 5, width - 10, height - 10);

        // Voeg hier de tekstinhoud toe
        context.fillStyle = '#FFFFFF';
        context.textAlign = 'center'; 
        context.textBaseline = 'middle';

        // Teken het "ENTER" woord
        context.font = 'bold 120px Arial';
        context.fillText('ENTER', width / 2, height / 2);

        // Hier kun je een Enter-icoon toevoegen.
        // Je zou een afbeelding kunnen laden en hier tekenen.
        // Voor nu, laten we een eenvoudig geometrisch symbool gebruiken als placeholder.
        // Of je kunt een afbeelding van een Enter-toets vooraf laden en hier tekenen.
        // const enterIcon = new Image();
        // enterIcon.onload = () => {
        //   context.drawImage(enterIcon, width / 2 - iconWidth / 2, height / 2 + 60, iconWidth, iconHeight);
        //   texture.needsUpdate = true;
        // };
        // enterIcon.src = 'path/to/your/enter-icon.png';
        
        // Maak de texture
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide,
            alphaTest: 0.1
        });
        
        const geometry = new THREE.PlaneGeometry(3 * (width / height), 3);
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);

        this.scene.add(this.mesh);
    }
}