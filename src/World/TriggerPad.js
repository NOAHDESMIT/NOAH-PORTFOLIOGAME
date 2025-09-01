import * as THREE from 'three';
import { Text } from 'troika-three-text';

import TWEEN from '@tweenjs/tween.js';

export class TriggerPad {
    constructor(scene, physicsWorld, platformToShow, bridge, padPosition, tweenGroup) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.isActive = false;
        this.triggered = false;
        this.platformToShow = platformToShow;
        this.bridge = bridge;
        this.tweenGroup = tweenGroup;

        this.position = padPosition;

        const geometry = new THREE.CylinderGeometry(2, 2, 0.2, 32);
        this.material = new THREE.MeshStandardMaterial({
            color: 0x888888,
            emissive: 0x00ffff,
            emissiveIntensity: 0
        });
        this.mesh = new THREE.Mesh(geometry, this.material);
        this.mesh.receiveShadow = true;
        this.mesh.castShadow = true;
        scene.add(this.mesh);

        this.light = new THREE.PointLight(0x00ffff, 0, 10);
        scene.add(this.light);

        this.promptText = new Text();
        this.promptText.text = 'Druk op Enter';
        this.promptText.font = '/fonts/Roboto_Regular1.json';
        this.promptText.fontSize = 0.5;
        this.promptText.color = 0xffffff;
        this.promptText.anchorX = 'center';
        this.promptText.visible = false;
        this.promptText.sync();
        scene.add(this.promptText);

        this.update();
    }

    update() {
        this.mesh.position.copy(this.position);
        this.light.position.set(this.position.x, this.position.y + 2, this.position.z);
        
        if (this.isActive && this.player && this.player.mesh) {
            this.promptText.position.copy(this.player.mesh.position);
            this.promptText.position.y += 2;
        }
    }

    onPlayerEnter(player) {
        if (this.isActive || this.triggered) return;
        this.isActive = true;
        this.material.emissiveIntensity = 1;
        this.light.intensity = 5;
        this.promptText.visible = true;
        this.player = player;
    }

    onPlayerLeave() {
        if (!this.isActive || this.triggered) return;
        this.isActive = false;
        
        // Animeer de gloed om uit te faden in plaats van direct te verdwijnen
        new TWEEN.Tween(this.material)
            .to({ emissiveIntensity: 0 }, 500)
            .start();
        
        new TWEEN.Tween(this.light)
            .to({ intensity: 0 }, 500)
            .start();
            
        this.promptText.visible = false;
    }

    triggerAction() {
        if (this.triggered) return;
        this.triggered = true;

        if (this.platformToShow) {
            this.platformToShow.setAnimationSpeed(0.01);
            this.platformToShow.spawn();
        }
        
        if (this.bridge) {
            this.bridge.extendBridge();
        }
        
        // Animeer de gloed om uit te faden na het activeren
        new TWEEN.Tween(this.material)
            .to({ emissiveIntensity: 0 }, 500)
            .start();
        
        new TWEEN.Tween(this.light)
            .to({ intensity: 0 }, 500)
            .start();

        this.promptText.visible = false;
    }
}