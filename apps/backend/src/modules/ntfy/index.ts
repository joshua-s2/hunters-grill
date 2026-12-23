import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import NtfyProviderService from "./service"

export default ModuleProvider(Modules.NOTIFICATION, {
  services: [NtfyProviderService],
})
