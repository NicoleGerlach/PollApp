import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
// import { Header } from '../shared/header/header';
import { SurveyModel } from '../models/surveymodel';
import { SurveyService } from '../services/surveyService';

@Component({
  imports: [ReactiveFormsModule ],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {
  surveyService = inject(SurveyService);
  surveyList = this.surveyService.surveyList
  categoriesOpen = signal(false);
  categories = ['Office', 'Health & Wellness', 'Travel & Mobility', 'Sustainability & Environment'];

  @Output() closed = new EventEmitter<void>();

  surveyform = new FormGroup({
    surveyName: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
    category: new FormControl('', { validators: [Validators.required] }),
    endDate: new FormControl(''),
    description: new FormControl(''),
    multipleAnswers: new FormControl(false),
    firstQuestion: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
    firstOption: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] }),
    secondOption: new FormControl('', { validators: [Validators.required, Validators.minLength(4)] })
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
    console.log('Selected category:', category);
  }

  get selectedCategory() {
    return this.surveyform.get('category')?.value ?? '';
  }

  onSubmit() {
    if (this.surveyform.invalid) return;

    const value = this.surveyform.value;
    const model = new SurveyModel({
      title: value.surveyName ?? '',
      description: value.description ?? '',
      endDate: value.endDate ? new Date(value.endDate).getTime() : 0,
    });
    this.surveyService.addSurvey(model);
  }
}