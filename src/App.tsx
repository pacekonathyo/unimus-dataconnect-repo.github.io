/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DatasetList } from './components/DatasetList';
import { DatasetDetail } from './components/DatasetDetail';
import { ContributePage } from './components/ContributePage';
import { AboutPage } from './components/AboutPage';
import { AdminDashboard } from './components/AdminDashboard';
import { ContributorDashboard } from './components/ContributorDashboard';
import { ProfileSettings } from './components/ProfileSettings';
import { PublicProfile } from './components/PublicProfile';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<DatasetList />} />
            <Route path="/dataset/:id" element={<DatasetDetail />} />
            <Route path="/contribute" element={<ContributePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/dashboard" element={<ContributorDashboard />} />
            <Route path="/settings" element={<ProfileSettings />} />
            <Route path="/contributor/:id" element={<PublicProfile />} />
          </Routes>
        </div>
        
        <footer className="bg-white border-t border-slate-200 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
            <p className="mb-2">© 2026 UNIMUS DataConnect DML Hub Repository Archive Project. All datasets are provided for research and educational purposes.</p>
            <p>Maintained by Magister of Informatics, Universitas Muhammadiyah Semarang.</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
