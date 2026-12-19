import './App.css'
import Navbar from './Components/navbar.jsx'
import { Routes, Route, useLocation } from 'react-router-dom';
import AuthPage from './Components/Authpage.jsx';
import { AuthProvider } from './Components/authcontext.jsx';
import {Home} from './Components/Home.jsx';

function App() {
    const location = useLocation();
    return (
        <AuthProvider>

            {location.pathname !== "/login" && <Navbar />}

            <Routes>
                <Route path= "/" element={<Home />} />
                <Route path= "/login" element={<AuthPage/>} />
            </Routes>



        </AuthProvider>
    );
}

export default App
