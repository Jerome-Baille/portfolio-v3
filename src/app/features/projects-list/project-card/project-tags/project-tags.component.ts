import { Component, Input } from '@angular/core';


@Component({
  selector: 'app-project-tags',
  standalone: true,
  imports: [],
  templateUrl: './project-tags.component.html',
  styleUrl: './project-tags.component.css'
})
export class ProjectTagsComponent {

  @Input() tags: string[] = [];

}
