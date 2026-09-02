import { IGraphicAssetPalette } from '@nitrots/api';
import { GetRenderer } from '@nitrots/utils';
import { Texture } from 'pixi.js';

export class GraphicAssetPalette implements IGraphicAssetPalette
{
    private _palette: [number, number, number][];
    private _primaryColor: number;
    private _secondaryColor: number;

    constructor(palette: [number, number, number][], primaryColor: number, secondaryColor: number)
    {
        this._palette = palette;

        while(this._palette.length < 256)
        {
            this._palette.push([0, 0, 0]);
        }

        this._primaryColor = primaryColor;
        this._secondaryColor = secondaryColor;
    }

    public applyPalette(texture: Texture): Texture
    {
        const canvas = GetRenderer().texture.generateCanvas(texture);
        const ctx = canvas.getContext('2d');

        if(!ctx) return texture;

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        for(let i = 0; i < imageData.data.length; i += 4)
        {
            let paletteColor = this._palette[imageData.data[i + 1]];

            if(paletteColor === undefined)
            {
                paletteColor = [0, 0, 0];
            }

            imageData.data[i] = paletteColor[0];
            imageData.data[i + 1] = paletteColor[1];
            imageData.data[i + 2] = paletteColor[2];
        }

        ctx.putImageData(imageData, 0, 0);

        const newTexture = Texture.from(canvas);

        //@ts-ignore
        newTexture.source.hitMap = imageData.data;

        return newTexture;
    }

    public applyHybridPetPalette(texture: Texture, basePalette: GraphicAssetPalette): Texture
    {
        const canvas = GetRenderer().texture.generateCanvas(texture);
        const ctx = canvas.getContext('2d');

        if(!ctx) return texture;

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        let recoloredPixels = 0;
        let preservedPixels = 0;

        let lightPixels = 0;
        let midPixels = 0;
        let darkPixels = 0;

        for(let i = 0; i < imageData.data.length; i += 4)
        {
            if(imageData.data[i + 3] === 0) continue;

            const r = imageData.data[i];
            const g = imageData.data[i + 1];
            const b = imageData.data[i + 2];

            let paletteIndex = -1;

            /*
             * ============================================================
             * LIGHT CLOTHING SHADE
             * Target palette index: 10
             * ============================================================
             *
             * bb_hbx:
             *     37,160,220
             *
             * babymeisje:
             *     197,75,163
             *
             * bbwibb:
             *     40,176,227
             */
            if(
                (r === 37 && g === 160 && b === 220) ||
                (r === 197 && g === 75 && b === 163) ||
                (r === 40 && g === 176 && b === 227)
            )
            {
                paletteIndex = 10;
                lightPixels++;
            }

            /*
             * ============================================================
             * MID CLOTHING SHADE
             * Target palette index: 12
             * ============================================================
             *
             * bb_hbx:
             *     24,117,166
             *
             * babymeisje:
             *     156,53,127
             *
             * bbwibb:
             *     23,137,181
             */
            else if(
                (r === 24 && g === 117 && b === 166) ||
                (r === 156 && g === 53 && b === 127) ||
                (r === 23 && g === 137 && b === 181)
            )
            {
                paletteIndex = 12;
                midPixels++;
            }

            /*
             * ============================================================
             * DARK CLOTHING SHADE
             * Target palette index: 11
             * ============================================================
             *
             * bb_hbx:
             *     18,81,113
             *
             * babymeisje:
             *     113,39,93
             *
             * bbwibb:
             *     17,100,132
             */
            else if(
                (r === 18 && g === 81 && b === 113) ||
                (r === 113 && g === 39 && b === 93) ||
                (r === 17 && g === 100 && b === 132)
            )
            {
                paletteIndex = 11;
                darkPixels++;
            }

            /*
             * Anything else belongs to the original sprite.
             *
             * This preserves:
             * - skin
             * - hair
             * - eyes
             * - outlines
             * - highlights
             * - other sprite details
             */
            if(paletteIndex === -1)
            {
                preservedPixels++;
                continue;
            }

            const targetColor = this._palette[paletteIndex];

            /*
             * Don't replace a valid original colour with an empty palette
             * entry.
             */
            if(
                !targetColor ||
                (
                    targetColor[0] === 0 &&
                    targetColor[1] === 0 &&
                    targetColor[2] === 0
                )
            )
            {
                preservedPixels++;
                continue;
            }

            imageData.data[i] = targetColor[0];
            imageData.data[i + 1] = targetColor[1];
            imageData.data[i + 2] = targetColor[2];

            recoloredPixels++;
        }

        console.log('[BABY CLOTHING RECOLOR]', {
            basePrimaryColor: basePalette.primaryColor,
            selectedPrimaryColor: this.primaryColor,

            targetLight: this._palette[10],
            targetMid: this._palette[12],
            targetDark: this._palette[11],

            matchedLightPixels: lightPixels,
            matchedMidPixels: midPixels,
            matchedDarkPixels: darkPixels,

            recoloredPixels,
            preservedPixels
        });

        ctx.putImageData(imageData, 0, 0);

        const newTexture = Texture.from(canvas);

        //@ts-ignore
        newTexture.source.hitMap = imageData.data;

        return newTexture;
    }

    public get primaryColor(): number
    {
        return this._primaryColor;
    }

    public get secondaryColor(): number
    {
        return this._secondaryColor;
    }
}