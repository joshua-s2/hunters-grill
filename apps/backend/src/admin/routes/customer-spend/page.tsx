import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChartBar } from "@medusajs/icons"
import { Container, Heading, Input, Select, Table, Text } from "@medusajs/ui"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { Link } from "react-router-dom"
import { formatPence, poundsToPence } from "../../lib/catering"
import { sdk } from "../../lib/sdk"

const PAGE_SIZE = 20
const FIRST_YEAR = 2026

type SpendRow = {
  customer_id: string
  spent_pence: number
  order_count: number
  customer: {
    email: string
    first_name: string | null
    last_name: string | null
  } | null
}

const nameOf = ({ customer }: SpendRow) =>
  customer
    ? [customer.first_name, customer.last_name].filter(Boolean).join(" ") || customer.email
    : "Deleted account"

const CustomerSpendPage = () => {
  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: thisYear - FIRST_YEAR + 1 }, (_, i) => thisYear - i)
  const [year, setYear] = useState(thisYear)
  const [minimum, setMinimum] = useState("")
  const [page, setPage] = useState(0)

  const minPence = minimum.trim() ? poundsToPence(minimum) : 0

  const { data, isLoading, isError } = useQuery({
    queryKey: ["customer-spend", "list", year, minPence, page],
    queryFn: () =>
      sdk.client.fetch<{ customers: SpendRow[]; count: number }>("/admin/customer-spend", {
        query: { year, min_pence: minPence, limit: PAGE_SIZE, offset: page * PAGE_SIZE },
      }),
    enabled: minPence !== null,
    placeholderData: keepPreviousData,
  })

  const rows = data?.customers ?? []
  const count = data?.count ?? 0
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE))
  const notice =
    minPence === null
      ? "Enter the amount in pounds, for example 500."
      : isError
        ? "Could not load the totals. Refresh to try again."
        : isLoading
          ? "Loading..."
          : rows.length === 0
            ? "No customers here."
            : null

  return (
    <Container className="divide-y p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div>
          <Heading level="h1">Customer spending</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Paid less refunds, including delivery. Only orders placed with an account count.
          </Text>
        </div>
        <div className="flex items-center gap-x-2">
          <div className="w-40">
            <Input
              size="small"
              inputMode="decimal"
              aria-label="Spent at least, in pounds"
              placeholder="Spent at least (£)"
              value={minimum}
              onChange={(e) => {
                setMinimum(e.target.value)
                setPage(0)
              }}
            />
          </div>
          <div className="w-24">
            <Select
              size="small"
              value={String(year)}
              onValueChange={(value) => {
                setYear(Number(value))
                setPage(0)
              }}
            >
              <Select.Trigger aria-label="Year">
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                {years.map((option) => (
                  <Select.Item key={option} value={String(option)}>
                    {option}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select>
          </div>
        </div>
      </div>
      {notice ? (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          {notice}
        </Text>
      ) : (
        <>
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Customer</Table.HeaderCell>
                <Table.HeaderCell>Email</Table.HeaderCell>
                <Table.HeaderCell>Orders</Table.HeaderCell>
                <Table.HeaderCell>Spent in {year}</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {rows.map((row) => (
                <Table.Row key={row.customer_id}>
                  <Table.Cell>
                    {row.customer ? (
                      <Link
                        to={`/customers/${row.customer_id}`}
                        className="text-ui-fg-interactive"
                      >
                        {nameOf(row)}
                      </Link>
                    ) : (
                      nameOf(row)
                    )}
                  </Table.Cell>
                  <Table.Cell>{row.customer?.email ?? "-"}</Table.Cell>
                  <Table.Cell>{row.order_count}</Table.Cell>
                  <Table.Cell>{formatPence(row.spent_pence)}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
          <Table.Pagination
            count={count}
            pageSize={PAGE_SIZE}
            pageIndex={page}
            pageCount={pageCount}
            canPreviousPage={page > 0}
            canNextPage={page + 1 < pageCount}
            previousPage={() => setPage(page - 1)}
            nextPage={() => setPage(page + 1)}
          />
        </>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Customer spending",
  icon: ChartBar,
})

export default CustomerSpendPage
