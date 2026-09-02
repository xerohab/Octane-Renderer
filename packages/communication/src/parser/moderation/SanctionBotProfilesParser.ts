import { IMessageDataWrapper, IMessageParser } from '@nitrots/api';

export interface ISanctionBotProfile
{
    id: number;
    profileName: string;
    botName: string;
    botId: number;
    speechEnabled: boolean;
    speechInterval: number;
}

export class SanctionBotProfilesParser
    implements IMessageParser
{
    private _profiles: ISanctionBotProfile[] = [];

    public flush(): boolean
    {
        this._profiles = [];

        return true;
    }

    public parse(
        wrapper: IMessageDataWrapper): boolean
    {
        this._profiles = [];

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._profiles.push({
                id: wrapper.readInt(),
                profileName: wrapper.readString(),
                botName: wrapper.readString(),
                botId: wrapper.readInt(),
                speechEnabled: wrapper.readBoolean(),
                speechInterval: wrapper.readInt()
            });
        }

        return true;
    }

    public get profiles(): ISanctionBotProfile[]
    {
        return this._profiles;
    }
}
