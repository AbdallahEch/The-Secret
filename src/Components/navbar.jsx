import { Link } from 'react-router-dom';
import './navbar.css';


function Navbar() {
    return (
        <nav className="navbar">
            <div className='bar'>
                <div className='logo-box'>
                    <label className='logo'>The Secret</label>
                </div>
                <div className='login-box'>
                    <button className='login-butt'>LogIn/SignUp</button>
                </div>
            </div>




        </nav>

    );
}

export default Navbar;