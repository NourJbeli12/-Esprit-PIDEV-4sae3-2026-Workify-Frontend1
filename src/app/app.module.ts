import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { ChatbotComponent } from './modules/chatbot/chatbot.component';
import { LoginComponent } from './modules/login/login.component';
import { FreelancerDashboardComponent } from './modules/freelancer-dashboard/freelancer-dashboard.component';
import { ClientDashboardComponent } from './modules/client-dashboard/client-dashboard.component';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    ChatbotComponent,
    LoginComponent,
    FreelancerDashboardComponent,
    ClientDashboardComponent,
    
   
  ],
  imports: [
    
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
