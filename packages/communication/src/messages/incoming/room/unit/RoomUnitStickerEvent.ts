import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { RoomUnitStickerParser } from '../../../parser';

export class RoomUnitStickerEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, RoomUnitStickerParser);
    }

    public getParser(): RoomUnitStickerParser
    {
        return this.parser as RoomUnitStickerParser;
    }
}
