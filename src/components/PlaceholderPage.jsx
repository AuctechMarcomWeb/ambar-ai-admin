import React from 'react';

const PlaceholderPage = ({ title, icon }) => {
  return (
    <div className="page-content active">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4><i className={`fas ${icon} me-2`}></i>{title}</h4>
      </div>
      <div className="table-wrap">
        <div className="no-data">
          <i className={`fas ${icon}`}></i>
          <p className="mt-2">{title} page is under construction.</p>
          <p className="text-muted-small">This module is being converted from the original HTML file.</p>
        </div>
      </div>
    </div>
  );
};

export default PlaceholderPage;