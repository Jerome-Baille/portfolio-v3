import { Component, Input, ChangeDetectionStrategy } from '@angular/core';


@Component({
  selector: 'app-project-description',
  standalone: true,
  imports: [],
  templateUrl: './project-description.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-description.component.css'
})
export class ProjectDescriptionComponent {

  @Input() description = '';

}
