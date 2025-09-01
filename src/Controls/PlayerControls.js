import * as THREE from 'three';

export class PlayerControls {
    constructor(player, inputManager) {
        this.player = player;
        this.inputManager = inputManager;
        this.animationState = 'idle';
        this.isEnabled = true;
    }

    disable() {
        this.isEnabled = false;
        if (this.player) {
            this.player.velocity.set(0, 0, 0);
        }
    }

    enable() {
        this.isEnabled = true;
    }

    update() {
        if (!this.isEnabled) {
            return;
        }

        if (this.player.isClimbing) {
            return;
        }

        let targetVelocityX = 0;
        let targetVelocityZ = 0;

        if (this.inputManager.isKeyDown('KeyW') || this.inputManager.isKeyDown('ArrowUp')) {
            targetVelocityZ = -this.player.speed;
        }
        if (this.inputManager.isKeyDown('KeyS') || this.inputManager.isKeyDown('ArrowDown')) {
            targetVelocityZ = this.player.speed;
        }
        if (this.inputManager.isKeyDown('KeyA') || this.inputManager.isKeyDown('ArrowLeft')) {
            targetVelocityX = -this.player.speed;
        }
        if (this.inputManager.isKeyDown('KeyD') || this.inputManager.isKeyDown('ArrowRight')) {
            targetVelocityX = this.player.speed;
        }
        
        if (this.inputManager.wasKeyJustPressed('Space') && !this.player.isJumping) {
            this.player.jump();
        }

        const lerpFactor = 0.1;
        this.player.velocity.x = THREE.MathUtils.lerp(this.player.velocity.x, targetVelocityX, lerpFactor);
        this.player.velocity.z = THREE.MathUtils.lerp(this.player.velocity.z, targetVelocityZ, lerpFactor);

        const isMoving = this.player.velocity.length() > 0.05;
        let desiredState;

        if (this.player.currentState === 'jumpUp' || this.player.currentState === 'land') {
            return;
        }

        desiredState = isMoving ? 'run' : 'idle';

        if (this.animationState !== desiredState) {
            this.player.switchAnimation(desiredState);
            this.animationState = desiredState;
        }
    }
}