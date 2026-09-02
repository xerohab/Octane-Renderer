import { IMessageEvent } from '@nitrots/api';
import { MessageEvent } from '@nitrots/events';
import { SanctionBotProfilesParser } from '../../../parser/moderation/SanctionBotProfilesParser';

export class SanctionBotProfilesEvent
    extends MessageEvent
    implements IMessageEvent
{
    constructor(
        callBack: (
            event: SanctionBotProfilesEvent
        ) => void)
    {
        super(
            callBack,
            SanctionBotProfilesParser
        );
    }

    public getParser(): SanctionBotProfilesParser
    {
        return this.parser as SanctionBotProfilesParser;
    }
}
