import { EnaService } from "@/services/ena.service";
import { AcomphService } from "@/services/acomph.service";
import { ChuvaService } from "@/services/chuva.service";
import axios from "axios";

export class appServiceProvider {
  static registerServices(app: any) {
    app.provide("acomphService", new AcomphService(axios));
    app.provide("chuvaService", new ChuvaService(axios));
    app.provide("enaService", new EnaService(axios));
  }
}
