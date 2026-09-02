import { IMessageComposer } from '@nitrots/api';

export class SanctionBotProfilesRequestComposer
    implements IMessageComposer<ConstructorParameters<typeof SanctionBotProfilesRequestComposer>>
{
    private _data: ConstructorParameters<typeof SanctionBotProfilesRequestComposer>;

    constructor()
    {
        this._data = [];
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
