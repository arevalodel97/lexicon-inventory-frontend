import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonItem, IonLabel, IonInput, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSpinner, IonText, IonList } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { arrowBackOutline, barcodeOutline, searchOutline, chevronForwardOutline } from 'ionicons/icons';
import { TranslateModule } from '@ngx-translate/core';
import { ProductsStore } from 'products';

@Component({
  selector: 'lex-mobile-barcode-lookup-page',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonItem, IonLabel, IonInput, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSpinner, IonText, IonList, TranslateModule],
  templateUrl: './barcode-lookup-page.component.html',
  styleUrl: './barcode-lookup-page.component.scss',
})
export class BarcodeLookupPageComponent {
  private readonly store = inject(ProductsStore);

  readonly barcode = signal('');
  readonly result = this.store.barcode;

  constructor() {
    addIcons({ arrowBackOutline, barcodeOutline, searchOutline, chevronForwardOutline });
  }

  async lookup(): Promise<void> {
    if (!this.barcode()) return;
    await this.store.lookupByBarcode(this.barcode());
  }
}
