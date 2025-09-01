export class InputManager {
    constructor() {
        this.keys = {};
        this.keysPrevious = {}; // Houdt de staat van de vorige frame bij

        document.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
        document.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    }

    isKeyDown(keyCode) {
        return this.keys[keyCode] || false;
    }

    // NIEUWE FUNCTIE
    wasKeyJustPressed(keyCode) {
        return this.isKeyDown(keyCode) && !this.keysPrevious[keyCode];
    }

    // NIEUWE FUNCTIE: update aan het einde van elke frame
    update() {
        // Kopieer de huidige toets-staat naar de vorige voor de volgende frame
        this.keysPrevious = { ...this.keys };
    }
}