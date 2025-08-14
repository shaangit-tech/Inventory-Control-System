import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService, Category } from '../services/category.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-category-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule],
  templateUrl: './category-edit.component.html',
  styleUrl: './category-edit.component.scss'
})
export class CategoryEditComponent implements OnInit {

  private service = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  category: Category = { id: 0, name: '' };
  isEdit = false;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.service.getById(+id).subscribe(res => this.category = res);
    }
  }

  save() {
    if (this.isEdit) {
      this.service.update(this.category).subscribe(() => {
        this.router.navigate(['/categories']);
      });
    } else {
      this.service.create(this.category).subscribe(() => {
        this.router.navigate(['/categories']);
      });
    }
  }

  // save() {
  //   const req$ = (this.isEdit
  //   ? this.service.update(this.category)
  //   : this.service.create(this.category)) as Observable<any>;

  //   req$.subscribe(() => this.router.navigate(['/categories']));
  // }

}
