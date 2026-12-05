export interface EnsureUIOptions {
    toMount: Array<{ anchor: string, ui: IntegratedContentScriptUi<any> }>;
    toHide?: Array<string>;
    toWatch?: Array<string>;
    isGGSR?: () => boolean;
}

export const ensureUI = ({ toMount, toHide = [], toWatch = [], isGGSR = () => true }: EnsureUIOptions) => {
    return (_mutations: MutationRecord[], obs: MutationObserver) => {
        if (!isGGSR()) return;
        for (const {anchor, ui} of toMount) {
            const el = document.querySelector<HTMLElement>(anchor);
            if (el && ui && !document.contains(ui.wrapper)) {
                ui.remove();
                ui.mount();
            }
        }
        for (const selector of toHide) {
            const el = document.querySelector<HTMLElement>(selector);
            if (el) el.setAttribute('style', 'display: none;');
        }
        for (const selector of toWatch) {
            const el = document.querySelector<HTMLElement>(selector);
            if (el) obs.observe(el, { childList: true, subtree: false });
        }
    };
}