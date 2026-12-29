import { Component, Input } from '@angular/core';


@Component({
  selector: 'app-project-description',
  standalone: true,
  imports: [],
  templateUrl: './project-description.component.html',
  styleUrl: './project-description.component.css'
})
export class ProjectDescriptionComponent {

  @Input() description = '';

}
