

export class UIController {

    constructor(options) {

        this.sceneManager = options.sceneManager;
        this.modelLoader  = options.modelLoader;
        this.productData  = options.productData;

        this.dom = {
            productBtns:  document.querySelectorAll('.product-btn'),
            infoTitle:    document.getElementById('info-title'),
            infoMeta:     document.getElementById('info-meta'),
            infoBody:     document.getElementById('info-body'),
            audioCrack:   document.getElementById('audio-crack'),
            btnWireframe: document.getElementById('btn-wireframe'),
            btnSpotlight: document.getElementById('btn-spotlight'),
            btnAmbient:   document.getElementById('btn-ambient'),
            btnCamera:    document.getElementById('btn-camera'),
            btnAnimate:   document.getElementById('btn-animate'),
            btnSound:     document.getElementById('btn-sound'),
            btnAura:      document.getElementById('btn-aura'),
            btnBloom:     document.getElementById('btn-bloom')
        };

        this.bindProductButtons();
        this.bindControlButtons();
    }


    bindProductButtons() {
        
        this.dom.productBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.model;
                this.selectProduct(id);
            });
        });
    }


    async selectProduct(id) {

        const config = this.productData.products[id];
        if (!config) return;

        // Update which button is shown as active
        this.dom.productBtns.forEach(b => {
            const isActive = b.dataset.model === id;
            b.classList.toggle('active', isActive);
            b.setAttribute('aria-selected', String(isActive));
        });

        const entry = await this.modelLoader.setActive(config);


        if (entry.size) {
            console.log('Model "' + id + '" size (x,y,z):',
                entry.size.x.toFixed(2),
                entry.size.y.toFixed(2),
                entry.size.z.toFixed(2));
        }


        const cam = this.sceneManager.activeCamera;
        cam.position.set(
            config.cameraPosition[0],
            config.cameraPosition[1],
            config.cameraPosition[2]
        );
        this.sceneManager.controls.target.set(
            config.cameraTarget[0],
            config.cameraTarget[1],
            config.cameraTarget[2]
        );
        this.sceneManager.controls.update();




        this.dom.infoTitle.textContent = config.name;
        this.dom.infoMeta.textContent  = config.meta;
        this.dom.infoBody.textContent  = config.description;

        if (config.audio && this.dom.audioCrack) {
            this.dom.audioCrack.src = config.audio;
        }
    }






    togglePressed(btn) {
        const next = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(next));
        return next;
    }


    bindControlButtons() {
        this.dom.btnWireframe.addEventListener('click', () => {
            const on = this.togglePressed(this.dom.btnWireframe);
            this.modelLoader.setWireframe(on);
        });

        this.dom.btnSpotlight.addEventListener('click', () => {
            const on = this.togglePressed(this.dom.btnSpotlight);
            this.sceneManager.lights.spot.visible = on;
        });

        this.dom.btnAmbient.addEventListener('click', () => {
            const on = this.togglePressed(this.dom.btnAmbient);
            this.sceneManager.lights.ambient.visible = on;
        });

        this.dom.btnCamera.addEventListener('click', () => {
            const next = this.sceneManager.cycleCamera();
            this.dom.btnCamera.textContent = 'Camera: ' + next;
        });

        this.dom.btnAnimate.addEventListener('click', () => {
            this.modelLoader.playAnimation();
        });

        this.dom.btnSound.addEventListener('click', () => {
            this.playCrackSound();
        });

       

        this.dom.btnAura.addEventListener('click', () => {
            const on = this.togglePressed(this.dom.btnAura);
            this.modelLoader.setGlossy(on);
        });

        this.dom.btnBloom.addEventListener('click', () => {
            const on = this.togglePressed(this.dom.btnBloom);
            window.dispatchEvent(new CustomEvent('pr:toggle-bloom', { detail: { on: on } }));
        });
    }


    playCrackSound() {
        const audio = this.dom.audioCrack;
        if (!audio || !audio.src) return;

        audio.currentTime = 0;

        audio.play().catch(() => {});
    }
}
