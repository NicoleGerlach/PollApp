import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
// import { Header } from '../shared/header/header';
import { SurveyModel } from '../models/surveymodel';
import { SurveyService } from '../services/surveyService';
import { CreateSurveyIf } from '../interfaces/interface';
import { Router } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {
  surveyService = inject(SurveyService);
  surveyList = this.surveyService.surveyList
  categoriesOpen = signal(false);
  categories = ['Office', 'Health & Wellness', 'Travel & Mobility', 'Sustainability & Environment'];
  published = signal(false);
  router = inject(Router);

  @Output() closed = new EventEmitter<void>();

  surveyform = new FormGroup({
    surveyName: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
    category: new FormControl('', { validators: [Validators.required] }),
    endDate: new FormControl(''),
    description: new FormControl(''),
    multipleAnswers: new FormControl(false),
    firstQuestion: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
    firstOption: new FormControl('', { validators: [Validators.required, Validators.minLength(3)] }),
    secondOption: new FormControl('', { validators: [Validators.required, Validators.minLength(3)] })
  });

  resetInput(name: string) {
    this.surveyform.get(name)?.reset();
  }

  toggleCategories() {
    this.categoriesOpen.update(open => !open);
  }

  selectCategory(category: string) {
    this.surveyform.get('category')?.setValue(category);
    this.categoriesOpen.set(false);
  }

  get selectedCategory() {
    return this.surveyform.get('category')?.value ?? '';
  }

  onSubmit() {
    if (this.surveyform.invalid) {
      this.surveyform.markAllAsTouched();
      return;
    }
    const v = this.surveyform.value as CreateSurveyIf;
    const survey = new SurveyModel({
      title: v.category ?? '',           // title = Kategorie
      description: v.surveyName ?? '',   // description = Umfragename
      endDate: Number(v.endDate) || 0
    });
    this.surveyService.addSurveyWithQuestions(survey, v);
    this.surveyform.reset();
    this.published.set(true);
  }

  closePublishedDialog() {
    this.published.set(false);
    this.router.navigate(['/']);
  }
}