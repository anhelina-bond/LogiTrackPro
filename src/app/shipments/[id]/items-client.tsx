"use client"
import { AppTable, Column } from "@/components/app-table"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { deleteShipmentItem } from "@/lib/actions"

export function ItemsClient({ items, shipmentId }: { items: any[], shipmentId: number }) {
  const columns: Column<any>[] = [
    { header: "Description", accessor: "description" },
    { header: "Weight", accessor: (item) => `${item.weight.toLocaleString()} kg` },
    { 
      header: "Action", 
      accessor: (item) => (
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-red-500 hover:text-red-700"
          onClick={async () => {
            if(confirm("Remove this item from manifest?")) {
                await deleteShipmentItem(item.id, shipmentId)
            }
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      ) 
    }
  ]

  return <AppTable data={items} columns={columns} />
}