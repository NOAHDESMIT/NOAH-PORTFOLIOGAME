import * as THREE from 'three';

export class ThirdPersonCamera {
    constructor(camera, target) {
        this.camera = camera;
        this.target = target;
        this.idealOffset = new THREE.Vector3(-9.6, 14.528, 15.28);
        this.lerpFactor = 0.1;
        this.initialOffset = new THREE.Vector3(-5.56, 7.156, 7.72);
        this.initialLerpFactor = 0.05;
        this.currentOffset = this.initialOffset.clone();
        this.currentLerpFactor = this.initialLerpFactor;

        this.defaultLookAtPosition = new THREE.Vector3();
        this.lookAtTarget = new THREE.Vector3();
        this.isLookingAtTarget = false;
    }

    setInitialSettings() {
        this.currentOffset.copy(this.initialOffset);
        this.currentLerpFactor = this.initialLerpFactor;
    }

    resetToDefault() {
        this.currentOffset.copy(this.idealOffset);
        this.currentLerpFactor = 0.02;
        this.isLookingAtTarget = false;
    }

    setLookAtTarget(target) {
        this.lookAtTarget.copy(target);
        this.isLookingAtTarget = true;
    }

    resetLookAt() {
        this.isLookingAtTarget = false;
    }

    update() {
    if (!this.target) return;
    
    // Bereken de gewenste camerapositie door de ideale offset toe te voegen aan de spelerpositie
    const idealPosition = new THREE.Vector3().copy(this.target.position);
    idealPosition.add(this.idealOffset); 

    // Verplaats de camera soepel naar deze gewenste positie, gebruikmakend van de lerpFactor uit de GUI
    this.camera.position.lerp(idealPosition, this.lerpFactor); 

    const lookAtPosition = new THREE.Vector3().copy(this.target.position);
    lookAtPosition.y += 1.5; 

    if (this.isLookingAtTarget) {
        lookAtPosition.lerp(this.lookAtTarget, 0.05);
    }

    this.camera.lookAt(lookAtPosition);
}

}