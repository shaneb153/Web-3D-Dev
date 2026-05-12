

import { EffectComposer }   from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }       from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass }  from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass }       from 'three/addons/postprocessing/OutputPass.js';
import * as THREE           from 'three';


export function initPostProcessing(sceneManager) {

    const renderer = sceneManager.renderer;
    const w = sceneManager.container.clientWidth;
    const h = sceneManager.container.clientHeight;

   
    const composer = new EffectComposer(renderer);
    composer.setSize(w, h);

    const renderPass = new RenderPass(sceneManager.scene, sceneManager.activeCamera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(w, h),
        0.6,   
        0.4,    
        0.25    
    );
    composer.addPass(bloomPass);

    composer.addPass(new OutputPass());


    let bloomEnabled = true;

    sceneManager.renderOverride = (delta) => {

        
        renderPass.camera = sceneManager.activeCamera;

        if (bloomEnabled) {
            composer.render(delta);
        } else {
            renderer.render(sceneManager.scene, sceneManager.activeCamera);
        }
    };


    window.addEventListener('resize', () => {
        const newW = sceneManager.container.clientWidth;
        const newH = sceneManager.container.clientHeight;
        composer.setSize(newW, newH);
        bloomPass.setSize(newW, newH);
    });


    
    window.addEventListener('pr:toggle-bloom', (e) => {
        bloomEnabled = e.detail.on;
    });
}