import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { StorageService } from '@core/guards/storage.service';
import { paginadorEnEspanol } from '@shared/ui/paginador';
import CategoriasList from './categorias-list';
import { CategoriasService } from './categorias.service';

describe('CategoriasList', () => {
  it('pagina datos recibidos después de iniciar la vista y vuelve al inicio al filtrar', async () => {
    const respuesta = new Subject<{ nombre: string }[]>();
    TestBed.configureTestingModule({
      imports: [CategoriasList],
      providers: [
        paginadorEnEspanol,
        { provide: StorageService, useValue: { get: () => null } },
        { provide: CategoriasService, useValue: { getAll: () => respuesta } },
      ],
    });
    const fixture = TestBed.createComponent(CategoriasList);
    const host: HTMLElement = fixture.nativeElement;
    const pie = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      return host.querySelector('mat-paginator')?.textContent;
    };
    expect(await pie()).toContain('0-0 de 0');
    respuesta.next(Array.from({ length: 21 }, (_, i) => ({ nombre: `Grupo ${i}` })));
    expect(await pie()).toContain('1-10 de 21');
    expect(host.querySelectorAll('tbody tr').length).toBe(10);
    fixture.componentInstance.paginator.nextPage();
    expect(await pie()).toContain('11-20 de 21');
    expect(host.querySelector('tbody tr')?.textContent).toContain('Grupo 10');
    const filtro = host.querySelector('input')!;
    filtro.value = 'Grupo 20';
    filtro.dispatchEvent(new KeyboardEvent('keyup'));
    expect(await pie()).toContain('1-1 de 1');
    expect(fixture.componentInstance.paginator.pageIndex).toBe(0);
    expect(host.querySelector('tbody tr')?.textContent).toContain('Grupo 20');
    fixture.componentInstance.paginator.pageSize = 20;
    filtro.value = '';
    filtro.dispatchEvent(new KeyboardEvent('keyup'));
    expect(await pie()).toContain('1-20 de 21');
    expect(host.querySelectorAll('tbody tr').length).toBe(20);
  });
});
