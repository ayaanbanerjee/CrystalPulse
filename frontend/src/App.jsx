import { useState } from 'react'
import Login from './pages/auth/Login'
import ManagerDashboard from './pages/manager/ManagerDashboard'
import EmployeeDashboard from './pages/employee/EmployeeDashboard'

export default function App() {
  const [currentUser, setCurrentUser] = useState(null)

  const handleSignOut = () => setCurrentUser(null)

  if (currentUser?.role === 'manager') {
    return <ManagerDashboard currentUser={currentUser} onSignOut={handleSignOut} />
  }

  if (currentUser?.role === 'employee') {
    return <EmployeeDashboard currentUser={currentUser} onSignOut={handleSignOut} />
  }

  return <Login onSignIn={setCurrentUser} />
}
