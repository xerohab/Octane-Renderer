import { IMessageEvent } from '@octane/api';
import { MessageEvent } from '@octane/events';
import { SanctionBotProfilesParser } from '../../parser/moderation/SanctionBotProfilesParser';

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
