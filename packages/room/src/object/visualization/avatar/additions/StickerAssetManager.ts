import { GetConfiguration } from '@nitrots/configuration';
import { Texture } from 'pixi.js';

export interface StickerDefinition
{
    id: number;
    name: string;
    category: string;
    image: string;
}

export class StickerAssetManager
{
    private static _instance: StickerAssetManager = null;

    private _definitions = new Map<number, StickerDefinition>();
    private _textures = new Map<string, Texture>();
    private _loading = new Map<string, Promise<Texture>>();
    private _catalogLoading: Promise<void> = null;
    private _catalogLoaded = false;

    public static getInstance(): StickerAssetManager
    {
        if(!this._instance) this._instance = new StickerAssetManager();

        return this._instance;
    }

    public preload(): Promise<void>
    {
        if(this._catalogLoaded) return Promise.resolve();

        if(!this._catalogLoading)
        {
            this._catalogLoading = this.loadCatalog()
                .catch(() => {})
                .finally(() =>
                {
                    this._catalogLoading = null;
                });
        }

        return this._catalogLoading;
    }

    public getDefinition(stickerId: number): StickerDefinition
    {
        return this._definitions.get(stickerId) || null;
    }

    public getTexture(stickerId: number, small: boolean = false): Texture
    {
        const key = `${ stickerId }:${ small ? 'small' : 'large' }`;
        const existing = this._textures.get(key);

        if(existing) return existing;

        const definition = this.getDefinition(stickerId);

        if(definition) this.beginTextureLoad(definition, small);

        return null;
    }

    private async loadCatalog(): Promise<void>
    {
        const url = `${ this.getBaseUrl() }stickers.json`;

        const response = await fetch(url, {
            credentials: 'omit',
            cache: 'no-store'
        });

        if(!response.ok) throw new Error(`Unable to load sticker catalog: ${ response.status }`);

        const payload = await response.json();
        const stickers = Array.isArray(payload?.stickers) ? payload.stickers : [];

        this._definitions.clear();

        for(const raw of stickers)
        {
            const id = Number(raw?.id);
            const name = `${ raw?.name || '' }`.trim();
            const category = `${ raw?.category || 'General' }`.trim();
            const image = `${ raw?.image || '' }`.trim();

            if(!Number.isInteger(id) || id <= 0 || id > 1000000) continue;
            if(!name || !image) continue;

            if(image.includes('://') || image.startsWith('/') || image.includes('..')) continue;

            this._definitions.set(id, {
                id,
                name,
                category,
                image
            });
        }

        this._catalogLoaded = true;
    }

    private beginTextureLoad(definition: StickerDefinition, small: boolean): void
    {
        const key = `${ definition.id }:${ small ? 'small' : 'large' }`;

        if(this._textures.has(key) || this._loading.has(key)) return;

        const promise = this.loadImageTexture(definition, small)
            .then(texture =>
            {
                if(texture) this._textures.set(key, texture);

                return texture;
            })
            .finally(() =>
            {
                this._loading.delete(key);
            });

        this._loading.set(key, promise);
    }

    private loadImageTexture(definition: StickerDefinition, small: boolean): Promise<Texture>
    {
        return new Promise(resolve =>
        {
            const image = new Image();

            image.onload = () =>
            {
                try
                {
                    if(!small)
                    {
                        resolve(Texture.from(image));
                        return;
                    }

                    const width = Math.max(1, Math.round(image.naturalWidth * 0.5));
                    const height = Math.max(1, Math.round(image.naturalHeight * 0.5));

                    const canvas = document.createElement('canvas');

                    canvas.width = width;
                    canvas.height = height;

                    const context = canvas.getContext('2d');

                    if(!context)
                    {
                        resolve(Texture.from(image));
                        return;
                    }

                    context.imageSmoothingEnabled = false;
                    context.clearRect(0, 0, width, height);
                    context.drawImage(image, 0, 0, width, height);

                    resolve(Texture.from(canvas));
                }
                catch
                {
                    resolve(null);
                }
            };

            image.onerror = () => resolve(null);
            image.src = `${ this.getBaseUrl() }${ definition.image }`;
        });
    }

    private getBaseUrl(): string
    {
        const root = GetConfiguration().getValue<string>('stickers.asset.root', '/client/stickers/');
        const hash = GetConfiguration().getValue<string>('stickers.asset.hash', 'default');

        let normalizedRoot = `${ root || '/client/stickers/' }`;

        if(!normalizedRoot.endsWith('/')) normalizedRoot += '/';

        const normalizedHash = `${ hash || '' }`.replace(/^\/+|\/+$/g, '');

        return normalizedHash
            ? `${ normalizedRoot }${ normalizedHash }/`
            : normalizedRoot;
    }
}
