import { MedusaContainer } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows"
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies"
import { CATEGORIES, PRODUCTS } from "../lib/catalogue"

/**
 * Initial store setup for The Hunters' Grill. Runs once per database as part
 * of `medusa db:migrate`.
 *
 * - One region (United Kingdom, GBP), 0% tax: the business is not VAT registered.
 * - One shipping option: DPD Next Day, flat GBP 9, mainland GB.
 *   Postcode exclusions (NI, islands, Highlands) are enforced at checkout.
 * - Categories and products from the original mockup. Product copy, photos and
 *   allergens are placeholders until the business supplies them.
 */
export default async function initialDataSeed({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  )

  logger.info("Seeding The Hunters' Grill store...")

  const {
    result: [salesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [
        {
          name: "Online shop",
          description: "thehuntersgrill.co.uk",
        },
      ],
    },
  })

  const {
    result: [publishableApiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        {
          title: "Storefront",
          type: "publishable",
          created_by: "",
        },
      ],
    },
  })

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableApiKey.id, add: [salesChannel.id] },
  })

  await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: "The Hunters' Grill",
          supported_currencies: [{ currency_code: "gbp", is_default: true }],
          default_sales_channel_id: salesChannel.id,
        },
      ],
    },
  })

  // pp_system_default places orders without taking money, so it is only a
  // stand-in for machines without Stripe keys, never an extra option.
  const paymentProviders = [
    process.env.STRIPE_API_KEY ? "pp_stripe_stripe" : "pp_system_default",
  ]

  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "United Kingdom",
          currency_code: "gbp",
          countries: ["gb"],
          automatic_taxes: true,
          payment_providers: paymentProviders,
          metadata: {
            ...DEFAULT_REGION_STORE_POLICIES,
            // Perishable food: no change-of-mind returns.
            return_window_days: 0,
            free_returns: false,
            shipping_rate: 9,
            // Made fresh to order and dispatched within 48 hours.
            handling_days_min: 1,
            handling_days_max: 2,
            transit_days_min: 1,
            transit_days_max: 1,
          },
        },
      ],
    },
  })

  await createTaxRegionsWorkflow(container).run({
    input: [
      {
        country_code: "gb",
        provider_id: "tp_system",
        default_tax_rate: {
          rate: 0,
          code: "NOT_VAT_REGISTERED",
          name: "Not VAT registered",
        },
      },
    ],
  })

  const {
    result: [stockLocation],
  } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "The Hunters' Grill kitchen",
          // Placeholder until the business confirms its dispatch address.
          address: { address_1: "", city: "", country_code: "GB" },
        },
      ],
    },
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  // The default shipping profile is created by a core migration.
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const shippingProfile = shippingProfiles[0]

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "UK delivery",
    type: "shipping",
    service_zones: [
      {
        name: "Mainland Great Britain",
        geo_zones: [{ type: "country", country_code: "gb" }],
      },
    ],
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "DPD Next Day",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "DPD Next Day",
          description: "Frozen, tracked next-day delivery after dispatch.",
          code: "dpd-next-day",
        },
        prices: [
          { currency_code: "gbp", amount: 9 },
          { region_id: region.id, amount: 9 },
        ],
        rules: [
          { attribute: "enabled_in_store", value: "true", operator: "eq" },
          { attribute: "is_return", value: "false", operator: "eq" },
        ],
      },
    ],
  })

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: stockLocation.id, add: [salesChannel.id] },
  })

  logger.info("Seeding categories and products...")

  const { result: categories } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: CATEGORIES.map((category, rank) => ({
        name: category.name,
        handle: category.handle,
        is_active: true,
        rank,
      })),
    },
  })
  const categoryId = (handle: string) =>
    categories.find((c) => c.handle === handle)!.id

  await createProductsWorkflow(container).run({
    input: {
      products: PRODUCTS.map((product) => ({
        title: product.title,
        handle: product.handle,
        description: product.description,
        status: ProductStatus.PUBLISHED,
        category_ids: [categoryId(product.category)],
        shipping_profile_id: shippingProfile.id,
        options: [{ title: "Pack size", values: [product.packSize] }],
        metadata: {
          price_on_request: product.price === null,
          // Filled in by the business before launch.
          allergens: [],
          content_status: "placeholder",
        },
        variants: [
          {
            title: product.packSize,
            sku: product.sku,
            manage_inventory: true,
            options: { "Pack size": product.packSize },
            prices:
              product.price === null
                ? []
                : [{ currency_code: "gbp", amount: product.price }],
          },
        ],
        sales_channels: [{ id: salesChannel.id }],
      })),
    },
  })

  // Development stock levels. The business sets real levels in the admin.
  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id"],
  })

  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: inventoryItems.map((item) => ({
        location_id: stockLocation.id,
        stocked_quantity: 50,
        inventory_item_id: item.id,
      })),
    },
  })

  logger.info("Finished seeding The Hunters' Grill store.")
}
