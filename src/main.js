import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { World } from './World/World.js';
import { Player } from './Player/Player.js';
import { InputManager } from './Controls/InputManager.js';
import { PlayerControls } from './Controls/PlayerControls.js';
import { ThirdPersonCamera } from './Camera/ThirdPersonCamera.js';
import { SolidText } from './World/SolidText.js';
import { TriggerPad } from './World/TriggerPad.js';
import { GUIManager } from './Core/GUIManager.js';
import { TriggerText } from './World/TriggerText.js';
import { PlatformA } from './World/Platforms/PlatformA.js';
import { PlatformB } from './World/Platforms/PlatformB.js';
import { IntroManager } from './Core/IntroManager.js';
import CannonDebugger from 'cannon-es-debugger';
import { Bridge } from './World/bridge.js';
import TWEEN from '@tweenjs/tween.js';
import { ProjectText } from './World/Platforms/ProjectText.js'; 
import { ProjectDescription } from './World/Platforms/ProjectDescription.js';




const splashScreen = document.getElementById('splash-screen');
const splashText = document.getElementById('splash-text');
const loadingBarContainer = document.getElementById('loading-bar-container');
const loadingBar = document.getElementById('loading-bar');
const loadingStatus = document.getElementById('loading-status');
const canvas = document.getElementById('game-canvas');

const handleMouseOver = () => { splashText.innerText = 'KLIK OM TE STARTEN'; };
const handleMouseOut = () => { splashText.innerText = 'NOAH'; };

splashText.addEventListener('mouseover', handleMouseOver);
splashText.addEventListener('mouseout', handleMouseOut);

splashScreen.addEventListener('click', () => {
  initGame();
});

function initGame() {
  canvas.style.display = 'block';

  splashText.innerText = "NOAH'S PORTFOLIO OPSTARTEN...";
  loadingBarContainer.style.display = 'block';
  loadingStatus.style.opacity = '1';
  splashText.style.cursor = 'default';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  
  const inputManager = new InputManager();
  let player, controls, thirdPersonCamera, solidText, triggerPad;
  let platformA, platformB;
  
  const physicsWorld = new CANNON.World({ gravity: new CANNON.Vec3(0, -60, 0) });
  let cannonDebugger = null;

  const loadingManager = new THREE.LoadingManager();


  loadingManager.onProgress = (url, loaded, total) => {
    const progress = (loaded / total) * 100;
    loadingBar.style.width = `${progress}%`;
    loadingStatus.innerText = `Laden... ${Math.round(progress)}%`;
  };
  
  new World(scene); 
  platformA = new PlatformA(scene, physicsWorld);
  platformB = new PlatformB(scene, physicsWorld);

  const triggerPadPosition = new THREE.Vector3(9, 1.1, 4);
  const tweenGroup = new TWEEN.Group();
  
  const bridge = new Bridge(scene, physicsWorld, tweenGroup);

  const projectsText = new TriggerText(scene, physicsWorld, 'PROJECTEN', () => {
    projectsText.recreate('PROJECTEN', projectsText.textProperties.size, projectsText.textProperties.height, 23.5, 4.5, -7, -1.6);
  });
  
  const hobbiesText = new TriggerText(scene, physicsWorld, "HOBBY'S", () => {
    hobbiesText.recreate("HOBBY'S", hobbiesText.textProperties.size, hobbiesText.textProperties.height, -1.5, 4.5, 20, 0.04);
  });
  
  // Maak de ProjectText-instantie voor "Project 3"
  const textPosition1 = new THREE.Vector3(44.9, 1.1, 10.4);
  const projectText1 = new ProjectText(
      scene, 
      "", 
      "", 
      textPosition1
  );

  // Pas de rotatie en schaal toe voor "Project 3"
  projectText1.mesh.rotation.set(-1.57159, 0.01840, -1.55159);
  projectText1.mesh.scale.set(1.9, 1.5, 1);
  projectText1.mesh.visible = false;

  // Maak de ProjectDescription-instantie voor Project 3
  const descPosition1 = new THREE.Vector3(44.9, 2.0, 15.0); // Pas de positie aan
  const projectDesc1 = new ProjectDescription(
      scene,
      "DE BESTE MANIER OM EEN THREE.JS ONTWIKKELAAR TE WORDEN EN VERBLUFFENDE 3D WEBSITES TE CREËREN.\n66 LESSEN VOOR EEN TOTAAL VAN 91 UUR VIDEO TUTORIALS OM VAN ABSOLUTE BEGINNER TOT GEVORDERDE THREE.JS ONTWIKKELAAR TE GAAN.",
      descPosition1
  );
  projectDesc1.mesh.rotation.set(-1.57159, 0.01840, -1.55159);
  projectDesc1.mesh.visible = false;


  // Maak een nieuwe ProjectText-instantie voor "Project 2"
  const textPosition2 = new THREE.Vector3(44.9, 1.1, -8.0);
  const projectText2 = new ProjectText(
      scene, 
      "", 
      "", 
      textPosition2
  );

  // Pas de rotatie en schaal toe voor "Project 2"
  projectText2.mesh.rotation.set(-1.57159, 0.01840, -1.55159);
  projectText2.mesh.scale.set(2.6, 1.5, 1);
  projectText2.mesh.visible = false;

  // Maak de ProjectDescription-instantie voor Project 2
  const descPosition2 = new THREE.Vector3(44.9, 2.0, -3.0);
  const projectDesc2 = new ProjectDescription(
      scene,
      "EEN INNOVATIEF VR-PROJECT GEBASEERD OP EEN ONTWIKKELINGSAANPAK DOOR GEBRUIK TE MAKEN VAN THREE.JS EN REACT.",
      descPosition2
  );
  projectDesc2.mesh.rotation.set(-1.57159, 0.01840, -1.55159);
  projectDesc2.mesh.visible = false;

  // Maak de ProjectText-instantie voor "Project 1"
  const textPosition3 = new THREE.Vector3(34.6, 1.2, -13.3);
  const projectText3 = new ProjectText(
      scene, 
      "", 
      "", 
      textPosition3
  );

  projectText3.mesh.rotation.set(-1.57159, 0.01840, 0.01840);
  projectText3.mesh.scale.set(1.9, 1.5, 1);
  projectText3.mesh.visible = false;

  // Maak de ProjectDescription-instantie voor Project 1
  const descPosition3 = new THREE.Vector3(34.6, 1.5, -18.3);
  const projectDesc3 = new ProjectDescription(
      scene,
      "EEN WEBGEBASEERDE SIMULATIE OM DE FYSICA EN ZWAARTEKRACHT VAN PLANETEN TE DEMONSTREREN MET BEHULP VAN CANNON-ES.",
      descPosition3
  );
  projectDesc3.mesh.rotation.set(-1.57159, 0.01840, 0.01840);
  projectDesc3.mesh.visible = false;
  
  triggerPad = new TriggerPad(scene, physicsWorld, platformB, bridge, triggerPadPosition, tweenGroup);
  solidText = new SolidText(scene, physicsWorld, loadingManager);

  player = new Player(scene, physicsWorld, loadingManager, () => {
      thirdPersonCamera = new ThirdPersonCamera(camera, player.mesh);
      controls = new PlayerControls(player, inputManager); 
      
      const guiManager = new GUIManager(
          player,
          thirdPersonCamera,
          solidText,
          triggerPad,
          platformA,
          platformB,
          projectsText,
          hobbiesText,
          bridge,
          physicsWorld,
          scene,
          projectText1,
          projectText2,
          projectText3,
          projectDesc1,
          projectDesc2,
          projectDesc3  
      );
      
      const destroyDebugger = () => {
        if (cannonDebugger) {
          cannonDebugger._meshes.forEach(mesh => scene.remove(mesh));
          cannonDebugger = null;
        }
      };

      guiManager.setDebugToggleCallback((enabled) => {
          if (enabled) {
              cannonDebugger = new CannonDebugger(scene, physicsWorld);
          } else {
              destroyDebugger();
          }
      });
      
      const introManager = new IntroManager(player, thirdPersonCamera, controls);
      introManager.startIntro(() => {
          player.body.position.set(0, 1.5, 0);
          controls.canMove = true;
      });
  });
  
  loadingManager.onLoad = () => {
    splashText.removeEventListener('mouseover', handleMouseOver);
    splashText.removeEventListener('mouseout', handleMouseOut);

    setTimeout(() => {
        splashScreen.style.opacity = '0';
        splashScreen.addEventListener('transitionend', () => {
            splashScreen.style.display = 'none';
        }, { once: true });
        
        animate();
    }, 4000); 
  };

  const clock = new THREE.Clock();
  let isPlayerOnPad = false;
  const triggerRadius = 5;

  function animate() {
      const deltaTime = clock.getDelta();
      physicsWorld.step(1 / 60, deltaTime);
      
      tweenGroup.update();


    
      
      if (cannonDebugger) {
          cannonDebugger.update();
      }

      requestAnimationFrame(animate);

      if (player && player.body && triggerPad) {
          const distance = player.body.position.distanceTo(triggerPad.position);
          
          if (distance < triggerRadius) {
              if (!isPlayerOnPad) {
                  isPlayerOnPad = true;
                  triggerPad.onPlayerEnter(player);
              }
              if (inputManager.wasKeyJustPressed('Enter')) {
                  triggerPad.triggerAction();
                  

                  projectText1.mesh.visible = true;
                  projectText2.mesh.visible = true;
                  projectText3.mesh.visible = true;
                  projectDesc1.mesh.visible = true;
                  projectDesc2.mesh.visible = true;
                  projectDesc3.mesh.visible = true;
              }
          } else {
              if (isPlayerOnPad) {
                  isPlayerOnPad = false;
                  triggerPad.onPlayerLeave();
              }
          }
      }

      if (player && player.body && platformB.isSpawned) {
          const detectionRadius = 10;
          
          platformB.interactiveRectangles.forEach(rectangle => {
              const distance = player.body.position.distanceTo(rectangle.body.position);
              
              if (distance < detectionRadius) {
                  rectangle.onPlayerEnter();
                  if (inputManager.wasKeyJustPressed('Enter')) {
                      rectangle.triggerAction();
                  }
              } else {
                  rectangle.onPlayerLeave();
              }
          });
      }

      const respawnHeight = -20;
      if (player && player.body && player.body.position.y < respawnHeight) {
          player.body.velocity.set(0, 0, 0);
          player.body.angularVelocity.set(0, 0, 0);
          player.body.position.set(0, 5, 0);
      }

      if (controls && player && thirdPersonCamera && solidText && triggerPad) {
        controls.update();
        player.update();
        thirdPersonCamera.update();
        solidText.update();
        triggerPad.update();
        platformB.update();
        projectsText.update();
        hobbiesText.update();
      }
      
      inputManager.update();
      renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

