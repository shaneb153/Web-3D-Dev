
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


export class SceneManager {

    constructor(container, sceneConfig) {

        this.container = container;
        this.config    = sceneConfig;

        this.scene   = new THREE.Scene();
        this.cameras = {};
        this.lights  = {};
        this.activeCamera = null;

      
        this.clock = new THREE.Clock();
        this.animationCallbacks = [];

        // Set everything up
        this.initRenderer();
        this.initScene();
        this.initCameras();
        this.initLights();
        this.initGround();
        this.initControls();

        window.addEventListener('resize', () => this.onResize());

        this.startRenderLoop();
    }


    initRenderer() {

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);

        this.renderer.shadowMap.enabled = true;

        this.renderer.outputColorSpace = THREE.SRGBColorSpace;

        this.container.appendChild(this.renderer.domElement);
    }


    initScene() {
        
        this.scene.background = new THREE.Color(this.config.background);
    }


    initCameras() {

        const aspect = this.container.clientWidth / this.container.clientHeight;

        const perspective = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
        perspective.position.set(0, 2, 6);
        perspective.name = 'Default';
        this.cameras.Default = perspective;

        const closeup = new THREE.PerspectiveCamera(30, aspect, 0.1, 100);
        closeup.position.set(0, 1.5, 4);
        closeup.name = 'closeup';
        this.cameras.closeup = closeup;

        const f = 2.5;
        const ortho = new THREE.OrthographicCamera(
            -f * aspect, f * aspect,
             f, -f,
             0.1, 100
        );
        ortho.position.set(0, 2, 6);
        ortho.name = 'Front';
        this.cameras.Front = ortho;
        this.activeCamera = perspective;
    }


    initLights() {



        const ambient = new THREE.AmbientLight(0xffffff, 6);
        this.scene.add(ambient);
        this.lights.ambient = ambient;

        const key = new THREE.DirectionalLight(0xffffff, 1.2);
        key.position.set(4, 6, 4);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        this.scene.add(key);
        this.lights.key = key;

        const spot = new THREE.SpotLight(0xc89800, 2, 10, Math.PI / 6, 0.4);
        spot.position.set(-3, 4, 2);
        spot.target.position.set(0, 0.5, 0);
        this.scene.add(spot);
        this.scene.add(spot.target);
        this.lights.spot = spot;
    }


    initGround() {

       
        const geo = new THREE.PlaneGeometry(10, 10);
        const mat = new THREE.MeshStandardMaterial({ color: 0x222222 });
        const ground = new THREE.Mesh(geo, mat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }


    initControls() {

        
        this.controls = new OrbitControls(this.activeCamera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.target.set(0, 1, 0);


        this.controls.minDistance = 1.5;
        this.controls.maxDistance = 10;

        this.controls.maxPolarAngle = Math.PI / 2;

        this.controls.update();
    }


    onResize() {

        const w = this.container.clientWidth;
        const h = this.container.clientHeight;
        const aspect = w / h;

        this.cameras.perspective.aspect = aspect;
        this.cameras.perspective.updateProjectionMatrix();

        this.cameras.closeup.aspect = aspect;
        this.cameras.closeup.updateProjectionMatrix();

        const f = 2.5;
        this.cameras.orthographic.left   = -f * aspect;
        this.cameras.orthographic.right  =  f * aspect;
        this.cameras.orthographic.top    =  f;
        this.cameras.orthographic.bottom = -f;
        this.cameras.orthographic.updateProjectionMatrix();

        this.renderer.setSize(w, h);
    }


    startRenderLoop() {

        
        const tick = () => {

            const delta = this.clock.getDelta();
            this.controls.update();

          
            for (let i = 0; i < this.animationCallbacks.length; i++) {
                this.animationCallbacks[i](delta);
            }

            if (this.renderOverride) {
                this.renderOverride(delta);
            } else {
                this.renderer.render(this.scene, this.activeCamera);
            }
            requestAnimationFrame(tick);
        };

        tick();
    }




    setCamera(name) {
        if (!this.cameras[name]) return;
        this.activeCamera = this.cameras[name];
        this.controls.object = this.activeCamera;
        this.controls.update();
    }


    cycleCamera() {
        const order = ['Default', 'closeup', 'Front'];
        const i = order.indexOf(this.activeCamera.name);
        const next = order[(i + 1) % order.length];
        this.setCamera(next);
        return next;
    }


    addAnimationCallback(fn) {
        this.animationCallbacks.push(fn);
    }


    add(object)    { this.scene.add(object); }
    remove(object) { this.scene.remove(object); }
}
