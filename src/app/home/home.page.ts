import { Component } from '@angular/core';
import { Platform } from  '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Device } from '@capacitor/device';
import { Network } from '@capacitor/network';
import { Geolocation } from '@capacitor/geolocation';
import { NgZone } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  
  // MARK:Init variables
  public capacitorInfo: {
    platformName: string,
    native: boolean,
    camera: boolean 
  } = { platformName: '', native: false, camera: false };

  public deviceInfo: {
    name: string,
    os: string,
    osVersion: string,
    manufacturer: string,
    isVirtual: boolean,
    uuid: string
  } = { name: '', os: '', osVersion: '', manufacturer: '', isVirtual: false, uuid: '' };
  
  public bateryInfo:  {
    bateryLevel: number,
    isCharging: boolean
  } = { bateryLevel: 0, isCharging: false };

  public networkInfo:  {
    isConnected: boolean,
    connectionType: string
  } = { isConnected: false, connectionType: '' };

  public eventsLog: string[] = [];

  public geoInfo: {
    latitude?: number;
    longitude?: number;
    accuracy?: number
  } = {};

  constructor(private platform: Platform, private ngZone: NgZone) {
    // Back button
    this.platform.backButton.subscribeWithPriority(-1, () => {
      App.exitApp();
    });

    // MARK: Capacitor
    this.capacitorInfo = {
      "platformName": Capacitor.getPlatform(),
      "native": Capacitor.isNativePlatform(),
      "camera": Capacitor.isPluginAvailable('Camera')
    };

    // MARK: Device
    Device.getInfo().then( result => {
      this.deviceInfo = {
        "name": result.name ?? 'Unknown',
        "os": result.operatingSystem,
        "osVersion": result.osVersion,
        "manufacturer": result.manufacturer,
        "isVirtual": result.isVirtual,
        "uuid": result.webViewVersion
      };
    });

    // MARK: Batery
    Device.getBatteryInfo().then( result => {
      this.bateryInfo = {
        "bateryLevel" : result.batteryLevel ?? 0,
        "isCharging" : result.isCharging ?? false
      };
    });

    // MARK: Network
    /*const obtenerCurrentNetworkStatus = async () => {
      const status = await Network.getStatus();
      console.log('Estado1: ', status);
    };
    obtenerCurrentNetworkStatus();*/
    
    Network.getStatus().then( status => {
      this.networkInfo = {
        "isConnected": status.connected,
        "connectionType": status.connectionType
      };
    });

    Network.addListener('networkStatusChange', status => {
      this.ngZone.run(() => {
        this.networkInfo = {
          "isConnected": status.connected,
          "connectionType": status.connectionType
        };
        const msg = status.connected
          ? `Cambio tipo conexión a ${status.connectionType}`
          : 'Cambio: desconectado';
        this.eventsLog.unshift(msg);
      });
      console.log('Cambio de estado:', status);
    });

    // MARK: Events -> add to log
    App.addListener('resume', () => {
      this.ngZone.run(() => this.eventsLog.unshift('onResume'));
    });

    App.addListener('pause', () => {
      this.ngZone.run(() => this.eventsLog.unshift('onPause'));
    });

    App.addListener('appStateChange', ({ isActive }) => {
      this.ngZone.run(() => this.eventsLog.unshift(isActive ? 'onStart' : 'onStop'));
    });

    // MARK: Geolocation - current position + watch
   Geolocation.getCurrentPosition().then(position => {
     this.geoInfo = {
       latitude: position.coords.latitude,
       longitude: position.coords.longitude,
       accuracy: position.coords.accuracy
     };
   }).catch(err => console.warn('Geolocation.getCurrentPosition error', err));

  }

  ngOnDestroy(): void {
    Network.removeAllListeners();
    App.removeAllListeners();
  }

}