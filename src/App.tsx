import './App.css'
import { Route, Routes } from 'react-router-dom'
import Homepage from './pages/common/Homepage/Homepage'
import SignupPage from './pages/common/Signup/SignupPage'
import LoginPage from './pages/common/Login/LoginPage'
import DashboardLayout from './pages/common/Sidebar/DashboardLayout'
import UnauthorizedPage from './pages/common/Unauthorized'
import RiderDashboard from './pages/Dashboard/Rider/RiderDashboard'
import ShopDashboard from './pages/Dashboard/Shop/ShopDashboard'
import { ProtectedRoute } from './context/ProtectedRoute'
import AdminDashboard from './pages/Dashboard/Admin/AdminDashboard'
import UserDashboard from './pages/Dashboard/User/UserDashboard'
import ProfileDashboard from './pages/Dashboard/Common/Profile'
import ShopOrders from './pages/Dashboard/Shop/ShopOrders'
import LiveOrders from './pages/Dashboard/User/LiveOrders'
import OrdersHistory from './pages/Dashboard/User/OrdersHistory'
import DeliveryHistory from './pages/Dashboard/Rider/DeliveryHistory'
import RiderBadges from './pages/Dashboard/Rider/RiderBadges'

function App() {


  return (
    <>
     <Routes>
 
      <Route path="/" element={<Homepage />} />
      <Route path='/signup' element={<SignupPage />} />
      <Route path='/login' element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      




    {/* --- DASHBOARD --- */}
      {/*  Sidebar comune */}
      <Route element={<DashboardLayout />}>
      <Route path="/profile" element={<ProfileDashboard />} />

        {/* ADMIN */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPER']} />}>
           <Route path="/admin/dashboard" element={<AdminDashboard />} />
           {/* <Route path="/admin/users" element={<AdminUsersPage />} /> */}
        </Route>

        {/*Shopkeeper */}
        <Route element={<ProtectedRoute allowedRoles={['SHOPKEEPER']} />}>
           <Route path="/shopkeeper/dashboard" element={<ShopDashboard />} />
           <Route path="/shopkeeper/orders" element={<ShopOrders/>} />
           {/*<Route path="/shopkeeper/products" element={<div>Pagina Prodotti</div>} />*/}
        </Route>

        {/* RIDER */}
        <Route element={<ProtectedRoute allowedRoles={['RIDER']} />}>
           <Route path="/rider/dashboard" element={<RiderDashboard />} />
           <Route path="/rider/badges" element={<RiderBadges/>} />
           <Route path="/rider/history" element={< DeliveryHistory/>} />
        </Route>

        {/*Area USER */}
        <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
           {/* <Route path="/profile" element={<UserProfile />} /> */}
           <Route path="/user/dashboard" element={<UserDashboard />} />
           <Route path="/orders/live" element={<LiveOrders />}/>
           <Route path="/orders" element={<OrdersHistory/>}/>
          

           
        </Route>

      </Route> {/* Fine DashboardLayout */}

      {/* Fallback: Se nessuna rotta corrisponde, manda al login o 404 */}
      <Route path="*" element={<LoginPage />} />
    

      </Routes>
    </>
  )
}

export default App
