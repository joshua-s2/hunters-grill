import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import {
  Badge,
  Button,
  Checkbox,
  Container,
  Drawer,
  Heading,
  Input,
  Label,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { sdk } from "../lib/sdk"

// Mirrors ALLERGENS in src/lib/allergens.ts (not imported: the admin is built
// separately from the server code).
const ALLERGENS: [string, string][] = [
  ["celery", "Celery"],
  ["gluten", "Cereals containing gluten"],
  ["crustaceans", "Crustaceans"],
  ["eggs", "Eggs"],
  ["fish", "Fish"],
  ["lupin", "Lupin"],
  ["milk", "Milk"],
  ["molluscs", "Molluscs"],
  ["mustard", "Mustard"],
  ["peanuts", "Peanuts"],
  ["sesame", "Sesame"],
  ["soya", "Soya"],
  ["sulphites", "Sulphur dioxide and sulphites"],
  ["tree_nuts", "Tree nuts"],
]
const LABELS = Object.fromEntries(ALLERGENS)

type Allergens = {
  contains: string[]
  cereal_types: string | null
  nut_types: string | null
  may_contain: string[]
  ingredients: string | null
}

const EMPTY: Allergens = {
  contains: [],
  cereal_types: null,
  nut_types: null,
  may_contain: [],
  ingredients: null,
}

const describe = (keys: string[], data: Allergens) =>
  ALLERGENS.filter(([key]) => keys.includes(key))
    .map(([key, label]) => {
      const detail =
        key === "gluten" ? data.cereal_types : key === "tree_nuts" ? data.nut_types : null
      return detail ? `${label} (${detail})` : label
    })
    .join(", ")

/** Mirrors allergenProblem in src/lib/allergens.ts, to explain before saving. */
const problemWith = (form: Allergens): string | null => {
  if (form.contains.includes("gluten") && !form.cereal_types?.trim()) {
    return "Say which cereals contain gluten, for example wheat or barley."
  }
  if (form.contains.includes("tree_nuts") && !form.nut_types?.trim()) {
    return "Say which nuts, for example almonds or cashews."
  }
  return null
}

const AllergenChecks = ({
  name,
  selected,
  disabled,
  onChange,
}: {
  name: string
  selected: string[]
  disabled: string[]
  onChange: (keys: string[]) => void
}) => (
  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
    {ALLERGENS.map(([key, label]) => {
      const id = `${name}-${key}`
      return (
        <div key={key} className="flex items-center gap-x-2">
          <Checkbox
            id={id}
            checked={selected.includes(key)}
            disabled={disabled.includes(key)}
            onCheckedChange={(checked) =>
              onChange(
                checked === true
                  ? [...selected, key]
                  : selected.filter((item) => item !== key)
              )
            }
          />
          <Label htmlFor={id} size="small">
            {label}
          </Label>
        </div>
      )
    })}
  </div>
)

/** Allergens and ingredients, which customers must see before they buy. */
const ProductAllergensWidget = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  const queryClient = useQueryClient()
  const queryKey = ["product-allergens", product.id]
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Allergens>(EMPTY)

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () =>
      sdk.client.fetch<{ allergens: Allergens | null }>(
        `/admin/products/${product.id}/allergens`
      ),
  })
  const saved = data?.allergens ?? null

  const save = useMutation({
    mutationFn: (form: Allergens) =>
      sdk.client.fetch<{ allergens: Allergens }>(`/admin/products/${product.id}/allergens`, {
        method: "POST",
        // Only the editable fields: the saved row also has id and timestamps.
        body: {
          contains: form.contains,
          cereal_types: form.cereal_types,
          nut_types: form.nut_types,
          may_contain: form.may_contain,
          ingredients: form.ingredients,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
      queryClient.invalidateQueries({ queryKey: ["allergens-missing"] })
      toast.success("Allergen information published")
      setOpen(false)
    },
  })

  const edit = () => {
    setForm(saved ?? EMPTY)
    save.reset()
    setOpen(true)
  }
  const problem = problemWith(form)
  // Shown in the drawer: a toast would appear behind it.
  const message = problem ?? (save.error ? save.error.message || "Could not save" : null)
  const update = (patch: Partial<Allergens>) => setForm({ ...form, ...patch })

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-x-2">
          <Heading level="h2">Allergens and ingredients</Heading>
          {!isLoading && !isError && (
            <Badge size="2xsmall" color={saved ? "green" : "red"}>
              {saved ? "Published" : "Missing"}
            </Badge>
          )}
        </div>
        <Button size="small" variant="secondary" onClick={edit} disabled={isLoading}>
          {saved ? "Edit" : "Add"}
        </Button>
      </div>

      {isError && (
        <Text size="small" className="px-6 py-4">
          Could not load the allergen information. Refresh to try again.
        </Text>
      )}
      {!isLoading && !isError && !saved && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          Customers are told this product's allergens aren't published yet and to ask before
          ordering. UK law requires allergen information before purchase: add it before launch.
        </Text>
      )}
      {saved && (
        <div className="flex flex-col gap-y-3 px-6 py-4">
          <div>
            <Text size="small" weight="plus">
              Contains
            </Text>
            <Text size="small" className="text-ui-fg-subtle">
              {describe(saved.contains, saved) || "None of the 14 major allergens"}
            </Text>
          </div>
          {saved.may_contain.length > 0 && (
            <div>
              <Text size="small" weight="plus">
                May contain
              </Text>
              <Text size="small" className="text-ui-fg-subtle">
                {saved.may_contain.map((key) => LABELS[key]).join(", ")}
              </Text>
            </div>
          )}
          <div>
            <Text size="small" weight="plus">
              Ingredients
            </Text>
            <Text size="small" className="text-ui-fg-subtle whitespace-pre-line">
              {saved.ingredients || "Not given"}
            </Text>
          </div>
        </div>
      )}

      <Drawer open={open} onOpenChange={setOpen}>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>Allergens and ingredients</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body className="flex flex-col gap-y-6 overflow-y-auto">
            <div className="flex flex-col gap-y-3">
              <div>
                <Label weight="plus">Contains</Label>
                <Text size="small" className="text-ui-fg-subtle">
                  Tick every allergen that is an ingredient. Leave all unticked only if it
                  contains none of the 14.
                </Text>
              </div>
              <AllergenChecks
                name="contains"
                selected={form.contains}
                disabled={form.may_contain}
                onChange={(contains) => update({ contains })}
              />
              {form.contains.includes("gluten") && (
                <div className="flex flex-col gap-y-1">
                  <Label htmlFor="cereal-types" size="small">
                    Which cereals? (required)
                  </Label>
                  <Input
                    id="cereal-types"
                    placeholder="e.g. wheat, barley"
                    value={form.cereal_types ?? ""}
                    onChange={(e) => update({ cereal_types: e.target.value })}
                  />
                </div>
              )}
              {form.contains.includes("tree_nuts") && (
                <div className="flex flex-col gap-y-1">
                  <Label htmlFor="nut-types" size="small">
                    Which nuts? (required)
                  </Label>
                  <Input
                    id="nut-types"
                    placeholder="e.g. almonds, cashews"
                    value={form.nut_types ?? ""}
                    onChange={(e) => update({ nut_types: e.target.value })}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-y-3">
              <div>
                <Label weight="plus">May contain</Label>
                <Text size="small" className="text-ui-fg-subtle">
                  Not an ingredient, but could get in from the kitchen, for example equipment
                  shared with peanut dishes.
                </Text>
              </div>
              <AllergenChecks
                name="may-contain"
                selected={form.may_contain}
                disabled={form.contains}
                onChange={(may_contain) => update({ may_contain })}
              />
            </div>

            <div className="flex flex-col gap-y-1">
              <Label htmlFor="ingredients" weight="plus">
                Ingredients
              </Label>
              <Text size="small" className="text-ui-fg-subtle">
                As printed on the pack, in order of weight.
              </Text>
              <Textarea
                id="ingredients"
                rows={5}
                maxLength={3000}
                value={form.ingredients ?? ""}
                onChange={(e) => update({ ingredients: e.target.value })}
              />
            </div>
          </Drawer.Body>
          <Drawer.Footer>
            {message && (
              <Text size="small" className="text-ui-fg-error mr-auto" role="alert">
                {message}
              </Text>
            )}
            <Drawer.Close asChild>
              <Button variant="secondary" size="small">
                Cancel
              </Button>
            </Drawer.Close>
            <Button
              size="small"
              isLoading={save.isPending}
              disabled={!!problem}
              onClick={() => save.mutate(form)}
            >
              Publish
            </Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>
    </Container>
  )
}

export const config = defineWidgetConfig({
  id: "product-allergens",
  zone: "product.details",
})

export default ProductAllergensWidget
