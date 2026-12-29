import { Component, Input, Signal, ChangeDetectionStrategy } from '@angular/core';

import { Project } from '../../../shared/interfaces/project.interface';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-project-detail-tech-stack',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './project-detail-tech-stack.component.html',
  styleUrl: './project-detail-tech-stack.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailTechStackComponent {
  @Input({ required: true }) project!: Signal<Project | undefined>;
}
