import { Component, DestroyRef, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { RouterModule } from '@angular/router';
import { ProjectFilterComponent } from './project-filter/project-filter.component';
import { ProjectsGridComponent } from './projects-grid/projects-grid.component';
import { Project } from '../../shared/interfaces/project.interface';
import { Observable, forkJoin, switchMap } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [RouterModule, ProjectFilterComponent, ProjectsGridComponent, TranslatePipe],
  templateUrl: './projects-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './projects-list.component.css'
})
export class ProjectsListComponent implements OnInit {
  private dataService = inject(DataService);
  private language = inject(LanguageService);
  private destroyRef = inject(DestroyRef);

  projects = signal<Project[]>([]);
  categories = signal<string[]>([]);
  selectedCategory = signal<string | null>(null);
  loading = signal<boolean>(true);

  ngOnInit() {
    // Loaded once per visit and language: coming back to the list is immediate and keeps the scroll position
    this.language.language$.pipe(
      switchMap(() => forkJoin([this.loadProjects(this.selectedCategory()), this.dataService.getAllTags()])),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(([projects, categories]) => {
      this.projects.set(projects);
      this.categories.set(categories);
      this.loading.set(false);
    });
  }

  filterByCategory(category: string | null) {
    this.selectedCategory.set(category);
    this.loadProjects(category).subscribe(projects => this.projects.set(projects));
  }

  private loadProjects(category: string | null): Observable<Project[]> {
    return category
      ? this.dataService.getFilteredProjects({ tags: category })
      : this.dataService.getProjectsSortedByDate();
  }
}
