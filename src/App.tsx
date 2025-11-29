import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Timeline from "./pages/Timeline";
import CreateEntry from "./pages/CreateEntry";
import MyEntries from "./pages/MyEntries";
import EntryDetail from "./pages/EntryDetail";
import MoodStats from "./pages/MoodStats";
import MoodCompare from "./pages/MoodCompare";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Timeline />} />
          <Route path="/create" element={<CreateEntry />} />
          <Route path="/my-entries" element={<MyEntries />} />
          <Route path="/entry/:entryId" element={<EntryDetail />} />
          <Route path="/mood-stats" element={<MoodStats />} />
          <Route path="/mood-compare" element={<MoodCompare />} />
          <Route path="/privacy" element={<Privacy />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
