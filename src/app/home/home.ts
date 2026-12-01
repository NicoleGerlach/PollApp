import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SurveyService } from '../services/surveyService';
import { Surveys } from '../surveys/surveys';
import { CreateSurvey } from '../create-survey/create-survey';

@Component({
  imports: [Surveys, CreateSurvey],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  surveyService = inject(SurveyService);
  showCreateSurveyDialog = signal(false);

  ngOnInit() {
    this.surveyService.getAllSurveys()
  }

  openCreateSurveyDialog() {
    this.showCreateSurveyDialog.set(true);
  }

  closeCreateSurveyDialog() {
    this.showCreateSurveyDialog.set(false);
  }
}
