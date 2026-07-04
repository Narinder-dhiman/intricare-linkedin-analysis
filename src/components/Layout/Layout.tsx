import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import Header from '../Header/Header';
import './Layout.css';

function Layout() {
  const [sidebarVisible, setSidebarVisible] = useState(window.innerWidth >= 992);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 992) {
        setSidebarVisible(false);
      } else {
        setSidebarVisible(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="app-layout">
      <Sidebar visible={sidebarVisible} onToggle={() => setSidebarVisible(!sidebarVisible)} />
      {sidebarVisible && (
        <div className="sidebar-mobile-overlay" onClick={() => setSidebarVisible(false)}></div>
      )}
      <div className={`main-wrapper ${sidebarVisible ? 'sidebar-open' : 'sidebar-closed'}`}>
        <Header onToggleSidebar={() => setSidebarVisible(!sidebarVisible)} />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
