import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import * as CANNON from 'cannon-es';

export class Player {
    constructor(scene, physicsWorld, loadingManager, onAnimationsLoaded) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.speed = 0.14;
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.clock = new THREE.Clock();

        this.animations = {};
        this.currentState = null;
        this.forceMultiplier = 200;
        this.isJumping = false;
        this.hasJumped = false;
        this.jumpDelay = 10; 
        this.isClimbing = false;
        this.jumpForce = 20;

        this.radius = 0.5;
        this.height = 1.5; 
        this.airControlFactor = 0.2;
        this.yOffset = -1.1;

        const loader = new FBXLoader(loadingManager);
        loader.load('/models/character.fbx', (fbx) => {
            this.mesh = fbx;
            
            this.mesh.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                }
            });

            this.scene.add(this.mesh);
            this.mesh.scale.set(5, 5, 5);
            
            const initialY = 1.1 + (this.height / 2) + this.radius; 

            this.body = new CANNON.Body({
                mass: 50, 
                position: new CANNON.Vec3(-7.14, initialY, 12), 
                fixedRotation: true,
                angularDamping: 0.9,
            });
            const cylinderShape = new CANNON.Cylinder(this.radius, this.radius, this.height, 12);
            this.body.addShape(cylinderShape);
            const topSphereShape = new CANNON.Sphere(this.radius);
            this.body.addShape(topSphereShape, new CANNON.Vec3(0, this.height / 2, 0));
            const bottomSphereShape = new CANNON.Sphere(this.radius);
            this.body.addShape(bottomSphereShape, new CANNON.Vec3(0, -this.height / 2, 0));
            this.physicsWorld.addBody(this.body);

            this.body.addEventListener('collide', (e) => {
                const contactNormal = new CANNON.Vec3();
                const upAxis = new CANNON.Vec3(0, 1, 0);

                if (e.contact.bi.id === this.body.id) {
                    e.contact.ni.negate(contactNormal);
                } else {
                    contactNormal.copy(e.contact.ni);
                }
                
                if (contactNormal.dot(upAxis) > 0.5) {
                    this.isJumping = false;
                }
            });

            this.mixer = new THREE.AnimationMixer(this.mesh);
            const runClip = fbx.animations[0];
            this.animations['run'] = this.mixer.clipAction(runClip);
            this.animations['run'].setLoop(THREE.LoopRepeat);
            this.animations['run'].timeScale = 1.0; 

            const idleLoader = new FBXLoader(loadingManager);
            idleLoader.load('/models/idle.fbx', (idleFbx) => {
                const idleClip = idleFbx.animations[0];
                this.animations['idle'] = this.mixer.clipAction(idleClip);
                this.animations['idle'].setLoop(THREE.LoopRepeat);
                this.animations['idle'].timeScale = 1.0; 

                const waveLoader = new FBXLoader(loadingManager);
                waveLoader.load('/models/wave.fbx', (waveFbx) => {
                    const waveClip = waveFbx.animations[0];
                    this.animations['wave'] = this.mixer.clipAction(waveClip);
                    this.animations['wave'].timeScale = 0.5; 
                    
                    const jumpUpLoader = new FBXLoader(loadingManager);
                    jumpUpLoader.load('/models/jumpUp.fbx', (jumpUpFbx) => {
                        const jumpUpClip = jumpUpFbx.animations[0];
                        this.animations['jumpUp'] = this.mixer.clipAction(jumpUpClip);
                        this.animations['jumpUp'].setLoop(THREE.LoopOnce);
                        this.animations['jumpUp'].clampWhenFinished = true;
                        this.animations['jumpUp'].timeScale = 3; 

                        const landLoader = new FBXLoader(loadingManager);
                        landLoader.load('/models/land.fbx', (landFbx) => {
                            const landClip = landFbx.animations[0];
                            this.animations['land'] = this.mixer.clipAction(landClip);
                            this.animations['land'].setLoop(THREE.LoopOnce);
                            this.animations['land'].clampWhenFinished = true;
                            this.animations['land'].timeScale = 3.6; 

                            const hangingLoader = new FBXLoader(loadingManager);
                            hangingLoader.load('/models/hanging.fbx', (hangingFbx) => {
                                const hangingClip = hangingFbx.animations[0];
                                this.animations['hanging'] = this.mixer.clipAction(hangingClip);
                                this.animations['hanging'].setLoop(THREE.LoopOnce);
                                this.animations['hanging'].clampWhenFinished = true;

                                const climbLoader = new FBXLoader(loadingManager);
                                climbLoader.load('/models/climb.fbx', (climbFbx) => {
                                    const climbClip = climbFbx.animations[0];
                                    this.animations['climb'] = this.mixer.clipAction(climbClip);
                                    this.animations['climb'].setLoop(THREE.LoopOnce);
                                    this.animations['climb'].clampWhenFinished = true;

                                    if (onAnimationsLoaded) {
                                        onAnimationsLoaded();
                                    }
                                });
                            });
                        });
                    });
                });
            });
        });
    }
    
    updatePhysicsBody() {
        this.body.shapes.length = 0; 
        const cylinderShape = new CANNON.Cylinder(this.radius, this.radius, this.height, 12);
        this.body.addShape(cylinderShape);
        const topSphereShape = new CANNON.Sphere(this.radius);
        this.body.addShape(topSphereShape, new CANNON.Vec3(0, this.height / 2, 0));
        const bottomSphereShape = new CANNON.Sphere(this.radius);
        this.body.addShape(bottomSphereShape, new CANNON.Vec3(0, -this.height / 2, 0));
    }

    climb(platformBody) {
        if (this.isClimbing) return;
        this.isClimbing = true;
        this.isJumping = false;
        
        this.body.velocity.set(0, 0, 0);
        this.body.type = CANNON.Body.STATIC; 
        
        const platformTopY = platformBody.position.y + platformBody.shapes[0].halfExtents.y;
        const playerClimbY = platformTopY - this.height / 2; 
        const playerClimbZ = platformBody.position.z + platformBody.shapes[0].halfExtents.z + this.radius;
        this.body.position.set(this.body.position.x, playerClimbY, playerClimbZ);
        
        this.switchAnimation('climb');
        
        const onClimbFinished = (e) => {
            if (e.action === this.animations['climb']) {
                this.body.type = CANNON.Body.DYNAMIC;
                this.isClimbing = false;
                
                this.body.position.y += 2; 
                this.body.position.z -= 2; 
                
                this.switchAnimation(this.velocity.length() > 0.05 ? 'run' : 'idle');
                this.mixer.removeEventListener('finished', onClimbFinished);
            }
        };
        this.mixer.addEventListener('finished', onClimbFinished);
    }

    jump() {
        if (!this.isJumping && !this.isClimbing) {
            this.isJumping = true;
            this.hasJumped = false;
            this.switchAnimation('jumpUp');

            setTimeout(() => {
                this.applyJumpForce();
            }, this.jumpDelay);
        }
    }

    applyJumpForce() {
        this.body.velocity.y = this.jumpForce; 
        this.hasJumped = true;
    }

    switchAnimation(newState) {
        const fadeDuration = 0.1;
        if (this.currentState === newState) return;
        const oldAction = this.animations[this.currentState];
        const newAction = this.animations[newState];
        if (oldAction) oldAction.fadeOut(fadeDuration);
        newAction.reset().fadeIn(fadeDuration).play();
        this.currentState = newState;
    }
    
    playWaveAnimationAndSwitchToIdle(onFinishCallback) {
        const waveAction = this.animations['wave'];
        const idleAction = this.animations['idle'];
        
        if (waveAction && idleAction) {
            waveAction.setLoop(THREE.LoopOnce);
            waveAction.clampWhenFinished = true;
            
            waveAction.timeScale = 0.5; 
            
            idleAction.stop();
            
            const onFinished = (event) => {
                if (event.action === waveAction) {
                    this.switchAnimation('idle');
                    waveAction.timeScale = 1.0;
                    this.mixer.removeEventListener('finished', onFinished);
                    
                    if (onFinishCallback) {
                        onFinishCallback();
                    }
                }
            };

            this.mixer.addEventListener('finished', onFinished);
            
            this.switchAnimation('wave');
        } else {
            this.switchAnimation('idle');
            if (onFinishCallback) {
                onFinishCallback();
            }
        }
    }

    update() {
        if (!this.mesh || !this.body) return;
        
        if (this.isClimbing) {
            this.body.velocity.set(0, 0, 0);
        } else {
            const controlFactor = this.isJumping ? this.airControlFactor : 1.0;
            this.body.velocity.x = this.velocity.x * this.forceMultiplier * controlFactor;
            this.body.velocity.z = this.velocity.z * this.forceMultiplier * controlFactor;
        }

        const meshY = this.body.position.y + this.yOffset;
        this.mesh.position.copy(this.body.position);
        this.mesh.position.y = meshY;

        if (this.velocity.length() > 0.01) {
            this.mesh.lookAt(this.mesh.position.clone().add(this.velocity));
        }

        if (this.wasJumping && !this.isJumping) {
            this.switchAnimation('land');
            
            const onLandFinished = (e) => {
                if (e.action === this.animations['land']) {
                    this.switchAnimation(this.velocity.length() > 0.05 ? 'run' : 'idle');
                    this.mixer.removeEventListener('finished', onLandFinished);
                }
            };
            this.mixer.addEventListener('finished', onLandFinished);
        }

        this.wasJumping = this.isJumping;

        if (this.mixer) {
            this.mixer.update(this.clock.getDelta());
        }
    }
}