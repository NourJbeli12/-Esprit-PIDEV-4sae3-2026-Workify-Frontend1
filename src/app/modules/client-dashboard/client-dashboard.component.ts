import { Component } from '@angular/core';

// Define types for clarity
type ClientKpi = {
  label: string;
  value: string;
  change: string;
};

type WeeklySpend = {
  week: string;
  amount: number;
};

type CategoryShare = {
  name: string;
  value: number;
  colorClass: string;
};

type RecentHire = {
  id: number;
  name: string;
  initials: string;
  role: string;
  status: string;
  statusClass: string;
};

@Component({
  selector: 'app-client-dashboard',
  templateUrl: './client-dashboard.component.html',
  styleUrls: ['./client-dashboard.component.css'], // 'styleUrl' → 'styleUrls' (Angular convention)
})
export class ClientDashboardComponent {
  // KPI cards
  kpis: ClientKpi[] = [
    { label: 'Active Projects', value: '8', change: '+2 this week' },
    { label: 'Open Offers', value: '24', change: '+6 this week' },
    { label: 'Monthly Spend', value: '$12,480', change: '+8.4%' },
    { label: 'Hired Freelancers', value: '14', change: '+3 this month' },
  ];

  // Weekly spending data
  weeklySpending: WeeklySpend[] = [
    { week: 'W1', amount: 2200 },
    { week: 'W2', amount: 2900 },
    { week: 'W3', amount: 3400 },
    { week: 'W4', amount: 3980 },
  ];

  // Project category share (progress bars)
  projectCategoryShare: CategoryShare[] = [
    { name: 'Web Development', value: 45, colorClass: 'bg-blue-500' },
    { name: 'UI/UX Design', value: 25, colorClass: 'bg-violet-500' },
    { name: 'Marketing', value: 20, colorClass: 'bg-emerald-500' },
    { name: 'Data Analysis', value: 10, colorClass: 'bg-amber-500' },
  ];

  // Recent hires (new)
  recentHires: RecentHire[] = [
    {
      id: 1,
      name: 'Alex Morgan',
      initials: 'AM',
      role: 'Frontend Developer',
      status: 'Active',
      statusClass: 'active',
    },
    {
      id: 2,
      name: 'Jamie Chen',
      initials: 'JC',
      role: 'UI/UX Designer',
      status: 'Pending',
      statusClass: 'pending',
    },
    {
      id: 3,
      name: 'Taylor Swift',
      initials: 'TS',
      role: 'Backend Engineer',
      status: 'Review',
      statusClass: 'review',
    },
    {
      id: 4,
      name: 'Jordan Lee',
      initials: 'JL',
      role: 'Data Analyst',
      status: 'Active',
      statusClass: 'active',
    },
  ];

  // Budget overview (new)
  budgetSpent: number = 12480; // matches Monthly Spend
  budgetTotal: number = 20000;
  avgProjectCost: number = 1560; // derived from spent / active projects

  // Helper: get maximum weekly spend for scaling bars
  get maxWeeklySpend(): number {
    return Math.max(...this.weeklySpending.map((item) => item.amount), 1); // avoid 0
  }

  // Calculate bar height as percentage of max
  getBarHeight(amount: number): number {
    return (amount / this.maxWeeklySpend) * 100;
  }

  // trackBy functions for ngFor
  trackByLabel(_index: number, item: ClientKpi): string {
    return item.label;
  }

  trackByWeek(_index: number, item: WeeklySpend): string {
    return item.week;
  }

  trackByCategory(_index: number, item: CategoryShare): string {
    return item.name;
  }

  trackByHireId(_index: number, item: RecentHire): number {
    return item.id;
  }
}
