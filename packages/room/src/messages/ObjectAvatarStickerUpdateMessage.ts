import { ObjectStateUpdateMessage } from './ObjectStateUpdateMessage';

export class ObjectAvatarStickerUpdateMessage extends ObjectStateUpdateMessage
{
    private _stickerId: number;

    constructor(stickerId: number)
    {
        super();

        this._stickerId = stickerId;
    }

    public get stickerId(): number
    {
        return this._stickerId;
    }
}
