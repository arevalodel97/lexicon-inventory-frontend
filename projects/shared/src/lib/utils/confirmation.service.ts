import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  private readonly translate = inject(TranslateService);

  async confirm(options: {
    titleKey?: string;
    messageKey?: string;
    confirmTextKey?: string;
    cancelTextKey?: string;
  } = {}): Promise<boolean> {
    const titleKey = options.titleKey ?? 'common.CONFIRM_DELETE_TITLE';
    const messageKey = options.messageKey ?? 'common.CONFIRM_DELETE_MESSAGE';

    const texts = await firstValueFrom(this.translate.get([titleKey, messageKey]));
    const result = window.confirm(`${texts[titleKey]}\n\n${texts[messageKey]}`);
    return result;
  }
}
