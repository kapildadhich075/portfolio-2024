import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Story from "./pages/Story/Story";

const SetMyFielding = lazy(() => import("./pages/Fielding/SetMyFielding"));

export default function App() {
  return <HelmetProvider><BrowserRouter><Routes>
    <Route path="/" element={<Story />} />
    <Route path="/dev" element={<Navigate replace to="/#work" />} />
    <Route path="/creator" element={<Navigate replace to="/#films" />} />
    <Route path="/fielding" element={<Suspense fallback={null}><SetMyFielding /></Suspense>} />
    <Route path="*" element={<Navigate replace to="/" />} />
  </Routes></BrowserRouter></HelmetProvider>;
}
