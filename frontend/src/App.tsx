import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Catalog from './pages/Catalog';
import TemplateAzure from './pages/TemplateAzure';
import TemplateAWS from './pages/TemplateAWS';
import TemplateOCI from './pages/TemplateOCI';
import Architecture from './pages/Architecture';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="templates/azure" element={<TemplateAzure />} />
          <Route path="templates/aws" element={<TemplateAWS />} />
          <Route path="templates/oci" element={<TemplateOCI />} />
          <Route path="architecture" element={<Architecture />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
