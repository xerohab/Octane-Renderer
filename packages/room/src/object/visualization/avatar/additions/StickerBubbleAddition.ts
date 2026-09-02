import { AvatarAction, IRoomObjectSprite } from '@nitrots/api';
import { Texture } from 'pixi.js';
import { AvatarVisualization } from '../AvatarVisualization';
import { IAvatarAddition } from './IAvatarAddition';
import { StickerAssetManager } from './StickerAssetManager';

export class StickerBubbleAddition implements IAvatarAddition
{
    private static INTRO_DURATION_MS = 180;
    private static INTRO_OFFSET_Y = 12;
    private static LARGE_OFFSET_Y = -132;
    private static SMALL_OFFSET_Y = -68;
    private static RELATIVE_DEPTH = -0.21;

    private _texture: Texture = null;
    private _scale = 64;
    private _startedAt = Date.now();

    constructor(
        private _id: number,
        private _stickerId: number,
        private _triggerSequence: number,
        private _visualization: AvatarVisualization)
    {
        StickerAssetManager.getInstance().preload();
    }

    public dispose(): void
    {
        this._texture = null;
        this._visualization = null;
    }

    public update(sprite: IRoomObjectSprite, scale: number): void
    {
        if(!sprite) return;

        this._scale = scale;

        this.apply(sprite);
    }

    public animate(sprite: IRoomObjectSprite): boolean
    {
        if(!sprite) return false;

        this.apply(sprite);

        return true;
    }

    private apply(sprite: IRoomObjectSprite): void
    {
        const small = this._scale < 48;

        this._texture = StickerAssetManager.getInstance().getTexture(this._stickerId, small);

        if(!this._texture)
        {
            StickerAssetManager.getInstance().preload();
            sprite.visible = false;
            return;
        }

        const elapsed = Date.now() - this._startedAt;
        const progress = Math.min(1, Math.max(0, elapsed / StickerBubbleAddition.INTRO_DURATION_MS));

        let offsetY = small
            ? StickerBubbleAddition.SMALL_OFFSET_Y
            : StickerBubbleAddition.LARGE_OFFSET_Y;

        const additionScale = small ? 32 : 64;

        if(this._visualization.posture === AvatarAction.POSTURE_SIT)
        {
            offsetY += (additionScale / 2);
        }
        else if(this._visualization.posture === AvatarAction.POSTURE_LAY)
        {
            offsetY += additionScale;
        }

        const introOffset = Math.round((1 - progress) * StickerBubbleAddition.INTRO_OFFSET_Y);

        sprite.texture = this._texture;
        sprite.offsetX = -Math.round(this._texture.width / 2);
        sprite.offsetY = offsetY + introOffset;
        sprite.relativeDepth = StickerBubbleAddition.RELATIVE_DEPTH;
        sprite.alpha = Math.round(255 * progress);
        sprite.visible = true;
    }

    public get id(): number
    {
        return this._id;
    }

    public get stickerId(): number
    {
        return this._stickerId;
    }

    public get triggerSequence(): number
    {
        return this._triggerSequence;
    }
}
