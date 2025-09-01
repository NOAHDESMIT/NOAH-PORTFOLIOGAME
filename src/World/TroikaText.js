import { Text } from 'troika-three-text';

export class TroikaText {
    constructor(scene) {
        this.frontText = new Text();
        this.backText = new Text();
        scene.add(this.frontText);
        scene.add(this.backText);

        const sharedProperties = {
            text: 'NOAH',
            font: '/fonts/Roboto-Regular.ttf',
            fontSize: 5,
            anchorX: 'center',
        };

        Object.assign(this.frontText, sharedProperties);
        Object.assign(this.backText, sharedProperties);

        this.frontText.color = 0xffffff;
        this.backText.color = 0x222222;

        this.depth = 0.5;
        
        this.frontText.position.set(0, 2.5, -10);

        this.backText.position.copy(this.frontText.position);
        this.backText.position.z -= this.depth;

        this.frontText.sync();
        this.backText.sync();

        this.mesh = this.frontText;
    }

    updateDepth(newDepth) {
        this.depth = newDepth;
        this.backText.position.z = this.frontText.position.z - this.depth;
    }
}