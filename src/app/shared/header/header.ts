import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { SurveyService } from '../../services/surveyService';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  surveyService = inject(SurveyService)
  router = inject(Router)

  url = toSignal(
    this.router.events.pipe(filter(e => e instanceof NavigationEnd),
      map(() => this.router.url)
    ),
    { initialValue: this.router.url }
  );

  // isHome() {
  //   return this.url() === '/' || this.url() === '';
  // }

  isHome = computed(() => {
    const url = this.url();
    const dialogOpen = this.surveyService.showCreateDialog();
    return (url === '/' || url === '') && !dialogOpen;
  })
}
