import React, { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AuthPage from "./components/AuthPage";
import { getAuthToken } from "@/lib/api";

const queryClient = new QueryClient();

const App = () => {
  const [auth, setAuth] = useState<boolean>(!!getAuthToken());

  // Periodically check local storage changes for token validity
  useEffect(() => {
    const checkAuth = () => {
      setAuth(!!getAuthToken());
    };
    
    window.addEventListener("storage", checkAuth);
    // Custom event listener for instant logins/logouts
    window.addEventListener("auth-change", checkAuth);
    
    return () => {
      window.removeEventListener("storage", checkAuth);
      window.removeEventListener("auth-change", checkAuth);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="smart-chat-theme">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <HashRouter>
            <Routes>
              <Route 
                path="/" 
                element={auth ? <Index /> : <AuthPage onAuthSuccess={() => setAuth(true)} />} 
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </HashRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
