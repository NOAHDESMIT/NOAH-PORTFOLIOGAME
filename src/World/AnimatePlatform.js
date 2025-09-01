import * as TWEEN from '@tweenjs/tween.js'; // Importeer TWEEN.js

export class AnimatePlatform {
    constructor(platform) {
        this.platform = platform;
        this.isAnimating = false;
        this.targetY = 5; // De uiteindelijke hoogte van het platform
    }

    update(deltaTime) {
        // Zorg ervoor dat TWEEN.js wordt geüpdatet
        if (this.isAnimating) {
            TWEEN.update();
        }
    }

    // Methode om de animatie te starten
    animate() {
        if (this.isAnimating) return;
        this.isAnimating = true;

        const startPosition = { y: this.platform.mesh.position.y };
        const endPosition = { y: this.targetY };

        // Maak de animatie aan
        new TWEEN.Tween(startPosition)
            .to(endPosition, 1500) // Animeer in 1500ms (1.5 seconden)
            .easing(TWEEN.Easing.Quadratic.Out) // Soepele animatie aan het einde
            .onUpdate(() => {
                // Update de positie van zowel de mesh als de body tijdens de animatie
                this.platform.mesh.position.y = startPosition.y;
                this.platform.body.position.y = startPosition.y;
            })
            .onComplete(() => {
                this.isAnimating = false;
                console.log('Animatie voltooid!');
            })
            .start();
    }
}