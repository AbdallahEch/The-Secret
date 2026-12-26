import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css'

export function Home() {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    function goHome() {
        navigate('/');
        setIsOpen(false);
    }

    return <div className="homepage-container">
        <button className="menu-btn" onClick={() => setIsOpen(!isOpen)}>
            <span></span>
            <span></span>
            <span></span>
        </button>

        <div className={isOpen ? "side-bar open" : "side-bar"}>
            <button className="side-bar-btn" onClick={goHome}>Home</button>
        </div>
    </div>
}
