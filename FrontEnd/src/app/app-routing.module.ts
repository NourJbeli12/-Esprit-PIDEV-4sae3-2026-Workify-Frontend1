import { NgModule } from '@angular/core';
import { adminGuard } from './core/guards/admin.guard';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', loadChildren: () => import('./modules/home/home.module').then(m => m.HomeModule) },
  { path: 'auth', loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule) },
  { path: 'profile', loadChildren: () => import('./modules/profile/profile.module').then(m => m.ProfileModule) },
  { path: 'projects', loadChildren: () => import('./modules/projects/projects.module').then(m => m.ProjectsModule) },
  { path: 'freelancers', loadChildren: () => import('./modules/freelancer/freelancer.module').then(m => m.FreelancerModule) },
  { path: 'subscription', loadChildren: () => import('./modules/freelancer/freelancer.module').then(m => m.FreelancerModule) },
  { path: 'payment', loadChildren: () => import('./modules/payment/payment.module').then(m => m.PaymentModule) },
  { path: 'formation', loadChildren: () => import('./modules/formation/formation.module').then(m => m.FormationModule) },
  {
    path: 'admin',
    loadChildren: () => import('./modules/admin/admin.module').then(m => m.AdminModule),
    canActivate: [adminGuard]
  },
  { path: 'not-found', loadChildren: () => import('./modules/freelancer/freelancer.module').then(m => m.FreelancerModule) },
  { path: '**', redirectTo: '/not-found' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
