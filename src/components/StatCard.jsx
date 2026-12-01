import React from 'react';

const StatCard = ({ number, label, icon, accentClass, change, changeText }) => {
  return (
    <div className={`dash-stat-card ${accentClass}`}>
      <i className={`fas ${icon} dash-stat-icon`}></i>
      <div className="dash-stat-number">{number}</div>
      <div className="dash-stat-label">{label}</div>
      {change && (
        <div className={`dash-stat-change ${change}`}>
          <i className={`fas fa-arrow-${change} me-1`}></i>
          {changeText}
        </div>
      )}
    </div>
  );
};

export default StatCard;