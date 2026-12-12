import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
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
  questions = new FormArray([this.newQuestion()]);

  @Output() closed = new EventEmitter<void>();

  surveyform = new FormGroup({
    surveyName: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
    category: new FormControl('', { validators: [Validators.required] }),
    endDate: new FormControl(''),
    description: new FormControl(''),
    questions: this.questions
    // multipleAnswers: new FormControl(false),
    // firstQuestion: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
    // firstOption: new FormControl('', { validators: [Validators.required, Validators.minLength(3)] }),
    // secondOption: new FormControl('', { validators: [Validators.required, Validators.minLength(3)] })
  });

  newQuestion() {
    return new FormGroup({
      question: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
      multiple: new FormControl(false),
      options: new FormArray([
        new FormControl('', { validators: [Validators.required, Validators.minLength(3)] }),
        new FormControl('', { validators: [Validators.required, Validators.minLength(3)] })
      ])
    });
  }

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
      endDate: v.endDate ?? null, // endDate = Enddatum
    });
    // this.surveyService.addSurveyWithQuestions(survey, v);
    this.surveyService.addSurveyWithQuestions(survey, v.questions ?? []);
    this.surveyform.reset();
    this.published.set(true);
  }

  closePublishedDialog() {
    this.published.set(false);
    this.router.navigate(['/']);
  }

  getOptions(qi: number) {
    return this.questions.at(qi).get('options') as FormArray;
  }

  addQuestion() {
    console.log('Der button wurde gedrückt');
    this.questions.push(this.newQuestion());
  }

  addOption(qi: number) {
    this.getOptions(qi).push(new FormControl('', { validators: [Validators.required, Validators.minLength(3)] }));
  }

  removeQuestion(qi: number) {
    this.questions.removeAt(qi);
  }

  removeOption(qi: number, oi: number) {
    this.getOptions(qi).removeAt(oi);
  }

  // daysLeft(endDate: string | null) {
  //   if (!endDate) return null;
  //   const days = Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000);
  //   return days;
  // }
}