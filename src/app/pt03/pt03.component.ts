import { Component } from '@angular/core';
import Swal from 'sweetalert2';
import { BackendService } from 'src/app/backend.service';
import { ActivatedRoute, Router } from '@angular/router';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { GlobalConstants } from 'src/app/global-constants';
import { max } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from '../authentication.service';

@Component({
  selector: 'app-pt03',
  templateUrl: './pt03.component.html',
  styleUrls: ['./pt03.component.css'],
})
export class Pt03Component {
  id: any = '';

  date: any;
  receipt: any;
  primary: any;
  secondary: any;
  frequency: any;
  sample: any;
  temperature: any;
  humidity: any;
  pressure: any = '1001';
  maxV: any;

  phs: any[] = [];
  duts: any[] = [];
  equipos: any[] = [];
  workers: any[] = [];

  selectedPH: any = [];
  selectedDUT: any = [];
  selectedEquipo: any = [
    { id: '820-0000HV Test', name: '820-0000 GENERADOR DE IMPULSOS' },
    { id: '648-0000HV Test', name: '648-0000 SISTEMA DE MEDIDA PARA IG' },
    { id: '648-0502HV Test', name: '648-0502 SHUNT Q 0.47 Ohm' },
    { id: '648-0500HV Test', name: '648-0500 SHUNT 0.1 ohm' },
  ];
  selectedAuxiliar: any = [
    { id: '626-0000HV Test', name: '626-0000 Termohigrometro Digital TM-183' },
  ];
  selectedWorker: any = [];

  create: any = true;
  completed: boolean = false;

  componentPulse: any;
  componentUT: any;
  componentT1: any;
  componentT2: any;
  componentBeta: any;
  componentMax: any;
  componentMin: any;
  componentApproved: any;

  components: any[] = [
    {
      Pulse: [{ id: 1, name: 'RW' }],
      Approved: [],
      pulse: 'RW',
      ut: '',
      t1: '',
      t2: '',
      beta: '',
      max: '',
      min: '',
      approved: '',
    },
    {
      Pulse: [{ id: 2, name: 'FW' }],
      Approved: [],
      pulse: 'FW',
      ut: '',
      t1: '',
      t2: '',
      beta: '',
      max: '',
      min: '',
      approved: '',
    },
    {
      Pulse: [{ id: 2, name: 'FW' }],
      Approved: [],
      pulse: 'FW',
      ut: '',
      t1: '',
      t2: '',
      beta: '',
      max: '',
      min: '',
      approved: '',
    },
    {
      Pulse: [{ id: 2, name: 'FW' }],
      Approved: [],
      pulse: 'FW',
      ut: '',
      t1: '',
      t2: '',
      beta: '',
      max: '',
      min: '',
      approved: '',
    },
    {
      Pulse: [{ id: 1, name: 'RW' }],
      Approved: [],
      pulse: 'RW',
      ut: '',
      t1: '',
      t2: '',
      beta: '',
      max: '',
      min: '',
      approved: '',
    },
  ];
  selectedComponent: any = {};
  editedComponent: any = {};
  index: any = -1;

  SingleSettings: any = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    selectAllText: 'Seleccionar todos',
    unSelectAllText: 'Deseleccionar todos',
    itemsShowLimit: 7,
    allowSearchFilter: true,
  };

  DUTSettings: any = {
    singleSelection: true,
    idField: 'id',
    textField: 'description',
    selectAllText: 'Seleccionar todos',
    unSelectAllText: 'Deseleccionar todos',
    itemsShowLimit: 7,
    allowSearchFilter: true,
  };

  MultipleSettings: any = {
    singleSelection: false,
    idField: 'id',
    textField: 'name',
    selectAllText: 'Seleccionar todos',
    unSelectAllText: 'Deseleccionar todos',
    itemsShowLimit: 7,
    allowSearchFilter: true,
  };

  Pulses: any[] = [
    { id: 0, name: 'CAL' },
    { id: 1, name: 'RW' },
    { id: 2, name: 'FW' },
  ];

  Approved: any[] = [
    { id: 0, name: 'Approved' },
    { id: 1, name: 'Not Approved' },
    { id: 2, name: 'Revision Required' },
  ];

  constructor(
    private router: Router,
    protected backendService: BackendService,
    protected route: ActivatedRoute,
    private http: HttpClient,
    protected auth: AuthenticationService,
  ) {}

  private normalizeDateForInput(value: any): string | undefined {
    if (!value) return undefined;

    if (value instanceof Date && !isNaN(value.getTime())) {
      return value.toISOString().split('T')[0];
    }

    const raw = String(value).trim();
    const yyyyMmDdMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (yyyyMmDdMatch) {
      return `${yyyyMmDdMatch[1]}-${yyyyMmDdMatch[2]}-${yyyyMmDdMatch[3]}`;
    }

    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }

    return undefined;
  }

  private getRequiredTestDate(): string | undefined {
    const normalizedDate = this.normalizeDateForInput(this.date);
    if (!normalizedDate) {
      Swal.fire({
        icon: 'error',
        title: 'Date is required',
        text: 'Please select a valid test date',
      });
      return undefined;
    }

    this.date = normalizedDate;
    return normalizedDate;
  }

  goToPage(pageName: string): void {
    this.router.navigate([`${pageName}`]);
  }

  async ngOnInit() {
    await this.auth.authorized();
    setTimeout(async () => {
      if (!(await this.auth.authorized())) {
        alert('No estas autorizado');
        window.location.replace(
          'http://' + window.location.host + '/menu-sagep'
        );
      }
    }, 7000);

    let equipos = {
      bd: 'hvtest2',
      action: 'get',
      table: 'equipment_catalog',
      opts: {},
    };
    let workers = {
      bd: 'hvtest2',
      action: 'get',
      table: 'team_user',
      opts: {
        relationship: {
          user: ['team_user.user_id', 'user.id'],
        },
        whereRelationship: {
          'user.is_active': 1,
          or: {
            'team_user.team_id': '5f342030dc6fb1fcb',
            'user.id': ['5f725f8bbe4930e77', '65a07b62855aa0acf'],
          },
        },
      },
    };
    let phs = {
      bd: 'hvtest2',
      action: 'get',
      table: 'opportunity',
      opts: {},
    };

    this.backendService.post(equipos).subscribe((result: any) => {
      let aux: any[] = [];
      result.result.forEach((equipo: any) => {
        equipo.name = equipo.idequipment + ' ' + equipo.name;
        aux.push(equipo);
      });
      this.equipos = aux;
    });
    this.backendService.post(phs).subscribe((result: any) => {
      this.phs = result.result;
    });
    this.backendService.post(workers).subscribe((result: any) => {
      let aux: any[] = [];

      result.result.forEach((element: any) => {
        if (element.user_id != '5f3817473a254d2d2') {
          if (aux.length > 0) {
            if (aux[aux.length - 1].id != element.user_id)
              aux.push({
                id: element.user_id,
                name: element.first_name + ' ' + element.last_name,
              });
          } else {
            aux.push({
              id: element.user_id,
              name: element.first_name + ' ' + element.last_name,
            });
          }
        }
      });

      this.workers = aux;
    });
  }

  addComponent(): void {
    this.components.push({
      Pulse: this.componentPulse,
      Approved: this.componentApproved,
      pulse:
        this.componentPulse[0] != undefined ? this.componentPulse[0].name : '',
      ut: this.componentUT,
      t1: this.componentT1,
      t2: this.componentT2,
      beta: this.componentBeta,
      max: this.componentMax,
      min: this.componentMin,
      approved:
        this.componentApproved[0] != undefined
          ? this.componentApproved[0].name
          : '',
    });
  }

  clickComponent(index: any): void {
    this.index = index;
    this.selectedComponent = this.components[index];
    this.editedComponent = { ...this.components[index] };
  }

  editComponent(): void {
    this.selectedComponent.Pulse = this.editedComponent.Pulse;
    this.selectedComponent.Approved = this.editedComponent.Approved;
    this.selectedComponent.pulse =
      this.editedComponent.Pulse[0] != undefined
        ? this.editedComponent.Pulse[0].name
        : '';
    this.selectedComponent.ut = this.editedComponent.ut;
    this.selectedComponent.t1 = this.editedComponent.t1;
    this.selectedComponent.t2 = this.editedComponent.t2;
    this.selectedComponent.beta = this.editedComponent.beta;
    this.selectedComponent.max = this.editedComponent.max;
    this.selectedComponent.min = this.editedComponent.min;
    this.selectedComponent.approved =
      this.editedComponent.Approved[0] != undefined
        ? this.editedComponent.Approved[0].name
        : '';
  }

  deleteComponent(): void {
    this.components.splice(this.index, 1);
  }

  cleanModal(): void {
    this.componentPulse = [];
    this.componentUT = '';
    this.componentT1 = '';
    this.componentT2 = '';
    this.componentBeta = '';
    this.componentMax = '';
    this.componentMin = '';
    this.componentApproved = [];
  }

  phSelect(item: any) {
    let duts = {
      bd: 'orden',
      action: 'get',
      table: 'dut_service',
      opts: {
        customSelect: 'dut_service.*',
        customRelationship:
          'inner join service on service.id = dut_service.id_service',
        whereRelationship: {
          'service.id_project': item.id,
          like: { 'dut_service.pt': '%03%' },
        },
      },
    };
    Swal.fire({
      showConfirmButton: false,
      title: 'Cargando datos',
      text: 'Espera un momento',
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    this.backendService
      .post(duts, GlobalConstants.URLNuevo)
      .subscribe((result: any) => {
        let aux: any[] = result.result;
        aux.forEach((e: any) => {
          e.description =
            e.description + ' Numero de Serie: ' + e.serial_number;
        });
        this.duts = aux;
        Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: '',
          showConfirmButton: false,
          timer: 1,
        });
      });
  }

  dutSelect(item: any) {
    console.log('DUT seleccionado:', item);
    console.log('Descripción completa:', item.description);

    let snumber: any = item.description.split(' ');
    console.log('Partes de la descripción:', snumber);
    console.log('Número de serie extraído:', snumber.at(-1));
    snumber = snumber.at(-1);
    let main = {
      bd: 'toma_datos',
      action: 'get',
      table: 'pt03_main',
      opts: {
        customSelect: 'pt03_main.*',
        customRelationship:
          'inner join orden.dut_service on orden.dut_service.serial_number = pt03_main.serial_number inner join orden.service on orden.service.id = orden.dut_service.id_service',
        whereRelationship: {
          or: {
            'pt03_main.id_dut_service': item.id,
            and: {
              'orden.service.id_project': this.selectedPH[0].id,
              'orden.dut_service.serial_number': snumber,
            },
          },
        },
      },
    };
    Swal.fire({
      showConfirmButton: false,
      title: 'Cargando datos',
      text: 'Espera un momento',
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    this.backendService
      .post(main, GlobalConstants.URLNuevo)
      .subscribe((result: any) => {
        if (result.result.length > 0) {
          let resultado = result.result[0];
          let finishworker = false;
          let finishaux = false;
          let finishequip = false;
          let finishtest = false;
          this.id = resultado.id;

          this.date = this.normalizeDateForInput(resultado.date);
          this.temperature = resultado.temperature;
          this.humidity = resultado.humidity;
          this.pressure = resultado.pressure;
          this.maxV = resultado.max_voltage;
          this.primary = resultado.primary_markings;
          this.secondary = resultado.secondary_markings;
          this.receipt = this.normalizeDateForInput(resultado.date_receipt);
          this.sample = resultado.sample_number;
          this.frequency = resultado.frequency;
          this.completed = resultado.completed;

          let workers = {
            bd: 'toma_datos',
            action: 'get',
            table: 'pt03_worker',
            opts: {
              where: { id_main: this.id },
            },
          };
          let auxiliar = {
            bd: 'toma_datos',
            action: 'get',
            table: 'pt03_auxiliar',
            opts: {
              where: { id_main: this.id },
            },
          };
          let equipment = {
            bd: 'toma_datos',
            action: 'get',
            table: 'pt03_equipment',
            opts: {
              where: { id_main: this.id },
            },
          };
          let test = {
            bd: 'toma_datos',
            action: 'get',
            table: 'pt03_test',
            opts: {
              where: { id_main: this.id },
            },
          };

          this.backendService
            .post(test, GlobalConstants.URLNuevo)
            .subscribe((result: any) => {
              let aux: any[] = [];
              if (result.result.length > 0) {
                result.result.forEach((element: any) => {
                  let p = this.Pulses.find((e: any) => e.name == element.pulse);
                  let a = this.Approved.find(
                    (e: any) => e.name == element.approved
                  );
                  aux.push({
                    Pulse: p != undefined ? [p] : [],
                    Approved: a != undefined ? [a] : [],
                    pulse: element.pulse,
                    ut: element.ut,
                    t1: element.t1,
                    t2: element.t2,
                    beta: element.beta,
                    max: element.Imax,
                    min: element.Imin,
                    approved: element.approved != null ? element.approved : '',
                  });
                });
              }

              this.components = aux;

              finishtest = true;
              if (finishaux && finishequip && finishtest && finishworker) {
                Swal.fire({
                  position: 'top-end',
                  icon: 'success',
                  title: '',
                  showConfirmButton: false,
                  timer: 1,
                });
              }
            });

          this.backendService
            .post(workers, GlobalConstants.URLNuevo)
            .subscribe((result: any) => {
              let aux: any[] = [];
              if (result.result.length > 0) {
                result.result.forEach((element: any) => {
                  let p = this.workers.find(
                    (e: any) => e.id == element.id_user
                  );
                  aux.push({
                    id: p.id,
                    name: p.name,
                  });
                });
              }

              this.selectedWorker = aux;

              finishworker = true;
              if (finishaux && finishequip && finishtest && finishworker) {
                Swal.fire({
                  position: 'top-end',
                  icon: 'success',
                  title: '',
                  showConfirmButton: false,
                  timer: 1,
                });
              }
            });

          this.backendService
            .post(auxiliar, GlobalConstants.URLNuevo)
            .subscribe((result: any) => {
              let aux: any[] = [];
              if (result.result.length > 0) {
                result.result.forEach((element: any) => {
                  let p = this.equipos.find(
                    (e: any) => e.id == element.id_equipment
                  );
                  aux.push({
                    id: p.id,
                    name: p.name,
                  });
                });
              }

              this.selectedAuxiliar = aux;

              finishaux = true;
              if (finishaux && finishequip && finishtest && finishworker) {
                Swal.fire({
                  position: 'top-end',
                  icon: 'success',
                  title: '',
                  showConfirmButton: false,
                  timer: 1,
                });
              }
            });

          this.backendService
            .post(equipment, GlobalConstants.URLNuevo)
            .subscribe((result: any) => {
              let aux: any[] = [];
              if (result.result.length > 0) {
                result.result.forEach((element: any) => {
                  let p = this.equipos.find(
                    (e: any) => e.id == element.id_equipment
                  );
                  aux.push({
                    id: p.id,
                    name: p.name,
                  });
                });
              }

              this.selectedEquipo = aux;

              finishequip = true;
              if (finishaux && finishequip && finishtest && finishworker) {
                Swal.fire({
                  position: 'top-end',
                  icon: 'success',
                  title: '',
                  showConfirmButton: false,
                  timer: 1,
                });
              }
            });

          this.create = false;
        } else {
          this.id = '';

          this.completed = false;
          this.date = undefined;
          this.temperature = undefined;
          this.humidity = undefined;
          this.pressure = '1001';
          this.selectedWorker = [];
          this.components = [
            {
              Pulse: [{ id: 1, name: 'RW' }],
              Approved: [],
              pulse: 'RW',
              ut: '',
              t1: '',
              t2: '',
              beta: '',
              max: '',
              min: '',
              approved: '',
            },
            {
              Pulse: [{ id: 2, name: 'FW' }],
              Approved: [],
              pulse: 'FW',
              ut: '',
              t1: '',
              t2: '',
              beta: '',
              max: '',
              min: '',
              approved: '',
            },
            {
              Pulse: [{ id: 2, name: 'FW' }],
              Approved: [],
              pulse: 'FW',
              ut: '',
              t1: '',
              t2: '',
              beta: '',
              max: '',
              min: '',
              approved: '',
            },
            {
              Pulse: [{ id: 2, name: 'FW' }],
              Approved: [],
              pulse: 'FW',
              ut: '',
              t1: '',
              t2: '',
              beta: '',
              max: '',
              min: '',
              approved: '',
            },
            {
              Pulse: [{ id: 1, name: 'RW' }],
              Approved: [],
              pulse: 'RW',
              ut: '',
              t1: '',
              t2: '',
              beta: '',
              max: '',
              min: '',
              approved: '',
            },
          ];
          this.selectedEquipo = [
            { id: '820-0000HV Test', name: '820-0000 GENERADOR DE IMPULSOS' },
            {
              id: '648-0000HV Test',
              name: '648-0000 SISTEMA DE MEDIDA PARA IG',
            },
            { id: '648-0502HV Test', name: '648-0502 SHUNT Q 0.47 Ohm' },
            { id: '648-0500HV Test', name: '648-0500 SHUNT 0.1 ohm' },
          ];
          this.selectedAuxiliar = [
            {
              id: '626-0000HV Test',
              name: '626-0000 Termohigrometro Digital TM-183',
            },
          ];
          this.create = true;
          Swal.fire({
            position: 'top-end',
            icon: 'success',
            title: '',
            showConfirmButton: false,
            timer: 1,
          });
        }
      });
  }

  generate() {
    if (this.selectedPH.length == 0 || this.selectedDUT.length == 0) {
      Swal.fire({
        icon: 'error',
        title: 'PH and DUT not selected',
        text: 'Please select a PH and a DUT',
      });
      return;
    }
    const testDate = this.getRequiredTestDate();
    if (!testDate) {
      return;
    }

    let info = {
      project: this.selectedPH[0],
      dut: this.selectedDUT[0],
      tests: this.components,
      temperature: this.temperature,
      humidity: this.humidity,
      pressure: this.pressure,
      date: testDate,
      receipt: this.normalizeDateForInput(this.receipt),
      primary: this.primary,
      secondary: this.secondary,
      frequency: this.frequency,
      sample: this.sample,
      personal: this.selectedWorker,
      equipos: this.selectedEquipo,
      auxiliar: this.selectedAuxiliar,
      max_voltage: this.maxV,
    };
    Swal.fire({
      showConfirmButton: false,
      title: 'Generaating document',
      text: 'Espera un momento',
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    this.backendService.generate(info).subscribe((result: any) => {
      window.open(GlobalConstants.URLNuevo + result.filename, '_blank');
      Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: '',
        showConfirmButton: false,
        timer: 100,
      });
    });
  }

  submit() {
    if (this.selectedPH.length == 0 || this.selectedDUT.length == 0) {
      Swal.fire({
        icon: 'error',
        title: 'PH and DUT not selected',
        text: 'Please select a PH and a DUT',
      });
      return;
    }
    const testDate = this.getRequiredTestDate();
    if (!testDate) {
      return;
    }

    //// Declaracion de variables a usar
    let id = this.create ? 'self' : this.id;
    let action = this.create ? 'create' : 'update';
    let where = this.create ? undefined : { id: this.id };
    let idsequipos: any[] = [];
    let idsauxiliar: any[] = [];
    let idsworkers: any[] = [];
    let pulses: any[] = [];
    let ut: any[] = [];
    let t1: any[] = [];
    let t2: any[] = [];
    let beta: any[] = [];
    let Imax: any[] = [];
    let Imin: any[] = [];
    let approved: any[] = [];
    let relationship: any = {};
    let deleteRelationship: any = {};
    let snumber: any = this.selectedDUT[0].description.split(' ');
    snumber = snumber.at(-1);
    let attributesMain = {
      id_project: this.selectedPH[0].id,
      id_dut_service: this.selectedDUT[0].id,
      serial_number: snumber,
      date: testDate,
      temperature: this.temperature,
      humidity: this.humidity,
      pressure: this.pressure,
      date_receipt: this.normalizeDateForInput(this.receipt),
      primary_markings: this.primary,
      secondary_markings: this.secondary,
      frequency: this.frequency,
      sample_number: this.sample,
      max_voltage: this.maxV,
    };
    //componentes
    this.components.forEach((element: any) => {
      pulses.push(element.pulse);
      ut.push(element.ut);
      t1.push(element.t1);
      t2.push(element.t2);
      beta.push(element.beta);
      Imax.push(element.max);
      Imin.push(element.min);
      approved.push(element.approved);
    });

    if (!this.create) {
      deleteRelationship['pt03_test'] = {
        id_main: id,
      };
    }

    if (pulses.length > 0) {
      relationship['pt03_test'] = {
        id_main: id,
        pulse: pulses,
        ut: ut,
        t1: t1,
        t2: t2,
        beta: beta,
        Imax: Imax,
        Imin: Imin,
        approved: approved,
      };
    }

    // Relaciones del principal
    this.selectedEquipo.forEach((element: any) => {
      idsequipos.push(element.id);
    });

    if (!this.create) {
      deleteRelationship['pt03_equipment'] = {
        id_main: id,
      };
    }

    if (idsequipos.length > 0) {
      relationship['pt03_equipment'] = {
        id_main: id,
        id_equipment: idsequipos,
      };
    }

    this.selectedAuxiliar.forEach((element: any) => {
      idsauxiliar.push(element.id);
    });

    if (!this.create) {
      deleteRelationship['pt03_auxiliar'] = {
        id_main: id,
      };
    }

    if (idsauxiliar.length > 0) {
      relationship['pt03_auxiliar'] = {
        id_main: id,
        id_equipment: idsauxiliar,
      };
    }

    this.selectedWorker.forEach((element: any) => {
      idsworkers.push(element.id);
    });

    if (!this.create) {
      deleteRelationship['pt03_worker'] = {
        id_main: id,
      };
    }

    if (idsworkers.length > 0) {
      relationship['pt03_worker'] = {
        id_main: id,
        id_user: idsworkers,
      };
    }

    // Datos que se van a lanzar al servidor
    let info = {
      bd: 'toma_datos',
      action: action,
      table: 'pt03_main',
      opts: {
        attributes: attributesMain,
        deleteRelationship: deleteRelationship,
        relationship: relationship,
        where: where,
      },
    };
    // Mandamos la informacion
    Swal.fire({
      showConfirmButton: false,
      title: 'Procesando datos',
      text: 'Espera un momento',
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    this.backendService
      .post(info, GlobalConstants.URLNuevo)
      .subscribe((data: any) => {
        if (data.result) {
          Swal.fire({
            position: 'top-end',
            icon: 'success',
            title: 'Tu registro se realizo',
            showConfirmButton: false,
            timer: 1500,
          });
          this.dutSelect(this.selectedDUT[0]);
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'No se realizo el registro',
          });
        }
      });
  }

  load(event: any) {
    event.preventDefault();
    if (this.selectedPH.length == 0 || this.selectedDUT.length == 0) {
      Swal.fire({
        icon: 'error',
        title: 'PH and DUT not selected',
        text: 'Please select a PH and a DUT',
      });
      return;
    }
    let formData: FormData = new FormData();
    formData.append('project', this.selectedPH[0].id);
    formData.append('dut', this.selectedDUT[0].id);
    for (let index = 1; index <= event.target[1].files.length; index++) {
      const element = event.target[1].files[index - 1];
      formData.append('file[]', element);
    }
    Swal.fire({
      showConfirmButton: false,
      title: 'Proccessing',
      text: 'Wait a moment',
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    this.http
      .post(GlobalConstants.URLNuevo + 'loadFromFiles.php', formData)
      .subscribe((res: any) => {
        var ctx = this;
        setTimeout(function () {
          ctx.dutSelect(ctx.selectedDUT[0]);
        }, 1500);

        Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Data loaded',
          showConfirmButton: false,
          timer: 1500,
        });
      });
  }

  complete() {
    if (this.selectedPH.length == 0 || this.selectedDUT.length == 0) {
      Swal.fire({
        icon: 'error',
        title: 'PH and DUT not selected',
        text: 'Please select a PH and a DUT',
      });
      return;
    }
    // Datos que se van a lanzar al servidor
    let info = {
      bd: 'toma_datos',
      action: 'update',
      table: 'pt03_main',
      opts: {
        attributes: { completed: 1 },
        where: { id: this.id },
      },
    };
    // Mandamos la informacion
    Swal.fire({
      showConfirmButton: false,
      title: 'Procesando datos',
      text: 'Espera un momento',
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    this.backendService
      .post(info, GlobalConstants.URLNuevo)
      .subscribe((data: any) => {
        if (data.result) {
          Swal.fire({
            position: 'top-end',
            icon: 'success',
            title: 'Tu registro se realizo',
            showConfirmButton: false,
            timer: 1500,
          });
          this.completed = true;
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'No se realizo el registro',
          });
        }
      });
  }
}
