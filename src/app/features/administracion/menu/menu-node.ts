import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';

import { MenuItem } from '@shared/interfaces/usuario.interface';

export type EditableMenuItemField = 'despliegaNombre' | 'iconoNombre' | 'route' | 'tipoPermiso';

export interface MenuNodeActions {
  agregarHijo(path: number[]): void;
  eliminarItem(path: number[]): void;
  actualizarCampo(path: number[], field: EditableMenuItemField, value: string): void;
  toggleExpanded(path: number[]): void;
  isExpanded(path: number[]): boolean;
  dropChildren(event: CdkDragDrop<MenuItem[]>, path: number[]): void;
}

@Component({
  selector: 'app-menu-node',
  standalone: true,
  templateUrl: './menu-node.html',
  styleUrls: ['./menu-form.scss'],
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTooltipModule,
    MenuNodeComponent,
  ],
})
export class MenuNodeComponent {
  readonly item = input.required<MenuItem>();
  readonly path = input.required<number[]>();
  readonly level = input.required<number>();
  readonly actions = input.required<MenuNodeActions>();

  childPath(index: number): number[] {
    return [...this.path(), index];
  }

  hasChildren(): boolean {
    return !!this.item().children?.length;
  }

  trackChild(index: number, child: MenuItem): string {
    return child._id ?? `draft-${index}`;
  }
}
