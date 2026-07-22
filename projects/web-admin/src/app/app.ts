import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { LanguageService } from 'i18n';

@Component({
  selector: 'lex-admin-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class AppComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly languageService = inject(LanguageService);

  ngOnInit(): void {
    this.translate.setDefaultLang('es');
    this.translate.use(this.languageService.getCurrentCode());
  }
}
