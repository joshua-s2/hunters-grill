import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import type { CateringSettings } from "../../lib/catering"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"

const saveSettingsStep = createStep(
  "save-settings",
  async (input: CateringSettings, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const previous = await service.getSettings()
    return new StepResponse(await service.saveSettings(input), previous)
  },
  async (previous, { container }) => {
    if (previous) {
      const service: CateringModuleService = container.resolve(CATERING_MODULE)
      await service.saveSettings(previous)
    }
  }
)

/** Changes the deposit terms for quotes sent from now on. */
export const updateCateringSettingsWorkflow = createWorkflow(
  "update-catering-settings",
  (input: CateringSettings) => new WorkflowResponse(saveSettingsStep(input))
)
