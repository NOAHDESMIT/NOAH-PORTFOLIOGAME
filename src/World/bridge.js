import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import TWEEN from '@tweenjs/tween.js';

export class Bridge {
    constructor(scene, physicsWorld, tweenGroup) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.tweenGroup = tweenGroup;
        this.mesh = null;
        this.body = null;
        this.isExtended = false;

        const width = 10;
        const height = 0.5;
        const depth = 20;

        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x444444, 
            roughness: 0.9,
            transparent: true,
            opacity: 0
        });
        this.mesh = new THREE.Mesh(geometry, material);
        
        this.mesh.position.set(18, 0.8, 5.8);
        this.mesh.scale.set(0.1, 0.8, 0.3);
        
        this.mesh.receiveShadow = true;
        this.mesh.castShadow = true;
        this.scene.add(this.mesh);

        const boxShape = new CANNON.Box(new CANNON.Vec3(width / 2 * this.mesh.scale.x, height / 2 * this.mesh.scale.y, depth / 2 * this.mesh.scale.z));
        this.body = new CANNON.Body({
            type: CANNON.Body.STATIC,
            shape: boxShape,
        });
        this.body.position.copy(this.mesh.position);
        this.physicsWorld.addBody(this.body);
    }
    
    updatePhysicsBody() {
        if (!this.body || !this.mesh) return;
        
        this.body.position.copy(this.mesh.position);
        this.body.quaternion.copy(this.mesh.quaternion);
        
        this.body.shapes.length = 0;
        const newShape = new CANNON.Box(new CANNON.Vec3(
            10 / 2 * this.mesh.scale.x, 
            0.5 / 2 * this.mesh.scale.y, 
            20 / 2 * this.mesh.scale.z
        ));
        this.body.addShape(newShape);
    }

    extendBridge() {
        if (this.isExtended) return;
        this.isExtended = true;

        this.body.type = CANNON.Body.KINEMATIC;

        
  

      
        new TWEEN.Tween(this.mesh.material, this.tweenGroup)
            .to({ opacity: 1 }, 500)
            .easing(TWEEN.Easing.Quadratic.In)
            .start();


                  new TWEEN.Tween(this.mesh.scale, this.tweenGroup)
            .to({ x: 1.1 }, 1000)
            .easing(TWEEN.Easing.Sinusoidal.Out)
            .onUpdate(() => {
                this.updatePhysicsBody();
            })
            .onComplete(() => {
                this.body.type = CANNON.Body.STATIC;
            })
            .start();
    }
}