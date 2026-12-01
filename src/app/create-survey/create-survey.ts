import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {
  @Output() closed = new EventEmitter<void>();

  surveyform = new FormGroup({
    surveyName: new FormControl('', {validators: [Validators.required, Validators.minLength(4)]}),
    endDate: new FormControl(''),
    description: new FormControl(''),
    firstQuestion: new FormControl('', {validators: [Validators.required, Validators.minLength(4)]}),
    firstOption: new FormControl('', {validators: [Validators.required, Validators.minLength(4)]}),
    secondOption: new FormControl('', {validators: [Validators.required, Validators.minLength(4)]})
  });

  resetInput(name: string) {
    this.surveyform.get(name)?.reset();
  }
}
