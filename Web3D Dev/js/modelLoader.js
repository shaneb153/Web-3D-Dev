

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';


export class ModelLoader {

    constructor(sceneManager) {

        this.sceneManager = sceneManager;
        this.loader = new GLTFLoader();


        this.cache = new Map();

        this.activeId      = null;
        this.activeObject  = null;
        this.activeMixer   = null;
        this.isWireframe   = false;
    }


    async load(productConfig) {

        const id = productConfig.id;

        if (this.cache.has(id)) {
            return this.cache.get(id);
        }

        try {

            const gltf = await this.loadGLTF(productConfig.modelPath);
            const obj  = gltf.scene;

            obj.scale.setScalar(productConfig.scale || 1);

            
            obj.traverse(node => {
                if (node.isMesh) {
                    node.castShadow    = true;
                    node.receiveShadow = true;
                    node.userData.originalMaterial = node.material;

                    if (node.material) {
                        node.material.roughness = 0.05;
                        node.material.metalness = 0.9;
                    }

                    node.userData.originalMaterial = node.material;
                }
            });

       
            const box    = new THREE.Box3().setFromObject(obj);
            const centre = box.getCenter(new THREE.Vector3());
            obj.position.x -= centre.x;
            obj.position.z -= centre.z;
            obj.position.y -= box.min.y;

            const entry = {
                id:         id,
                object3D:   obj,
                animations: gltf.animations || [],
                mixer:      gltf.animations && gltf.animations.length > 0
                                ? new THREE.AnimationMixer(obj)
                                : null,
                size:       box.getSize(new THREE.Vector3())
            };

            this.cache.set(id, entry);
            return entry;

        } catch (err) {
            
            console.warn('Could not load ' + productConfig.modelPath + ', using placeholder.');
            const entry = {
                id:         id,
                object3D:   this.buildPlaceholder(id),
                animations: [],
                mixer:      null
            };
            this.cache.set(id, entry);
            return entry;
        }
    }


    loadGLTF(path) {
    
        return new Promise((resolve, reject) => {
            this.loader.load(path, resolve, undefined, reject);
        });
    }


    
    buildPlaceholder(id) {

        const mat = new THREE.MeshStandardMaterial({
            color:     0x222222,
            roughness: 0.5,
            metalness: 0.6
        });

        let geometry;
        let h;

        if (id === 'can') {
            geometry = new THREE.CylinderGeometry(0.35, 0.35, 1.2, 32);
            h = 0.6;
        }
        else if (id === 'waterbottle') {
            geometry = new THREE.CylinderGeometry(0.4, 0.4, 1.5, 32);
            h = 0.75;
        }
        else {
            // large bottle
            geometry = new THREE.CylinderGeometry(0.5, 0.5, 2, 32);
            h = 1;
        }

        const mesh = new THREE.Mesh(geometry, mat);
        mesh.position.y    = h;
        mesh.castShadow    = true;
        mesh.receiveShadow = true;
        mesh.userData.originalMaterial = mat;
        return mesh;
    }


    async setActive(productConfig) {

        const entry = await this.load(productConfig);

        if (this.activeObject) {
            this.sceneManager.remove(this.activeObject);
        }
        if (this.activeMixer) {
            this.activeMixer.stopAllAction();
        }

        this.activeId     = entry.id;
        this.activeObject = entry.object3D;
        this.activeMixer  = entry.mixer;

        this.sceneManager.add(this.activeObject);

        
        if (this.activeMixer && !entry.mixerHooked) {
            this.sceneManager.addAnimationCallback(delta => {
                if (this.activeMixer === entry.mixer) {
                    entry.mixer.update(delta);
                }
            });
            entry.mixerHooked = true;
        }

        if (this.isWireframe) this.setWireframe(true);

        return entry;
    }



    
    setWireframe(enabled) {

        this.isWireframe = enabled;
        if (!this.activeObject) return;

        this.activeObject.traverse(node => {

            if (!node.isMesh) return;

            if (enabled) {
                
                if (!node.userData.wireframeMaterial) {
                    node.userData.wireframeMaterial = new THREE.MeshBasicMaterial({
                        color:     0xc89800,
                        wireframe: true
                    });
                }
                node.material = node.userData.wireframeMaterial;
            }
            else {
                if (node.userData.originalMaterial) {
                    node.material = node.userData.originalMaterial;
                }
            }
        });
    }











setGlossy(enabled) {

    this.isGlossy = enabled;
    if (!this.activeObject) return;

    this.activeObject.traverse(node => {

        if (!node.isMesh) return;

        const mat = node.userData.originalMaterial;
        if (!mat) return;

        if (mat.userData.savedRoughness === undefined) {
            mat.userData.savedRoughness = mat.roughness;
            mat.userData.savedMetalness = mat.metalness;
        }

        if (enabled) {
            mat.roughness = 1.25;
            mat.metalness = 0.9;
        } else {
            mat.roughness = mat.userData.savedRoughness = 0.05;
            mat.metalness = mat.userData.savedMetalness = 0.9;
        }

        mat.needsUpdate = true;
    });
}    



    playAnimation() {

       
        const entry = this.cache.get(this.activeId);
        if (entry && this.activeMixer && entry.animations.length > 0) {
            this.activeMixer.stopAllAction();
            const clip   = entry.animations[0];
            const action = this.activeMixer.clipAction(clip);
            action.reset();
            action.setLoop(THREE.LoopOnce, 1);
            action.clampWhenFinished = true;
            action.play();
            return;
        }

        if (!this.activeObject) return;
        const obj       = this.activeObject;
        const startTime = performance.now();
        const duration  = 1500;

        const step = () => {
            const t = Math.min(1, (performance.now() - startTime) / duration);
            obj.rotation.y = t * Math.PI * 2;
            if (t < 1) requestAnimationFrame(step);
        };
        step();
    }
}









