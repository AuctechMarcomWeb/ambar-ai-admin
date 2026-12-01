import React, { useState, useEffect } from 'react';

const Header = ({ sidebarOpen, toggleSidebar, currentPage }) => {
  const [currentTime, setCurrentTime] = useState('');
  
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      setCurrentTime(timeString);
    };
    
    updateClock();
    const interval = setInterval(updateClock, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  const pageTitles = {
    'dashboard': 'Dashboard',
    'partners': 'Partner Master',
    'owners': 'Owner Master',
    'camp-bosses': 'Camp Boss Master',
    'floors': 'Floor Master',
    'roomstatus': 'Room Status Master',
    'paymentmode': 'Payment Mode Master',
    'fundpool': 'Fund Pool Master',
    'camps': 'Camp Master',
    'rooms': 'Rooms',
    'tenants': 'Tenant Master',
    'newcontract': 'New Contract',
    'updatecontract': 'Update Contract',
    'viewcontract': 'View Contract',
    'contractlist': 'Contract List',
    'recordpayment': 'Record Payment',
    'makepayment': 'Make Payment',
    'waiver': 'Waiver Management',
    'accounts-head': 'Accounts Head Master',
    'designation': 'Designation Master',
    'other-person': 'Other Person Master',
    'role-master': 'Role Master',
    'report-inventory': 'Inventory Report',
    'report-tenant': 'Tenant Report',
    'report-partner': 'Partner Report',
    'report-camp': 'Camp Report',
    'report-transaction': 'Transaction Statement',
    'report-ledger': 'Tenant Ledger',
    'report-due': 'Monthly Due',
    'report-waiver': 'Waiver Report'
  };
  
  const pageIcons = {
    'dashboard': 'fa-th-large',
    'partners': 'fa-handshake',
    'owners': 'fa-user-tie',
    'camp-bosses': 'fa-user-shield',
    'floors': 'fa-layer-group',
    'roomstatus': 'fa-tag',
    'paymentmode': 'fa-credit-card',
    'fundpool': 'fa-piggy-bank',
    'camps': 'fa-campground',
    'rooms': 'fa-door-open',
    'tenants': 'fa-users',
    'newcontract': 'fa-file-signature',
    'updatecontract': 'fa-edit',
    'viewcontract': 'fa-list',
    'contractlist': 'fa-list',
    'recordpayment': 'fa-hand-holding-usd',
    'makepayment': 'fa-money-bill-wave',
    'waiver': 'fa-percent',
    'accounts-head': 'fa-calculator',
    'designation': 'fa-id-badge',
    'other-person': 'fa-user-friends',
    'role-master': 'fa-shield-alt',
    'report-inventory': 'fa-warehouse',
    'report-tenant': 'fa-users',
    'report-partner': 'fa-handshake',
    'report-camp': 'fa-campground',
    'report-transaction': 'fa-exchange-alt',
    'report-ledger': 'fa-book',
    'report-due': 'fa-calendar-exclamation',
    'report-waiver': 'fa-percent'
  };

  const openThemeModal = () => {
    // Theme modal functionality
    alert('Theme customization modal would open here');
  };

  return (
    <header className="top-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <button className="sidebar-toggle" id="sidebarToggle" onClick={toggleSidebar}>
          <i className="fas fa-bars"></i>
        </button>
        <span className="page-title" id="pageTitle">
          <i className={`fas ${pageIcons[currentPage] || 'fa-th-large'}`}></i>
          {pageTitles[currentPage] || 'Dashboard'}
        </span>
      </div>
      <div className="header-actions">
        <span className="clock">
          <i className="far fa-clock me-1"></i>
          <span id="clockDisplay">{currentTime}</span>
        </span>
        <button className="theme-toggle" onClick={openThemeModal} title="Customize Colors">
          <i className="fas fa-palette"></i>
        </button>
        <i className="fas fa-bell text-muted" style={{ fontSize: '17px', cursor: 'pointer' }}></i>
        <div className="avatar">A</div>
      </div>
    </header>
  );
};

export default Header;
