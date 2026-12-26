import { useEffect, useState } from 'react';
import './Home.css'

export function Home() {
    const [isOpen, setIsOpen] = useState(false);

    // While the side bar is open, close it on any click outside of it.
    useEffect(() => {
        if (!isOpen) return;

        function closeOnOutsideClick(event) {
            // the menu button is skipped because it already opens/closes the side bar itself
            if (!event.target.closest('.side-bar, .menu-btn')) {
                setIsOpen(false);
            }
        }

        document.addEventListener('click', closeOnOutsideClick);
        return () => document.removeEventListener('click', closeOnOutsideClick);
    }, [isOpen]);

    return <div className="homepage-container">
        <button className="menu-btn" onClick={() => setIsOpen(!isOpen)}>
            <span></span>
            <span></span>
            <span></span>
        </button>

        <div className={isOpen ? "side-bar open" : "side-bar"}>
            <button className='side-bar-btn'>All Products</button>
            <button className="side-bar-btn"> Pajamas</button>
            <button className='side-bar-btn'>Lingerie</button>
            <button className='side-bar-btn'>Essentials</button>
        </div>
    </div>
}
