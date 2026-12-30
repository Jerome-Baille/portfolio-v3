import { Component, Input, ChangeDetectionStrategy } from '@angular/core';


@Component({
  selector: 'app-project-tags',
  standalone: true,
  imports: [],
  templateUrl: './project-tags.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-tags.component.css'
})
export class ProjectTagsComponent {

  @Input() tags: string[] = [];

}
