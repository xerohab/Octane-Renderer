import { IMessageDataWrapper, IMessageParser } from '@nitrots/api';

export class RoomUnitStickerParser implements IMessageParser
{
    private _unitId: number;
    private _stickerId: number;

    public flush(): boolean
    {
        this._unitId = -1;
        this._stickerId = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._unitId = wrapper.readInt();
        this._stickerId = wrapper.readInt();

        return true;
    }

    public get unitId(): number
    {
        return this._unitId;
    }

    public get stickerId(): number
    {
        return this._stickerId;
    }
}
