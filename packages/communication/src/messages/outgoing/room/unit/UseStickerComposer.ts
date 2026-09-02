import { IMessageComposer } from '@nitrots/api';

export class UseStickerComposer implements IMessageComposer<ConstructorParameters<typeof UseStickerComposer>>
{
    private _data: ConstructorParameters<typeof UseStickerComposer>;

    constructor(stickerId: number)
    {
        this._data = [stickerId];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
