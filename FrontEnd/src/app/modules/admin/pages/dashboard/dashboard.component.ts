import { Component, OnInit } from '@angular/core';
import { AdminService, AdminStatistics } from '../../services/admin.service';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  stats: AdminStatistics | null = null;
  isLoading = true;

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.adminService.getStatistics().subscribe({
      next: (data) => {
        this.stats = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load statistics', err);
        this.isLoading = false;
      }
    });
  }
}
