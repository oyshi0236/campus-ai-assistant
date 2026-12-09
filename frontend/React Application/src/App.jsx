
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import AskAI from "./pages/AskAI";
import Summarize from "./pages/Summarize";
import Quiz from "./pages/Quiz";
import History from "./pages/History";

function App() {
  return (
    <>
      <Navbar />

      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ask" element={<AskAI />} />
          <Route path="/summarize" element={<Summarize />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}

export default App;
