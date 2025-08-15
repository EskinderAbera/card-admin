import { useState, useEffect } from "react";
import { LogOut } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserTable } from "@/components/user-table";
import { CardTable } from "@/components/card-table";
import { LoginModal } from "@/components/login-modal";
import { Button } from "@/components/ui/button";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if default credentials exist, if not create them
    if (!localStorage.getItem("credentials")) {
      const defaultCredentials = {
        username: "cardadmin",
        password: "gRQUevvdJeMJ5Np",
      };
      localStorage.setItem("credentials", JSON.stringify(defaultCredentials));
    }

    // Check if user is logged in
    const loginStatus = localStorage.getItem("isLoggedIn");
    setIsLoggedIn(loginStatus === "true");
    setIsLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.setItem("isLoggedIn", "false");
    setIsLoggedIn(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginModal onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>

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
  );
}
