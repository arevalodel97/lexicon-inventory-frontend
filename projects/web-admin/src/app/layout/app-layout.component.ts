import { Component, inject, signal, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Subscription } from 'rxjs';
import { AuthFacade } from 'auth';
import { LanguageService } from 'i18n';

interface NavItem {
  labelKey: string;
  icon: string;
  route: string;
  permission?: string;
}

const MOBILE_BREAKPOINT = '(max-width: 767px)';

@Component({
  selector: 'lex-admin-layout',
  standalone: true,
  imports: [
    RouterModule,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule,
    TranslateModule,
  ],
  templateUrl: './app-layout.component.html',
  styleUrl: './app-layout.component.scss',
})
export class AppLayoutComponent implements OnInit, OnDestroy {
  private readonly authFacade = inject(AuthFacade);
  private readonly languageService = inject(LanguageService);
  private readonly breakpointObserver = inject(BreakpointObserver);

  private breakpointSub?: Subscription;

  @ViewChild('sidenav') sidenav!: MatSidenav;

  readonly username = this.authFacade.currentUser.username;
  readonly appNameKey = 'common.APP_NAME';

  readonly isMobile = signal<boolean>(false);

  readonly navigationItems: NavItem[] = [
    { labelKey: 'navigation.DASHBOARD', icon: 'dashboard', route: '/dashboard', permission: 'DASHBOARD_READ' },
    { labelKey: 'navigation.CATEGORIES', icon: 'category', route: '/categories', permission: 'CATEGORY_READ' },
    { labelKey: 'navigation.PRODUCTS', icon: 'inventory_2', route: '/products', permission: 'PRODUCT_READ' },
    { labelKey: 'navigation.INVENTORY', icon: 'swap_horiz', route: '/inventory', permission: 'INVENTORY_READ' },
    { labelKey: 'navigation.USERS', icon: 'people', route: '/users', permission: 'USER_READ' },
    { labelKey: 'navigation.ROLES', icon: 'admin_panel_settings', route: '/roles', permission: 'ROLE_READ' },
    { labelKey: 'navigation.PERMISSIONS', icon: 'security', route: '/permissions', permission: 'PERMISSION_READ' },
  ];

  readonly currentLangCode = signal<string>(this.languageService.getCurrentCode());
  readonly availableLanguages = this.languageService.getAvailableLanguages();

  ngOnInit(): void {
    this.breakpointSub = this.breakpointObserver
      .observe(MOBILE_BREAKPOINT)
      .subscribe((state) => {
        this.isMobile.set(state.matches);
      });
  }

  ngOnDestroy(): void {
    this.breakpointSub?.unsubscribe();
  }

  isNavItemVisible(item: NavItem): boolean {
    if (!item.permission) return true;
    if (item.route === '/dashboard') return this.authFacade.hasDashboardAccess();
    return this.authFacade.hasPermission(item.permission);
  }

  get visibleNavItems(): NavItem[] {
    return this.navigationItems.filter((item) => this.isNavItemVisible(item));
  }

  switchLanguage(code: string): void {
    this.languageService.switchLanguage(code);
    this.currentLangCode.set(code);
  }

  getLanguageLabel(code: string): string {
    const lang = this.availableLanguages.find((l) => l.code === code);
    return lang?.displayName ?? code;
  }

  onNavItemClick(): void {
    if (this.isMobile() && this.sidenav) {
      void this.sidenav.close();
    }
  }

  logout(): void {
    this.authFacade.logout();
  }
}
