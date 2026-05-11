import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppLayout from "@/components/AppLayout";
import Home from "./pages/Home";
import Playbooks from "./pages/Playbooks";
import PlaybookDetail from "./pages/PlaybookDetail";
import NewPlaybook from "./pages/NewPlaybook";
import Sources from "./pages/Sources";
import SkillsFile from "./pages/SkillsFile";
import AgentChat from "./pages/AgentChat";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/playbooks" element={<Playbooks />} />
            <Route path="/playbooks/new" element={<NewPlaybook />} />
            <Route path="/playbooks/:id" element={<PlaybookDetail />} />
            <Route path="/sources" element={<Sources />} />
            <Route path="/skills" element={<SkillsFile />} />
            <Route path="/chat" element={<AgentChat />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
