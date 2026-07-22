import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonList, IonItem, IonLabel, IonNote, IonFab, IonFabButton, IonSpinner, IonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { scanOutline, addOutline, swapHorizontalOutline, logOutOutline, readerOutline } from 'ionicons/icons';
import { TranslateModule } from '@ngx-translate/core';
import { InventoryStore } from 'inventory';
import { AuthFacade } from 'auth';

@Component({
  selector: 'lex-mobile-home-page',
  standalone: true,
  imports: [RouterLink, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonList, IonItem, IonLabel, IonNote, IonFab, IonFabButton, IonSpinner, IonText, TranslateModule],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent implements OnInit {
  private readonly store = inject(InventoryStore);
  readonly authFacade = inject(AuthFacade);

  readonly list = this.store.list;

  constructor() {
    addIcons({ scanOutline, addOutline, swapHorizontalOutline, logOutOutline, readerOutline });
  }

  ngOnInit(): void {
    this.store.loadMovements({ size: 10, sortBy: 'createdAt', sortDirection: 'DESC' });
  }

  logout(): void {
    this.authFacade.logout();
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'CONFIRMED': return 'success';
      case 'PENDING': return 'warning';
      case 'CANCELLED': return 'medium';
      default: return 'medium';
    }
  }
}
