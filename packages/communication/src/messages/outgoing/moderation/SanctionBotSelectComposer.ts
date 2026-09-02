import { IMessageComposer } from '@nitrots/api';

export class SanctionBotSelectComposer
    implements IMessageComposer<ConstructorParameters<typeof SanctionBotSelectComposer>>
{
    private _data: ConstructorParameters<typeof SanctionBotSelectComposer>;

    constructor(
        targetUserId: number,
        sanctionBotId: number)
    {
        this._data = [
            targetUserId,
            sanctionBotId
        ];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
