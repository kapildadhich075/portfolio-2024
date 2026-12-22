import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Story from "./pages/Story/Story";
import SetMyFielding from "./pages/Fielding/SetMyFielding";
import "remixicon/fonts/remixicon.css";

export default function App() {
  return <HelmetProvider><BrowserRouter><Routes>
    <Route path="/" element={<Story />} />
    <Route path="/dev" element={<Navigate replace to="/#work" />} />
    <Route path="/creator" element={<Navigate replace to="/#films" />} />
    <Route path="/fielding" element={<SetMyFielding />} />
    <Route path="*" element={<Navigate replace to="/" />} />
  </Routes></BrowserRouter></HelmetProvider>;
}
