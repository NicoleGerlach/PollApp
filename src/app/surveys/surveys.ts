import { Component, inject, signal, computed } from '@angular/core';
import { SurveyService } from '../services/surveyService';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-surveys',
  styleUrl: './surveys.scss',
  templateUrl: './surveys.html',
})
export class Surveys {
  surveyService = inject(SurveyService)
  surveyList = this.surveyService.surveyList
  categoriesOpen = signal(false);
  filterCategory = signal('all');
  categories = ['Office', 'Health & Wellness', 'Travel & Mobility', 'Sustainability & Environment'];

  toggleCategories() {
    this.categoriesOpen.update(open => !open);
  }

  setFilterCategory(category: string) {
    this.filterCategory.set(category);
    this.categoriesOpen.set(false);
  }

  filteredSurveys = computed(() => {
    const filter = this.filterCategory();
    if (filter === 'all') return this.surveyList();
    return this.surveyList().filter(s => s.title === filter);

  })
}
