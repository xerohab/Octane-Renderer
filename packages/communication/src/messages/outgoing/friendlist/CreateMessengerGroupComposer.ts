import { IMessageComposer } from '@nitrots/api';
import { OutgoingHeader } from '../OutgoingHeader';

export class CreateMessengerGroupComposer implements IMessageComposer<(string | number)[]>
{
    private _data: (string | number)[];

    constructor(groupName: string, memberIds: number[])
    {
        this._data = [
            groupName,
            memberIds.length,
            ...memberIds
        ];
    }

    public getMessageArray(): (string | number)[]
    {
        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }

    public get header(): number
    {
        return OutgoingHeader.CREATE_MESSENGER_GROUP;
    }
}
