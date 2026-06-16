import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Home from "./pages/Home";
import Imoveis from "./pages/Imoveis";
import ImovelDetalhe from "./pages/ImovelDetalhe";
import Sobre from "./pages/Sobre";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminImoveis from "./pages/admin/AdminImoveis";
import AdminCadastrarImovel from "./pages/admin/AdminCadastrarImovel";
import AdminFavoritos from "./pages/admin/AdminFavoritos";
import AdminRelatorios from "./pages/admin/AdminRelatorios";
import AdminAPI from "./pages/admin/AdminAPI";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/imoveis" element={<Imoveis />} />
        <Route path="/imovel/:id" element={<ImovelDetalhe />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/login" element={<Login />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/imoveis" element={<AdminImoveis />} />
        <Route path="/admin/cadastrar" element={<AdminCadastrarImovel />} />
        <Route path="/admin/favoritos" element={<AdminFavoritos />} />
        <Route path="/admin/relatorios" element={<AdminRelatorios />} />
        <Route path="/admin/api" element={<AdminAPI />} />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
