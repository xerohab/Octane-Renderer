import { TextureSource } from 'pixi.js';

export type DprScaleMode = 'nearest' | 'linear';

export const GetDesiredScaleMode = (): DprScaleMode => 'nearest';

export const GetDesiredResolution = (): number => Math.max(1, Number(window.devicePixelRatio) || 1);

export const StartDprRenderingModeWatcher = (): void =>
{
    TextureSource.defaultOptions.scaleMode = GetDesiredScaleMode();

    if(typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const watch = (): void =>
    {
        const media = window.matchMedia(`(resolution: ${ window.devicePixelRatio }dppx)`);

        const onChange = (): void =>
        {
            media.removeEventListener('change', onChange);

            window.dispatchEvent(new Event('resize'));

            watch();
        };

        media.addEventListener('change', onChange);
    };

    watch();
};
