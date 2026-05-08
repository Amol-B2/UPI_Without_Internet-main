import { BleManager, Device, State } from "react-native-ble-plx";
import { Buffer } from "buffer";
import type { StoredPacket } from "../types";

const serviceUuid = "8f44a720-ec41-4cf2-9f84-74b2edc9d37e";
const packetCharacteristicUuid = "417d3c2d-3d7d-47c2-b741-e4a48a71e91c";

export class BlePacketTransport {
  private manager = new BleManager();

  async getState(): Promise<State> {
    return this.manager.state();
  }

  scan(onDevice: (device: Device) => void) {
    this.manager.startDeviceScan([serviceUuid], null, (error, device) => {
      if (error || !device) return;
      onDevice(device);
    });
  }

  stopScan() {
    this.manager.stopDeviceScan();
  }

  async sendPacket(deviceId: string, storedPacket: StoredPacket) {
    const device = await this.manager.connectToDevice(deviceId);
    const readyDevice = await device.discoverAllServicesAndCharacteristics();
    const payload = Buffer.from(JSON.stringify(storedPacket), "utf8").toString("base64");
    await readyDevice.writeCharacteristicWithResponseForService(
      serviceUuid,
      packetCharacteristicUuid,
      payload
    );
  }

  destroy() {
    this.manager.destroy();
  }
}

export const bleTransport = new BlePacketTransport();
