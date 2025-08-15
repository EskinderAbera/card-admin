import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserTable } from "@/components/user-table"
import { CardTable } from "@/components/card-table"

export default function Dashboard() {
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="cards">Cards</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <UserTable />
        </TabsContent>

        <TabsContent value="cards" className="space-y-4">
          <CardTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}
