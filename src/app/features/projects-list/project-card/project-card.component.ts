import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Project } from '../../../shared/interfaces/project.interface';
import { ProjectImageComponent } from './project-image/project-image.component';
import { ProjectDescriptionComponent } from './project-description/project-description.component';
import { ProjectTagsComponent } from './project-tags/project-tags.component';
import { ProjectLinksComponent } from './project-links/project-links.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [RouterModule, ProjectImageComponent, ProjectDescriptionComponent, ProjectTagsComponent, ProjectLinksComponent, TranslatePipe],
  templateUrl: './project-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-card.component.css'
})
export class ProjectCardComponent {

  @Input() project!: Project;
  @Input() eagerImage = false;

}
