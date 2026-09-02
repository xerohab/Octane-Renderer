import { AutoDetectOptions, Renderer, Texture, autoDetectRenderer } from 'pixi.js';
import { GetDesiredScaleMode } from './DprRenderingMode';

let renderer: Renderer = null;

const patchGlTextureSystem = (r: Renderer): void =>
{
    const textureSystem = (r as any).texture;

    if(!textureSystem) return;

    const proto = Object.getPrototypeOf(textureSystem);

    if(!proto) return;

    const origUpdateStyle = proto.updateStyle;

    if(origUpdateStyle && !proto.__patchedUpdateStyle)
    {
        proto.updateStyle = function(source: any, firstCreation: boolean)
        {
            if(!source || source.destroyed || !source.style) return;

            return origUpdateStyle.call(this, source, firstCreation);
        };

        proto.__patchedUpdateStyle = true;
    }

    const origBindSource = proto.bindSource;

    if(origBindSource && !proto.__patchedBindSource)
    {
        proto.bindSource = function(source: any, location = 0)
        {
            if(!source || source.destroyed || !source.style)
            {
                source = Texture.EMPTY.source;
            }
            else if(!source.nitroFixedScaleMode)
            {
                const scaleMode = GetDesiredScaleMode();

                if(source.style.scaleMode !== scaleMode)
                {
                    source.style.scaleMode = scaleMode;
                    source.style.update();
                }
            }

            return origBindSource.call(this, source, location);
        };

        proto.__patchedBindSource = true;
    }
};

const updateCanvasImageRendering = (r: Renderer, resolution?: number): void =>
{
    const canvas = r.canvas;

    if(!canvas) return;

    // Pixi already renders into a DPR-sized backing buffer through the renderer
    // resolution + autoDensity settings. Do not apply a second nearest-neighbour
    // scaling step to the completed canvas.
    //
    // Individual Nitro textures still use nearest-neighbour sampling through
    // patchGlTextureSystem(), preserving Habbo/Nitro pixel-art assets.
    //
    // Leaving final presentation to the browser prevents integer-DPR / 4K
    // displays from becoming visibly more jagged at 100% browser zoom.
    canvas.style.imageRendering = 'auto';
};

const patchResizeSkip = (r: Renderer): void =>
{
    const origResize = r.resize.bind(r);

    r.resize = ((width: number, height: number, resolution?: number): void =>
    {
        origResize(width, height, resolution);

        updateCanvasImageRendering(r, resolution);

        const view = (r as any).view;
        const source = view?.texture?.source;

        if(!source) return;

        source.resizeCanvas?.();
        source.emit('resize', source);

        // Keep Pixi's screen rectangle in logical/CSS pixels.
        // source.width/source.height describe the backing render surface and can
        // differ from the logical viewport when DPR / browser zoom is not 1.
        // Overwriting view.screen with those values makes room/camera sizing
        // depend on DPR (for example 100% vs 80% browser zoom on a 4K display).
    }) as typeof r.resize;
};

export const PrepareRenderer = async (options: Partial<AutoDetectOptions>): Promise<Renderer> =>
{
    renderer = await autoDetectRenderer(options);

    // Keep nearest-neighbour presentation for integer DPR values. Fractional
    // DPR must allow the browser to composite the high-resolution backing
    // canvas normally or the finished room is unevenly pixel-scaled.
    updateCanvasImageRendering(renderer, Number((options as any).resolution));

    renderer.events?.destroy();

    patchGlTextureSystem(renderer);
    patchResizeSkip(renderer);

    return renderer;
};

export const GetRenderer = () => renderer;
