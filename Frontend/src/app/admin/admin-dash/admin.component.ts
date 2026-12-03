import { Component } from '@angular/core';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent {

  constructor() { private snack:MatSnackBar, private inventoryService: InventoryService, private cdr: ChangedetectorRef, private purchaseService: PurcaseService, private adminDashboardService: AdminDashboardService, private router: Router, private logAccessVerificationService:LogAccessVerificationService) { }
}
