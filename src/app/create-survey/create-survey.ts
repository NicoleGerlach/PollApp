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

  resetQuestion(qi: number) {
    const group = this.questions.at(qi) as FormGroup;
    group.get('question')?.reset();
  }

  resetOption(qi: number, oi: number) {
    this.getOptions(qi).at(oi).reset();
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
      endDate: v.endDate || null, // endDate = Enddatum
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
    this.questions.push(this.newQuestion());
  }

  addOption(qi: number) {
    this.getOptions(qi).push(new FormControl('', { validators: [Validators.required, Validators.minLength(3)] }));
  }

  // removeQuestion(qi: number) {
  //   this.questions.removeAt(qi);
  // }

  // removeOption(qi: number, oi: number) {
  //   this.getOptions(qi).removeAt(oi);
  // }

  hasError(name: string) {
    const control = this.surveyform.get(name);
    return !!control && control.touched && control.invalid;
  }

  hasQuestionError(qi: number) {
    const group = this.questions.at(qi) as FormGroup;
    const questionControl = group.get('question');
    return !!questionControl && questionControl.touched && questionControl.invalid;
  }

  hasOptionError(qi: number, oi: number) {
    const optionControl = this.getOptions(qi).at(oi);
    return !!optionControl && optionControl.touched && optionControl.invalid;
  }

}