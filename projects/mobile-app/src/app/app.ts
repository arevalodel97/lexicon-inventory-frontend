import { Component, inject, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { TranslateService } from '@ngx-translate/core';
import { LanguageService } from 'i18n';

@Component({
  selector: 'lex-mobile-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly languageService = inject(LanguageService);

  ngOnInit(): void {
    this.translate.setDefaultLang('es');
    this.translate.use(this.languageService.getCurrentCode());
  }
}
