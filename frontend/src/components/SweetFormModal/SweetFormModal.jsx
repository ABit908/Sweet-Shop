import React, { useState, useEffect } from 'react';
import sweetshopAPI from '../../api/sweetshopAPI';
import { useAuth } from '../../context/AuthContext';
import './SweetFormModal.css';
import '../SweetCard/SweetCard.css'; 
import '../../pages/Auth/Login.css'; 

const SweetFormModal = ({ isOpen, onClose, mode, sweetData }) => {
  const { isAdmin } = useAuth();
  const isEditMode = mode === 'edit';

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
  });
  const [restockAmount, setRestockAmount] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState(null); 
  const [base64Data, setBase64Data] = useState(sweetData?.imageBase64 || ''); 
  const [contentType, setContentType] = useState(sweetData?.imageContentType || '');

  useEffect(() => {
    if (isEditMode && sweetData) {
      setFormData({
        name: sweetData.name || '',
        category: sweetData.category || '',
        price: sweetData.price || '',
        quantity: sweetData.quantity || '',
      });
    } else {
        setFormData({ name: '', category: '', price: '', quantity: '' });
    }
  }, [isEditMode, sweetData]);

  if (!isOpen || !isAdmin) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleRestockChange = (e) => {
      setRestockAmount(e.target.value);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    const dataToSend = {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity, 10),
        imageBase64: base64Data,        
        imageContentType: contentType,
    };

    try {
      if (isEditMode) {
        await sweetshopAPI.put(`/sweets/${sweetData._id}`, dataToSend);
        alert('Sweet updated successfully!');
      } else {
        await sweetshopAPI.post('/sweets', dataToSend);
        alert('Sweet added successfully!');
      }
      onClose(); 
    } catch (err) {
      const message = err.response?.data?.message || 'Action failed due to server error.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        
        const [meta, data] = reader.result.split(',');
        const type = meta.split(':')[1].split(';')[0]; 

        setBase64Data(data);
        setContentType(type);
      };
      reader.readAsDataURL(file); 
    } else {
        setBase64Data('');
        setContentType('');
        setImageFile(null);
    }
    setError(null);
  };
  
  const handleRestockSubmit = async () => {
      setError(null);
      setIsSubmitting(true);
      const amount = parseInt(restockAmount, 10);
      
      if (isNaN(amount) || amount <= 0) {
          setError('Restock amount must be a positive number.');
          setIsSubmitting(false);
          return;
      }
      
      try {
          await sweetshopAPI.post(`/sweets/${sweetData._id}/restock`, { restockAmount: amount });
          alert(`Successfully restocked ${sweetData.name} by ${amount} units!`);
          onClose();
      } catch (err) {
          const message = err.response?.data?.message || 'Restock failed.';
          setError(message);
      } finally {
          setIsSubmitting(false);
      }
  };

  const title = isEditMode ? `Edit Sweet: ${sweetData?.name}` : 'Add New Sweet';
  const submitButtonText = isEditMode ? 'Save Changes' : 'Create Sweet';
  const currentStock = sweetData?.quantity ?? 0;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <h3>{title}</h3>

        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input type="text" name="category" id="category" value={formData.category} onChange={handleChange} required />
          </div>
          <div className="form-group">
                    <label htmlFor="imageFile">Sweet Image</label>
                    <input 
                        type="file" 
                        id="imageFile" 
                        name="imageFile" 
                        accept="image/jpeg,image/png,image/webp" 
                        onChange={handleFileChange} 
                    />
                    
                    {(imageFile || sweetData?.imageBase64) && (
                        <p style={{ marginTop: '5px', fontSize: '0.9em', color: 'green' }}>
                            {imageFile ? `Selected: ${imageFile.name}` : 'Image currently stored.'}
                        </p>
                    )}
                </div>



          <div style={{ display: 'flex', gap: '20px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="price">Price ($)</label>
                <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} step="0.01" required />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="quantity">Quantity (Current: {currentStock})</label>
                <input type="number" name="quantity" id="quantity" value={formData.quantity} onChange={handleChange} required={!isEditMode} disabled={isEditMode} /> 
              </div>
          </div>
          
          {error && <p className="error-message">{error}</p>}
          
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn btn-cancel">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : submitButtonText}
            </button>
          </div>
        </form>
        
        {isEditMode && (
            <div className="restock-container">
                <label style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>Restock:</label>
                <input 
                    type="number" 
                    placeholder="Enter amount to add" 
                    value={restockAmount}
                    onChange={handleRestockChange}
                />
                <button 
                    className="btn btn-success" 
                    onClick={handleRestockSubmit}
                    disabled={isSubmitting || !restockAmount || restockAmount <= 0}
                >
                    Restock
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default SweetFormModal;