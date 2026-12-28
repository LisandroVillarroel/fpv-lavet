import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StorageService } from '@core/guards/storage.service';
import { paginadorEnEspanol } from '@shared/ui/paginador';
import FichasList from './fichas-list';
import { FichasService } from './fichas.service';

describe('FichasList', () => {
  async function crearLista() {
    const fichas = [
      { nombre: 'Luna', tutorNombre: 'Zoe', especieNombre: 'Felino', razaNombre: 'Siamés', genero: 'Macho', peso: 12 },
      { nombre: 'Alba', tutorNombre: 'Ana', especieNombre: 'Canino', razaNombre: 'Beagle', genero: 'Hembra', peso: 3.3 },
    ];
    TestBed.configureTestingModule({
      imports: [FichasList],
      providers: [
        paginadorEnEspanol,
        { provide: StorageService, useValue: { get: () => null } },
        { provide: FichasService, useValue: { obtenerPorEmpresa: () => of(fichas) } },
      ],
    });
    const fixture = TestBed.createComponent(FichasList);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('ordena las seis columnas en ambos sentidos al pulsar sus encabezados', async () => {
    const fixture = await crearLista();
    const host: HTMLElement = fixture.nativeElement;
    const primera = () => host.querySelector('tbody tr .col-nombre')?.textContent?.trim();
    for (const columna of ['nombre', 'tutor', 'especie', 'raza', 'genero', 'peso']) {
      const encabezado = host.querySelector<HTMLElement>(`th.col-${columna}`)!;
      encabezado.click();
      fixture.detectChanges();
      expect(primera()).toBe('Alba');
      encabezado.click();
      fixture.detectChanges();
      expect(primera()).toBe('Luna');
    }
  });

  it('muestra el rango de fichas visibles y recalcula el total al filtrar', async () => {
    const fixture = await crearLista();
    const host: HTMLElement = fixture.nativeElement;
    const pie = () => host.querySelector('mat-paginator')?.textContent;
    expect(pie()).toContain('Registros por página');
    expect(pie()).toContain('1-2 de 2');
    const { dataSource, paginator } = fixture.componentInstance;
    dataSource.data = Array.from({ length: 11 }, (_, i) => dataSource.data[i % 2]);
    await fixture.whenStable();
    paginator.nextPage();
    fixture.detectChanges();
    expect(pie()).toContain('6-10 de 11');
    dataSource.filter = 'sin coincidencias';
    await fixture.whenStable();
    fixture.detectChanges();
    expect(pie()).toContain('0-0 de 0');
  });
});
