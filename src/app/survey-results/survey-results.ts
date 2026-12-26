import { Component, inject, signal } from '@angular/core';
import { SurveyService } from '../services/surveyService';

@Component({
  imports: [],
  selector: 'app-survey-results',
  styleUrl: './survey-results.scss',
  templateUrl: './survey-results.html',
})
export class SurveyResults {
  surveyService = inject(SurveyService)
  question = this.surveyService.questionList
  resultsOpen = signal(true)
  labelVisible = signal(true)

  // toggleResults() {
  //   this.resultsOpen.update(open => !open);
  // }

  toggleResults() {
  this.labelVisible.set(false);
  setTimeout(() => {
    this.resultsOpen.update(open => !open);
    this.labelVisible.set(true);
  }, 200);
}

  get resultsLabel() {
    return this.resultsOpen() ? 'Close results' : 'See results';
  }
}
