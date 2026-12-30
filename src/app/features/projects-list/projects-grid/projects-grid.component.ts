import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

import { Project } from '../../../shared/interfaces/project.interface';
import { ProjectCardComponent } from '../project-card/project-card.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-projects-grid',
  standalone: true,
  imports: [ProjectCardComponent, TranslatePipe],
  templateUrl: './projects-grid.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './projects-grid.component.css'
})
export class ProjectsGridComponent {

  @Input() projects: Project[] = [];

  trackById(_: number, item: Project) {
    return item.id;
  }

}
