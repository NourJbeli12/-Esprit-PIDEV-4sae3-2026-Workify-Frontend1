import { Component } from '@angular/core';

type FreelancerKpi = { label: string; value: string; change: string };
type EarningsPoint = { month: string; amount: number };
type SkillDemand = { skill: string; demand: number };
type Proposal = {
  title: string;
  budget: string;
  status: string;
  statusClass: string;
};
type DayActivity = { label: string; hrs: number; color: string };
type RevenueSplit = {
  type: string;
  amount: number;
  colorClass: string;
};
type CompletionStat = { label: string; value: string };

@Component({
  selector: 'app-freelancer-dashboard',
  templateUrl: './freelancer-dashboard.component.html',
  styleUrls: ['./freelancer-dashboard.component.css'],
})
export class FreelancerDashboardComponent {
  /* ── KPIs ── */
  kpis: FreelancerKpi[] = [
    { label: 'Active Contracts', value: '5', change: '+1 this week' },
    { label: 'Pending Proposals', value: '11', change: '+4 this week' },
    { label: 'Monthly Earnings', value: '$6,320', change: '+12.7%' },
    { label: 'Profile Views', value: '184', change: '+26 this week' },
  ];

  /* ── Bar chart ── */
  monthlyEarnings: EarningsPoint[] = [
    { month: 'Jan', amount: 3800 },
    { month: 'Feb', amount: 4400 },
    { month: 'Mar', amount: 5100 },
    { month: 'Apr', amount: 6320 },
  ];

  get maxEarnings(): number {
    return Math.max(...this.monthlyEarnings.map((e) => e.amount));
  }

  getBarHeight(amount: number): number {
    return Math.round((amount / this.maxEarnings) * 100);
  }

  /* ── Skill demand ── */
  skillDemand: SkillDemand[] = [
    { skill: 'Angular', demand: 80 },
    { skill: 'UI / UX Design', demand: 62 },
    { skill: 'Node.js', demand: 58 },
    { skill: 'Data Analytics', demand: 46 },
    { skill: 'TypeScript', demand: 71 },
  ];

  /* ── Recent proposals ── */
  recentProposals: Proposal[] = [
    {
      title: 'E-commerce Redesign',
      budget: '$3,200',
      status: 'NEW',
      statusClass: 'new',
    },
    {
      title: 'Admin Dashboard',
      budget: '$1,800',
      status: 'SENT',
      statusClass: 'sent',
    },
    {
      title: 'API Integration',
      budget: '$950',
      status: 'VIEW',
      statusClass: 'view',
    },
    {
      title: 'Mobile App MVP',
      budget: '$5,500',
      status: 'NEW',
      statusClass: 'new',
    },
    {
      title: 'Data Pipeline Setup',
      budget: '$2,100',
      status: 'SENT',
      statusClass: 'sent',
    },
  ];

  /* ── Completion stats ── */
  completionStats: CompletionStat[] = [
    { label: 'Completed', value: '47' },
    { label: 'On Time', value: '44' },
    { label: 'Repeat Hire', value: '68%' },
  ];

  /* ── Weekly activity ── */
  weekActivity: DayActivity[] = [
    { label: 'MON', hrs: 6, color: '#2563ff' },
    { label: 'TUE', hrs: 8, color: '#2563ff' },
    { label: 'WED', hrs: 7, color: '#2563ff' },
    { label: 'THU', hrs: 9, color: '#2563ff' },
    { label: 'FRI', hrs: 5, color: '#2563ff' },
    { label: 'SAT', hrs: 3, color: '#2563ff' },
    { label: 'SUN', hrs: 1, color: '#2563ff' },
  ];

  get maxActivity(): number {
    return Math.max(...this.weekActivity.map((d) => d.hrs));
  }

  /* ── Revenue split ── */
  revenueSplit: RevenueSplit[] = [
    { type: 'Fixed Projects', amount: 3800, colorClass: 'bg-blue-500' },
    { type: 'Hourly Retainer', amount: 1920, colorClass: 'bg-violet-500' },
    { type: 'Consulting', amount: 600, colorClass: 'bg-emerald-500' },
  ];

  get totalRevenue(): number {
    return this.revenueSplit.reduce((sum, r) => sum + r.amount, 0);
  }

  getRevenuePercent(amount: number): number {
    return Math.round((amount / this.totalRevenue) * 100);
  }

  getSkillBarClass(index: number): string {
    const classes = [
      'bg-blue-500',
      'bg-violet-500',
      'bg-emerald-500',
      'bg-amber-500',
    ];
    return classes[index % classes.length];
  }

  /* ── TrackBy helpers ── */
  trackByLabel(_: number, item: FreelancerKpi): string {
    return item.label;
  }
  trackByMonth(_: number, item: EarningsPoint): string {
    return item.month;
  }
  trackBySkill(_: number, item: SkillDemand): string {
    return item.skill;
  }
  trackByProposal(_: number, item: Proposal): string {
    return item.title;
  }
  trackByDay(_: number, item: DayActivity): string {
    return item.label;
  }
}
