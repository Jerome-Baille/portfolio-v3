import { Component, DestroyRef, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';

import { RouterModule } from '@angular/router';
import { DataService } from '../../../core/services/data.service';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../shared/interfaces/project.interface';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-featured-projects',
  standalone: true,
  imports: [RouterModule, TranslatePipe],
  templateUrl: './featured-projects.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './featured-projects.component.css'
})
export class FeaturedProjectsComponent implements OnInit {
  private dataService = inject(DataService);
  private language = inject(LanguageService);
  private destroyRef = inject(DestroyRef);

  featuredProjects = signal<Project[]>([]);
  loading = signal<boolean>(true);

  ngOnInit() {
    this.language.language$.pipe(
      switchMap(() => this.dataService.getFilteredProjects({ featured: true })),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(projects => {
      this.featuredProjects.set(projects);
      this.loading.set(false);
    });
  }
}
