

import { SceneManager }       from './sceneManager.js';
import { ModelLoader }        from './modelLoader.js';
import { UIController }       from './uiController.js';
import { initPostProcessing } from './postprocessing.js';



function checkProtocol() {

    if (location.protocol === 'file:') {

        const overlay = document.createElement('div');
        overlay.className = 'protocol-warning';
        overlay.innerHTML =
            '<div class="pw-card">' +
                '<h2>Local server required</h2>' +
                '<p>This 3D app uses fetch() to load model files, which browsers block when opening HTML directly with file://.</p>' +
                '<p>Please launch the project using one of these methods:</p>' +
                '<ul>' +
                    '<li><strong>VS Code Live Server:</strong> right-click index.html &rarr; Open with Live Server</li>' +
                    '<li><strong>Python:</strong> <code>python -m http.server 8000</code></li>' +
                    '<li><strong>Node:</strong> <code>npx serve</code></li>' +
                '</ul>' +
                '<p>See HOW_TO_RUN.md for more details.</p>' +
            '</div>';
        document.body.appendChild(overlay);

        return false;
    }

    return true;
}



async function boot() {

    if (!checkProtocol()) return;

    const stage  = document.getElementById('stage');
    const loader = document.getElementById('stage-loader');

    try {

 
        const response = await fetch('data/products.json');
        if (!response.ok) {
            throw new Error('Failed to load products.json');
        }
        const productData = await response.json();

        const sceneManager = new SceneManager(stage, productData.scene);

        const modelLoader  = new ModelLoader(sceneManager);

        const ui = new UIController({
            sceneManager: sceneManager,
            modelLoader:  modelLoader,
            productData:  productData
        });

        
        initPostProcessing(sceneManager);

        await ui.selectProduct('can');

        if (loader) loader.classList.add('hidden');

    } catch (err) {
        console.error('Boot failed:', err);
        if (loader) {
            loader.innerHTML = '<p style="color:#ff6666;">Boot failed: ' + err.message + '</p>';
        }
    }
}


window.addEventListener('DOMContentLoaded', boot);
