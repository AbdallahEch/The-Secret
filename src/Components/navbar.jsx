import { useNavigate } from 'react-router-dom';
import './navbar.css';
import { useAuth } from './authcontext';


function Navbar() {

    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    return (
        <nav className="navbar">
            <div className='bar'>
                <div className='logo-box'>
                    <label className='logo' onClick={() => navigate('/')}>The Secret</label>
                </div>
                <div className='login-box'>
                    {user ? (
                        <button className='login-butt' onClick={() => setUser(null)}>
                            Log out
                        </button>
                    ) : (
                        <button className='login-butt' onClick={() => navigate('/login')}>
                            Login/signUp
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
