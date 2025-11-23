import './App.css'
import Register from './pages/User_login/Register'
import { createBrowserRouter, RouterProvider} from 'react-router-dom'
import Login from './pages/User_login/login'
import Dashboard from './pages/Home_Page/Dashboard'

function App() {
  const router = createBrowserRouter([
    {
      path:"/register",
      element:<Register/>
    },
    {
      path:"/login",
      element:<Login/>
    },
    {
      path:"/dashboard",
      element:<Dashboard/>
    }
])
  return(
    <>
    <RouterProvider router={router}/>
    </>
  )
}

export default App
