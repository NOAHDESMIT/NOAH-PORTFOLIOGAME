import GUI from 'lil-gui';
import * as CANNON from 'cannon-es';

export class GUIManager {
    constructor(player, camera, solidText, triggerPad, platformA, platformB, projectsText, hobbiesText, bridge, world, scene, projectText1, projectText2, projectText3, projectDesc1, projectDesc2, projectDesc3) {
        this.gui = new GUI({ closeFolders: true });
        this.setDebuggerCallback = null;

        this._createPlayerGUI(player);
        this._createPlayerAnimationsGUI(player);
        this._createCameraGUI(camera);
        this._createTextGUI(solidText);
        this._createTriggerPadGUI(triggerPad);
        this._createPlatformGUI(platformA, platformB);
        this._createProjectsTextGUI(projectsText);
        this._createHobbiesTextGUI(hobbiesText);
        this._createBridgeGUI(bridge);
        this._createInteractiveRectanglesGUI(platformB);

        this._createProjectTextGUI(projectText1, 'Project Tekst 1');
        this._createProjectTextGUI(projectText2, 'Project Tekst 2');
        this._createProjectTextGUI(projectText3, 'Project Tekst 3 (positie 20,-10)');

        // Nieuw: Voeg GUI voor de projectbeschrijvingen toe
        this._createProjectDescriptionGUI(projectDesc1, 'Project Beschrijving 1');
        this._createProjectDescriptionGUI(projectDesc2, 'Project Beschrijving 2');
        this._createProjectDescriptionGUI(projectDesc3, 'Project Beschrijving 3');

        this._createDebugGUI();
    }

    _createPlayerGUI(player) {
        const folder = this.gui.addFolder('Speler');
        folder.add(player, 'speed', 0.05, 0.5, 0.05).name('Snelheid');
        folder.add(player, 'forceMultiplier', 50, 500, 10).name('Kracht');
        folder.add(player.body, 'mass', 1, 50, 1).name('Massa').onChange(() => {
            player.body.updateMassProperties();
        });
        folder.add(player, 'jumpForce', 5, 50, 1).name('Sprongkracht');
        folder.add(player, 'yOffset', -5, 5, 0.1).name('Mesh Y-Offset');
        folder.add(player, 'radius', 0.1, 1.5, 0.1).name('Capsule Radius').onChange(() => {
            player.updatePhysicsBody();
        });
        folder.add(player, 'height', 0.5, 3.0, 0.1).name('Capsule Hoogte').onChange(() => {
            player.updatePhysicsBody();
        });
    }

    _createPlayerAnimationsGUI(player) {
        const folder = this.gui.addFolder('Speler Animatie');

        const animationSpeeds = {
            'jumpUpSpeed': 1.4,
            'landSpeed': 2.0
        };

        folder.add(animationSpeeds, 'jumpUpSpeed', 0.1, 5.0, 0.1).name('JumpUp Snelheid').onChange(value => {
            if (player.animations['jumpUp']) {
                player.animations['jumpUp'].timeScale = value;
            }
        });

        folder.add(animationSpeeds, 'landSpeed', 0.1, 5.0, 0.1).name('Land Snelheid').onChange(value => {
            if (player.animations['land']) {
                player.animations['land'].timeScale = value;
            }
        });

        folder.add(player, 'jumpDelay', 0, 500, 10).name('Sprongvertraging');

        folder.add(player.body.position, 'y', -5, 20, 0.5).name('Y-positie').listen();
    }

    _createCameraGUI(thirdPersonCamera) {
        const folder = this.gui.addFolder('Camera Instellingen');

        const cameraAngle = { angle: 0 };
        folder.add(cameraAngle, 'angle', -180, 180, 1).name('Camerahoek').onChange(value => {
            const distance = Math.sqrt(
                thirdPersonCamera.idealOffset.x * thirdPersonCamera.idealOffset.x +
                thirdPersonCamera.idealOffset.z * thirdPersonCamera.idealOffset.z
            );
            const radians = value * Math.PI / 180;
            thirdPersonCamera.idealOffset.x = distance * Math.sin(radians);
            thirdPersonCamera.idealOffset.z = distance * Math.cos(radians);
        });

        folder.add(thirdPersonCamera.idealOffset, 'x', -20, 20, 1).name('Afstand X');
        folder.add(thirdPersonCamera.idealOffset, 'y', 1, 20, 1).name('Hoogte Y');
        folder.add(thirdPersonCamera.idealOffset, 'z', -20, 20, 1).name('Afstand Z');
        folder.add(thirdPersonCamera, 'lerpFactor', 0.01, 0.2, 0.01).name('Soepelheid');
    }

    _createTextGUI(text) {
        if (!text.body) return;
        const folder = this.gui.addFolder('Hoofd Tekst');
        folder.add(text.properties, 'size', 1, 10, 0.5).name('Grootte');
        folder.add(text.properties, 'height', 0.1, 5, 0.1).name('Dikte');
        folder.add(text.body, 'mass', 1, 100, 1).name('Massa').onChange(() => {
            text.body.updateMassProperties();
        });
        folder.add(text.properties, 'positionY', 1, 20, 0.5).name('Hoogte');
        folder.add({ update: () => text.recreate() }, 'update').name('Update Tekst');
    }

    _createTriggerPadGUI(triggerPad) {
        const folder = this.gui.addFolder('Interactieve Knop');
        folder.add(triggerPad.position, 'x', -12, 12, 0.5).name('Positie X');
        folder.add(triggerPad.position, 'z', -17, 17, 0.5).name('Positie Z');
    }

    _createPlatformGUI(platformA, platformB) {
        const updatePlatformTransform = (platform) => {
            platform.body.position.copy(platform.mesh.position);
            platform.body.quaternion.copy(platform.mesh.quaternion);
            platform.body.shapes.length = 0;
            const newShape = new CANNON.Box(new CANNON.Vec3(
                platform.mesh.scale.x * 12.5,
                platform.mesh.scale.y * 1,
                platform.mesh.scale.z * 17.5
            ));
            platform.body.addShape(newShape);
        };

        const folderA = this.gui.addFolder('Platform A');
        folderA.add(platformA.mesh.position, 'x', -30, 30, 1).name('Positie X').onChange(() => updatePlatformTransform(platformA));
        folderA.add(platformA.mesh.position, 'y', -5, 15, 0.5).name('Hoogte Y').onChange(() => updatePlatformTransform(platformA));
        folderA.add(platformA.mesh.position, 'z', -30, 30, 1).name('Positie Z').onChange(() => updatePlatformTransform(platformA));
        folderA.add(platformA.mesh.scale, 'x', 0.1, 2, 0.1).name('Schaal X').onChange(() => updatePlatformTransform(platformA));
        folderA.add(platformA.mesh.scale, 'y', 0.1, 2, 0.1).name('Schaal Y').onChange(() => updatePlatformTransform(platformA));
        folderA.add(platformA.mesh.scale, 'z', 0.1, 2, 0.1).name('Schaal Z').onChange(() => updatePlatformTransform(platformA));

        const folderB = this.gui.addFolder('Platform B');
        folderB.add(platformB.mesh.position, 'x', -30, 100, 1).name('Positie X').onChange(() => updatePlatformTransform(platformB));
        folderB.add(platformB.mesh.position, 'y', -5, 15, 0.5).name('Hoogte Y').onChange(() => updatePlatformTransform(platformB));
        folderB.add(platformB.mesh.position, 'z', -30, 100, 1).name('Positie Z').onChange(() => updatePlatformTransform(platformB));
        folderB.add(platformB.mesh.scale, 'x', 0.1, 2, 0.1).name('Schaal X').onChange(() => updatePlatformTransform(platformB));
        folderB.add(platformB.mesh.scale, 'y', 0.1, 2, 0.1).name('Schaal Y').onChange(() => updatePlatformTransform(platformB));
        folderB.add(platformB.mesh.scale, 'z', 0.1, 2, 0.1).name('Schaal Z').onChange(() => updatePlatformTransform(platformB));
    }

    _createInteractiveRectanglesGUI(platformB) {
        const folder = this.gui.addFolder('Projectie Tekst');

        if (platformB && platformB.interactiveRectangles) {
            platformB.interactiveRectangles.forEach((rectangle, index) => {
                const rectFolder = folder.addFolder(`Project ${index + 1}`);

                rectFolder.add(rectangle.mesh.position, 'x', 10, 60, 0.5).name('Positie X');
                rectFolder.add(rectangle.mesh.position, 'y', -5, 10, 0.1).name('Hoogte Y');
                rectFolder.add(rectangle.mesh.position, 'z', -20, 20, 0.5).name('Positie Z');

                rectFolder.add(rectangle.mesh.scale, 'x', 0.5, 3, 0.1).name('Schaal X');
                rectFolder.add(rectangle.mesh.scale, 'y', 0.5, 3, 0.1).name('Schaal Y');
                rectFolder.add(rectangle.mesh.scale, 'z', 0.5, 3, 0.1).name('Schaal Z');

                const rotationFolder = rectFolder.addFolder('Rotatie');
                rotationFolder.add(rectangle.mesh.rotation, 'x', -Math.PI / 2, Math.PI / 2, 0.01).name('Rotatie X');
                rotationFolder.add(rectangle.mesh.rotation, 'y', -Math.PI, Math.PI, 0.01).name('Rotatie Y');
                rotationFolder.add(rectangle.mesh.rotation, 'z', -Math.PI / 2, Math.PI / 2, 0.01).name('Rotatie Z');
                
                rectFolder.add({ update: () => this._updateRectanglePhysics(rectangle) }, 'update').name('Update Physics');
            });
        }
    }

    _createProjectTextGUI(projectText, folderName) {
        if (!projectText || !projectText.mesh) return;
    
        const folder = this.gui.addFolder(folderName);
    
        const positionFolder = folder.addFolder('Positie');
        positionFolder.add(projectText.mesh.position, 'x', -50, 60, 0.1).name('Positie X');
        positionFolder.add(projectText.mesh.position, 'y', 1, 15, 0.1).name('Positie Y');
        positionFolder.add(projectText.mesh.position, 'z', -50, 20, 0.1).name('Positie Z');
    
        const rotationFolder = folder.addFolder('Rotatie');
        rotationFolder.add(projectText.mesh.rotation, 'x', -Math.PI, Math.PI, 0.01).name('Rotatie X');
        rotationFolder.add(projectText.mesh.rotation, 'y', -Math.PI, Math.PI, 0.01).name('Rotatie Y');
        rotationFolder.add(projectText.mesh.rotation, 'z', -Math.PI, Math.PI, 0.01).name('Rotatie Z');

        const scaleFolder = folder.addFolder('Grootte');
        scaleFolder.add(projectText.mesh.scale, 'x', 0.5, 5, 0.1).name('Schaal X');
        scaleFolder.add(projectText.mesh.scale, 'y', 0.5, 5, 0.1).name('Schaal Y');
    }

    // Nieuwe methode om de GUI voor ProjectDescription te maken
    _createProjectDescriptionGUI(projectDesc, folderName) {
        if (!projectDesc || !projectDesc.mesh) return;
    
        const folder = this.gui.addFolder(folderName);
    
        const positionFolder = folder.addFolder('Positie');
        positionFolder.add(projectDesc.mesh.position, 'x', -50, 60, 0.1).name('Positie X');
        positionFolder.add(projectDesc.mesh.position, 'y', 1, 15, 0.1).name('Positie Y');
        positionFolder.add(projectDesc.mesh.position, 'z', -50, 20, 0.1).name('Positie Z');
    
        const rotationFolder = folder.addFolder('Rotatie');
        rotationFolder.add(projectDesc.mesh.rotation, 'x', -Math.PI, Math.PI, 0.01).name('Rotatie X');
        rotationFolder.add(projectDesc.mesh.rotation, 'y', -Math.PI, Math.PI, 0.01).name('Rotatie Y');
        rotationFolder.add(projectDesc.mesh.rotation, 'z', -Math.PI, Math.PI, 0.01).name('Rotatie Z');

        const scaleFolder = folder.addFolder('Grootte');
        scaleFolder.add(projectDesc.mesh.scale, 'x', 0.5, 5, 0.1).name('Schaal X');
        scaleFolder.add(projectDesc.mesh.scale, 'y', 0.5, 5, 0.1).name('Schaal Y');
    }

    _updateRectanglePhysics(rectangle) {
        rectangle.body.position.copy(rectangle.mesh.position);
        rectangle.body.quaternion.copy(rectangle.mesh.quaternion);
        rectangle.body.shapes.length = 0;
        const width = rectangle.mesh.scale.x * 12;
        const height = rectangle.mesh.scale.y * 1.2;
        const depth = rectangle.mesh.scale.z * 0.5;
        const halfExtents = new CANNON.Vec3(width / 2, height / 2, depth / 2);
        const newShape = new CANNON.Box(halfExtents);
        rectangle.body.addShape(newShape);
    }

    _createProjectsTextGUI(projectsText) {
        const folder = this.gui.addFolder('Projecten Tekst');

        const positionFolder = folder.addFolder('Positie');
        positionFolder.add(projectsText.group.position, 'x', -30, 30, 0.5).name('Positie X');
        positionFolder.add(projectsText.group.position, 'y', 1, 15, 0.5).name('Positie Y').onChange(value => {
            projectsText.textProperties.baseY = value;
        });
        positionFolder.add(projectsText.group.position, 'z', -30, 30, 0.5).name('Positie Z');

        const hoverFolder = folder.addFolder('Zweefanimatie');
        hoverFolder.add(projectsText, 'hoverAmplitude', 0.01, 1, 0.01).name('Amplitude');
        hoverFolder.add(projectsText, 'hoverSpeed', 0.0001, 0.002, 0.0001).name('Snelheid');

        folder.add(projectsText, 'rotationY', -Math.PI, Math.PI, 0.1).name('Rotatie Y');

        const spacingFolder = folder.addFolder('Afstand Letters');
        spacingFolder.add(projectsText.spacing, 'proportional', 0, 1, 0.05).name('Proportioneel').onChange(() => {
            projectsText.recreate(projectsText.textProperties.text, projectsText.textProperties.size, projectsText.textProperties.height);
        });
        spacingFolder.add(projectsText.spacing, 'constant', 0, 1, 0.05).name('Constant').onChange(() => {
            projectsText.recreate(projectsText.textProperties.text, projectsText.textProperties.size, projectsText.textProperties.height);
        });
        spacingFolder.add(projectsText, 'tSpacing', 0.1, 1.5, 0.05).name('Afstand T').onChange(() => {
            projectsText.recreate(projectsText.textProperties.text, projectsText.textProperties.size, projectsText.textProperties.height);
        });
    }

    _createHobbiesTextGUI(hobbiesText) {
        const folder = this.gui.addFolder('Hobby\'s Tekst');

        const positionFolder = folder.addFolder('Positie');
        positionFolder.add(hobbiesText.group.position, 'x', -30, 30, 0.5).name('Positie X');
        positionFolder.add(hobbiesText.group.position, 'y', 1, 15, 0.5).name('Positie Y').onChange(value => {
            hobbiesText.textProperties.baseY = value;
        });
        positionFolder.add(hobbiesText.group.position, 'z', -30, 30, 0.5).name('Positie Z');

        const hoverFolder = folder.addFolder('Zweefanimatie');
        hoverFolder.add(hobbiesText, 'hoverAmplitude', 0.01, 1, 0.01).name('Amplitude');
        hoverFolder.add(hobbiesText, 'hoverSpeed', 0.0001, 0.002, 0.0001).name('Snelheid');

        folder.add(hobbiesText, 'rotationY', -Math.PI, Math.PI, 0.1).name('Rotatie Y');

        const spacingFolder = folder.addFolder('Afstand Letters');
        spacingFolder.add(hobbiesText.spacing, 'proportional', 0, 1, 0.05).name('Proportioneel').onChange(() => {
            hobbiesText.recreate(hobbiesText.textProperties.text, hobbiesText.textProperties.size, hobbiesText.textProperties.height);
        });
        spacingFolder.add(hobbiesText.spacing, 'constant', 0, 1, 0.05).name('Constant').onChange(() => {
            hobbiesText.recreate(hobbiesText.textProperties.text, hobbiesText.textProperties.size, hobbiesText.textProperties.height);
        });
        spacingFolder.add(hobbiesText, 'tSpacing', 0.1, 1.5, 0.05).name('Afstand T').onChange(() => {
            hobbiesText.recreate(hobbiesText.textProperties.text, hobbiesText.textProperties.size, hobbiesText.textProperties.height);
        });
    }

    _createBridgeGUI(bridge) {
        if (!bridge || !bridge.mesh) return;

        const folder = this.gui.addFolder('Brug');

        folder.add(bridge.mesh.position, 'x', -50, 50, 0.1).name('Positie X').onChange(() => bridge.updatePhysicsBody());
        folder.add(bridge.mesh.position, 'y', -10, 20, 0.1).name('Positie Y').onChange(() => bridge.updatePhysicsBody());
        folder.add(bridge.mesh.position, 'z', -50, 50, 0.1).name('Positie Z').onChange(() => bridge.updatePhysicsBody());

        folder.add(bridge.mesh.scale, 'x', 0.1, 5, 0.1).name('Schaal X').onChange(() => bridge.updatePhysicsBody());
        folder.add(bridge.mesh.scale, 'y', 0.1, 5, 0.1).name('Schaal Y').onChange(() => bridge.updatePhysicsBody());
        folder.add(bridge.mesh.scale, 'z', 0.1, 5, 0.1).name('Schaal Z').onChange(() => bridge.updatePhysicsBody());
    }

    _createDebugGUI() {
        const folder = this.gui.addFolder('Debug Instellingen');
        const debugState = { enabled: false };

        folder.add(debugState, 'enabled').name('Toon Debug').onChange((value) => {
            if (this.setDebuggerCallback) {
                this.setDebuggerCallback(value);
            }
        });
    }

    setDebugToggleCallback(callback) {
        this.setDebuggerCallback = callback;
    }
}