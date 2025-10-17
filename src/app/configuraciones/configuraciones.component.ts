import { Component } from '@angular/core';
import Swal from 'sweetalert2';
import { BackendService } from 'src/app/backend.service';
import { ActivatedRoute, Router } from '@angular/router';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { GlobalConstants } from 'src/app/global-constants';

@Component({
  selector: 'app-configuraciones',
  templateUrl: './configuraciones.component.html',
  styleUrls: ['./configuraciones.component.css']
})
export class ConfiguracionesComponent {
  id: any = '';

  models: any[] = [];

  selectedModel: any = [];

  create:any = true;

  componentPhase: any;
  componentResistance: any;

  components: any[] = [];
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

  MultipleSettings: any = {
    singleSelection: false,
    idField: 'id',
    textField: 'name',
    selectAllText: 'Seleccionar todos',
    unSelectAllText: 'Deseleccionar todos',
    itemsShowLimit: 7,
    allowSearchFilter: true,
  };

  constructor(
    private router: Router,
    protected backendService: BackendService,
    protected route: ActivatedRoute
  ) { }

  goToPage(pageName: string): void {
    this.router.navigate([`${pageName}`]);
  }

  ngOnInit() {
    let models = {
      bd: 'hvtest2',
      action: 'get',
      table: 'opportunity',
      opts: {
      },
    };
    this.backendService.post(models).subscribe((result: any) => {
      this.models = result.result;
    });
  }
  
  addComponent(): void {
    this.components.push({
      phase: this.componentPhase,
      resistance: this.componentResistance,
    });
  }

  clickComponent(index: any): void {
    this.index = index;
    this.selectedComponent = this.components[index];
    this.editedComponent = { ...this.components[index] };
  }

  editComponent(): void {
    this.selectedComponent.phase = this.editedComponent.phase;
    this.selectedComponent.resistance = this.editedComponent.resistance;
  }

  deleteComponent(): void {
    this.components.splice(this.index,1);
  }

  cleanModal(): void {
    this.componentPhase = '';
    this.componentResistance = '';
  }

  phSelect(item:any){
    /*
    let main = {
      bd: 'dut',
      action: 'get',
      table: 'tests',
      opts:{ 
        relationship: {
          test_detail: ["test_detail.id_project","tests.id_project"]
        },
        where:{id_project:item.id}
      }
    }
    Swal.fire({
      showConfirmButton: false,
      title: 'Cargando datos',
      text: 'Espera un momento',
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    this.backendService.post(main,GlobalConstants.URLNuevo).subscribe((result:any)=>{
      if(result.result.length > 0){
        let components:any[] = [];
        let resultado = result.result[0];
        let account = this.clients.find((e:any)=>e.id==resultado.id_account);
        this.id = resultado.id_project;
        this.location = resultado.location;
        this.address = account.billing_address_street + ', ' +
          account.billing_address_city + ', ' +
          account.billing_address_state + ', ' +
          account.billing_address_country + ', ' +
          account.billing_address_postal_code;
        this.selectedClient = [{id:resultado.id_account,name:account.name}];
        this.accountCargar({id:resultado.id_account,name:account.name});
        //componentes
        result.result.forEach((component:any)=>{
          let pt = this.PTs.find((e:any)=>e.id == component.pt);
          let finishequipment = false;
          let finishworker = false;
          let equipment = {
            bd: 'dut',
            action: 'get',
            table: 'test_equipment',
            opts:{ 
              where:{id_test:component.id}
            }
          };
          let workers = {
            bd: 'dut',
            action: 'get',
            table: 'test_user',
            opts:{ 
              where:{id_test:component.id}
            }
          };
          component.PT = [pt];
          component.Date = component.date;
          component.Signer = component.signer;
          component.realizedDate = component.date;
          this.backendService.post(equipment,GlobalConstants.URLNuevo).subscribe((e:any)=>{
            let aux:any[] = [];
            component.equipos = '';
            if (e.result.length > 0){
              e.result.forEach((result:any)=>{
                let equipo = this.equipos.find((equipo:any)=>equipo.id ==  result.id_equipment);
                component.equipos += ' ' + equipo.name + ',';
                aux.push({id:equipo.id,name:equipo.name});
              });
              
              component.equipos = component.equipos.slice(0,-1);
            }
            component.Equipment = aux;
            finishequipment = true;
            if(finishworker && finishequipment)Swal.fire({
              position: 'top-end',
              icon: 'success',
              title: '',
              showConfirmButton: false,
              timer: 1,
            });
          });
          this.backendService.post(workers,GlobalConstants.URLNuevo).subscribe((e:any)=>{
            let aux:any[] = [];
            component.realizedBy = '';
            if (e.result.length > 0){
              e.result.forEach((result:any)=>{
                let worker = this.workers.find((worker:any)=>worker.id == result.id_user);
                component.realizedBy += worker.name + ',';
                aux.push({id:worker.id,name:worker.name});
              });
              component.realizedBy = component.realizedBy.slice(0,-1);
            }
            component.RealizedBy = aux;
            finishworker = true;
            if(finishworker && finishequipment)Swal.fire({
              position: 'top-end',
              icon: 'success',
              title: '',
              showConfirmButton: false,
              timer: 1,
            });
          });
          components.push(component);
        });
        this.components = components;
        this.create = false;
      }else{
        this.id = '';
        this.selectedClient = [];
        this.selectedContacts = [];
        this.location = '';
        this.address = '';
        this.create = true;
        // Componentes
        this.componentPT = undefined;
        this.componentDate = undefined;
        this.componentRealizedBy = undefined;
        this.componentSigner = undefined;
        this.componentEquipment = undefined;
        this.components = [];
        this.selectedComponent = {};
        this.editedComponent = {};
        Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: '',
          showConfirmButton: false,
          timer: 1,
        });
      }
    });
    */
  }

  dutSelect(item:any){

  }

  
  
  submit() {
    /*
    //// Declaracion de variables a usar
    let action = (this.create)?'create':'update';
    let where = (this.create)?undefined:{id_project:this.selectedPH[0].id};
    let idscontacts: any[] = [];
    let attributesDetail = {};
    let relationship: any = {};
    let deleteRelationship: any = {};
    let attributesMain = {
      id_project: this.selectedPH[0].id,
      id_account: this.selectedClient[0].id,
      location: this.location,
    };
    //componentes
    this.components.forEach((element:any) => {
      let action = (element.id == undefined)?'create':'update';
      let idtest = (element.id == undefined)?'self':element.id;
      let where = (element.id == undefined)?undefined:{id:idtest};
      let idsworkers: any[] = [];
      let idsequipment:any[] = [];
      let relationship: any = {};
      let deleteRelationship: any = {};
      attributesDetail = {
        id_project: this.selectedPH[0].id,
        pt: element.pt,
        date: element.realizedDate,
        signer: element.signer
      };
      element.RealizedBy.forEach((worker:any)=>{
        idsworkers.push(worker.id);
      });
      element.Equipment.forEach((equipment:any)=>{
        idsequipment.push(equipment.id);
      });
      if(idsworkers.length > 0){
        relationship['test_user'] = {
          id_test: idtest,
          id_user: idsworkers,
        };
      }
      if(idsequipment.length > 0){
        relationship['test_equipment'] = {
          id_test: idtest,
          id_equipment: idsequipment,
        };
      }
      deleteRelationship['test_user'] = {
        id_test: idtest
      }
      deleteRelationship['test_equipment'] = {
        id_test: idtest
      }
      let info = {
        bd: 'dut',
        action: action,
        table: 'test_detail',
        opts: {
          attributes: attributesDetail,
          deleteRelationship: deleteRelationship,
          relationship: relationship,
          where: where,
        },
      };
      this.backendService.post(info, GlobalConstants.URLNuevo).subscribe((data: any) => {
        if (data.result) {
          Swal.fire({
            position: 'top-end',
            icon: 'success',
            title: 'Tu registro se realizo',
            showConfirmButton: false,
            timer: 1500,
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'No se realizo el registro',
          });
        }
      });
    });

    // Relaciones del principal
    this.selectedContacts.forEach((element: any) => {
      idscontacts.push(element.id);
    });
    
    deleteRelationship['test_contact'] = {
      id_project: this.selectedPH[0].id,
    };
    if (idscontacts.length > 0) {
      relationship['test_contact'] = {
        id_project: this.selectedPH[0].id,
        id_contact: idscontacts,
      };
    }

    // Datos que se van a lanzar al servidor
    let info = {
      bd: 'dut',
      action: action,
      table: 'tests',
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
          this.goToPage('test');
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'No se realizo el registro',
          });
        }
      });
      */
  }
}

