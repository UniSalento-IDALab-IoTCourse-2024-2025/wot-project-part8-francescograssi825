import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'

import Homepage from './Pages/Homepage'
import LoginPage from './Pages/LoginPage'
import SignupPage from './Pages/SignupPage'


import AdminDash from './Pages/Dashboard/AdminDashboard'
import ShopkeeperDash from './Pages/Dashboard/ShopkeeperDashboard' 
import RiderDash from './Pages/Dashboard/RIderDashboard'

import { ProtectedRoute } from './components/ProtectedRoute'
import DashboardLayout from '@/layout/DashboardLayout' 

function App() {
  return (
    <Routes>
 
      <Route path="/" element={<Homepage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/unauthorized" element={
  <div className="flex h-screen items-center justify-center">
    <h1 className="text-2xl font-bold text-destructive">Accesso Negato: Non hai i permessi.</h1>
  </div>} />


  
      <Route element={<DashboardLayout />}>

        
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
           <Route path="/admin/dashboard" element={<AdminDash />} />
           {/* Puoi aggiungere altre pagine admin qui sotto */}
        </Route>


        
        <Route element={<ProtectedRoute allowedRoles={['SHOPKEEPER']} />}>
           <Route path="/shopkeeper/dashboard" element={<ShopkeeperDash />} />
           {/* Es: <Route path="/shopkeeper/menu" element={<MenuPage />} /> */}
        </Route>


       
        <Route element={<ProtectedRoute allowedRoles={['RIDER']} />}>
           <Route path="/rider/dashboard" element={<RiderDash />} />
        </Route>

      </Route>
      
      {/* Fallback 404 */}
      <Route path="*" element={<LoginPage />} />

    </Routes>
  );
}

export default App