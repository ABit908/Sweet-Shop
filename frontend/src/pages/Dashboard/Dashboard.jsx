import React, { useState, useCallback } from 'react'; // Added useCallback
import { useAuth } from '../../context/AuthContext';
import useSweets from '../../hooks/useSweets'; 
import SweetCard from '../../components/SweetCard/SweetCard'; 
import SweetFormModal from '../../components/SweetFormModal/SweetFormModal'; // NEW MODAL
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  
  const [filters, setFilters] = useState({
      category: '',
      minPrice: '',
      maxPrice: '',
      name: '', 
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); 
  const [currentSweet, setCurrentSweet] = useState(null); 

  const { 
    sweets, 
    loading, 
    error, 
    refetch,
    handlePurchase,
    handleDelete,
  } = useSweets(filters); 


  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
        ...prev,
        [name]: value,
    }));
  };
  
  const applyFilters = () => {
      refetch(); 
  };



  const purchaseSweet = async (id) => {
    const result = await handlePurchase(id);
    if (result.success) {
      alert(result.message);
    } else {
      alert(`Error: ${result.message}`);
    }
  };
  
  const deleteSweet = async (id) => {
      if (!isAdmin) return;
      if (window.confirm("Are you sure you want to delete this sweet?")) {
          const result = await handleDelete(id);
          if (result.success) {
              alert("Sweet deleted successfully!");
          } else {
              alert(`Error: ${result.message}`);
          }
      }
  };

  const openAddModal = () => {
      setModalMode('add');
      setCurrentSweet(null);
      setIsModalOpen(true);
  };
  
  const openEditModal = (sweet) => {
      setModalMode('edit');
      setCurrentSweet(sweet);
      setIsModalOpen(true);
  };
  
  const closeModal = () => {
      setIsModalOpen(false);
      setCurrentSweet(null);
      refetch(); 
  };

  if (!user) return null;

  return (
    <div className="dashboard-page">
      <div className="container">
        
        <h1 style={{ textAlign: 'center' }}>Sweet Shop Inventory</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-light-text)', marginBottom: '30px' }}>
            Current Stock of {sweets.length} Items. Role: {isAdmin ? 'Administrator' : 'Standard User'}
        </p>
        
        <div className="dashboard-content">
          
          <div className="sidebar">
            <h3>🔍 Filter & Search</h3>
            
            <div className="filter-group">
                <label htmlFor="category">Category</label>
                <select 
                    id="category"
                    name="category"
                    value={filters.category}
                    onChange={handleFilterChange}
                >
                    <option value="">All Categories</option>
                    <option value="milk">Milk</option>
                    <option value="Chocolate">Chocolate</option>
                    <option value="candy">Candy</option>
                    
                </select>
            </div>
            
            <div className="filter-group">
                <label>Price Range</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <input 
                        type="number" 
                        name="minPrice"
                        placeholder="Min Price" 
                        value={filters.minPrice}
                        onChange={handleFilterChange}
                    />
                    <input 
                        type="number" 
                        name="maxPrice"
                        placeholder="Max Price" 
                        value={filters.maxPrice}
                        onChange={handleFilterChange}
                    />
                </div>
            </div>
            
            <button className="btn btn-secondary" onClick={applyFilters}>Apply Filters</button>
            <button className="btn" style={{ background: '#ccc', color: '#333', marginTop: '10px'}} onClick={() => setFilters({ category: '', minPrice: '', maxPrice: '', name: '' })}>
                Clear Filters
            </button>

            
            {isAdmin && (
                <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px dashed #eee' }}>
                    <h3>🔧 Admin Tools</h3>
                    <button className="btn btn-primary" onClick={openAddModal}>
                        + Add New Sweet
                    </button>
                </div>
            )}
          </div>

          
          <div className="main-content">
            
            {loading && <div style={{ textAlign: 'center' }}>Loading delicious inventory...</div>}
            {error && <div className="error-message" style={{ textAlign: 'center' }}>{error}</div>}
            
            <div className="sweet-grid">
              {!loading && sweets.length > 0 ? (
                sweets.map(sweet => (
                  <SweetCard 
                    key={sweet._id}
                    sweet={sweet}
                    onPurchase={purchaseSweet}
                    onDelete={deleteSweet}
                    onEdit={openEditModal} 
                  />
                ))
              ) : !loading && (
                <p style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '50px', color: 'var(--color-light-text)' }}>
                    No sweets found in the inventory matching your criteria.
                </p>
              )}
            </div>
          </div>
          
        </div>
      </div>
      
     
      {isAdmin && isModalOpen && (
        <SweetFormModal
          isOpen={isModalOpen}
          onClose={closeModal}
          mode={modalMode}
          sweetData={currentSweet}
        />
      )}
    </div>
  );
};

export default Dashboard;