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
  statusFilter = signal<'all' | 'active' | 'past'>('all');

  toggleCategories() {
    this.categoriesOpen.update(open => !open);
  }

  setFilterCategory(category: string) {
    this.filterCategory.set(category);
    this.categoriesOpen.set(false);
  }
  
  selectedCategoryLabel() {
    return this.filterCategory() === this.filterCategory();
  }

  filteredSurveys = computed(() => {
    const filter = this.filterCategory();
    if (filter === 'all') return this.surveyList();
    return this.surveyList().filter(s => s.title === filter);
  })

  setStatus(status: 'all' | 'active' | 'past') {
    this.statusFilter.set(status);
  }

  visibleSurveys = computed(() => {
    const all = this.filteredSurveys();
    const status = this.statusFilter();
    if(status === 'all') return all;
    if(status === 'active') return all.filter(s => this.surveyService.isActive(s));
    return all.filter(s => !this.surveyService.isActive(s))
  });

  endingSoon = computed(() =>
    this.surveyList().filter(s => this.surveyService.isEndingSoon(s.endDate))
    .sort((a, b) => (a.endDate ?? '').localeCompare(b.endDate ?? ''))
  );
}
