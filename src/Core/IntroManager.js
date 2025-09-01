export class IntroManager {
    constructor(player, thirdPersonCamera, playerControls) {
        this.player = player;
        this.thirdPersonCamera = thirdPersonCamera;
        this.playerControls = playerControls;
        
        // Schakel de besturing uit aan het begin
        this.playerControls.disable();
    }

    startIntro() {
        // Stel de camera-instellingen in voor de intro
        this.thirdPersonCamera.setInitialSettings();

        // Start de wave-animatie en geef een callback mee
        this.player.playWaveAnimationAndSwitchToIdle(() => {
            this.endIntro();
        });
    }

    endIntro() {
        // Reset de camera naar de standaard game-instellingen
        this.thirdPersonCamera.resetToDefault();
        
        // Schakel de besturing van de speler in
        this.playerControls.enable();

        console.log("Introductie voltooid! Je kunt nu bewegen.");
    }
}