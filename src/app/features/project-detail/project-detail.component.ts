import { Component, DestroyRef, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ActivatedRoute, RouterModule } from '@angular/router';
import { Project } from '../../shared/interfaces/project.interface';
import { EMPTY, catchError, combineLatest, switchMap } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { SeoService } from '../../core/services/seo.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ProjectDetailHeaderComponent } from "./project-detail-header/project-detail-header.component";
import { ProjectDetailGalleryComponent } from './project-detail-gallery/project-detail-gallery.component';
import { ProjectDetailDescriptionComponent } from './project-detail-description/project-detail-description.component';
import { ProjectDetailTechStackComponent } from './project-detail-tech-stack/project-detail-tech-stack.component';
import { ProjectDetailBreadcrumbComponent } from "./project-detail-breadcrumb/project-detail-breadcrumb.component";

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [RouterModule, TranslatePipe, ProjectDetailHeaderComponent, ProjectDetailGalleryComponent, ProjectDetailDescriptionComponent, ProjectDetailTechStackComponent, ProjectDetailBreadcrumbComponent],
  templateUrl: './project-detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-detail.component.css'
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private dataService = inject(DataService);
  private seo = inject(SeoService);
  private language = inject(LanguageService);
  private destroyRef = inject(DestroyRef);
  private translate = inject(TranslateService);

  project = signal<Project | undefined>(undefined);
  loading = signal<boolean>(true);
  error = signal<boolean>(false);

  ngOnInit(): void {
    combineLatest([this.route.params, this.language.language$]).pipe(
      switchMap(([{ id }]) => {
        // Keep the project displayed while its texts are loaded in another language
        if (this.project()?.id !== id) this.loading.set(true);

        return this.dataService.getProjectById(id).pipe(
          catchError(err => {
            console.error('Error loading project:', err);
            this.error.set(true);
            this.loading.set(false);
            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(project => {
      if (project.id) {
        this.project.set(project);
        this.seo.update({
          title: `${project.title} | Jérôme Baille`,
          description: project.description,
          path: `/project/${project.id}`
        });
        this.error.set(false);
      } else {
        this.error.set(true);
        this.seo.update({
          title: `${this.translate.instant('PROJECT_DETAIL.NOT_FOUND')} | Jérôme Baille`,
          description: this.translate.instant('NOT_FOUND.DESCRIPTION'),
          path: '/projects',
          index: false
        });
      }
      this.loading.set(false);
    });
  }
}
