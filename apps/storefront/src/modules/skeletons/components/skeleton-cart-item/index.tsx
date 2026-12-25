import { Table } from "@modules/common/components/ui"

const SkeletonCartItem = () => {
  return (
    <Table.Row className="w-full m-4">
      <Table.Cell className="!pl-0 p-4 w-24 max-xsmall:w-12 max-xsmall:!pr-2">
        <div className="flex w-12 h-12 small:w-24 small:h-24 p-4 bg-ui-bg-component rounded-large animate-pulse" />
      </Table.Cell>
      <Table.Cell className="text-left max-xsmall:!px-2">
        <div className="flex flex-col gap-y-2">
          <div className="w-16 xsmall:w-32 h-4 bg-ui-bg-component animate-pulse" />
          <div className="w-12 xsmall:w-24 h-4 bg-ui-bg-component animate-pulse" />
        </div>
      </Table.Cell>
      <Table.Cell className="max-xsmall:!px-2">
        <div className="flex gap-2 items-center">
          <div className="w-6 h-8 bg-ui-bg-component animate-pulse" />
          <div className="w-14 h-10 bg-ui-bg-component animate-pulse" />
        </div>
      </Table.Cell>
      <Table.Cell className="hidden small:table-cell">
        <div className="flex gap-2">
          <div className="w-12 h-6 bg-ui-bg-component animate-pulse" />
        </div>
      </Table.Cell>
      <Table.Cell className="!pr-0 text-right max-xsmall:!pl-2">
        <div className="flex gap-2 justify-end">
          <div className="w-12 h-6 bg-ui-bg-component animate-pulse" />
        </div>
      </Table.Cell>
    </Table.Row>
  )
}

export default SkeletonCartItem
