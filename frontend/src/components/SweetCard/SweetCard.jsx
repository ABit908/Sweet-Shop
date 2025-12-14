import React from 'react';
import { useAuth } from '../../context/AuthContext';
import './SweetCard.css';

const SweetCard = ({ sweet, onPurchase, onDelete, onRestock, onEdit }) => {
  const { isAdmin } = useAuth();
  const isOutOfStock = sweet.quantity === 0;
  const imageDataUrl = sweet.imageBase64 
    ? `data:${sweet.imageContentType};base64,${sweet.imageBase64}` 
    : '/default-sweet.png';


  return (
    <div className="sweet-card">
      
      <img 
        src={imageDataUrl} 
        alt={sweet.name}
        className="sweet-card-image"
      />
      <div className="card-header">
        <h3>{sweet.name}</h3>
        <p>Category: {sweet.category}</p>
      </div>

      <div className="card-details">
        <p>
          <span className="label">Price:</span>
          <span className="value price-tag">₹{sweet.price.toFixed(2)}</span>
        </p>
        
        <p>
          <span className="label">Stock:</span>
          <span className={`value stock-status ${isOutOfStock ? 'out-of-stock' : 'in-stock'}`}>
            {isOutOfStock ? 'OUT OF STOCK' : `${sweet.quantity} units`}
          </span>
        </p>
      </div>

      <div className="card-actions">
        <button 
          className="btn btn-buy" 
          disabled={isOutOfStock}
          onClick={() => onPurchase(sweet._id)}
        >
          {isOutOfStock ? 'Sold Out' : 'Buy (1)'}
        </button>

        {isAdmin && (
          <>
            <button className="btn btn-secondary" onClick={() => onEdit(sweet)}>
              Edit
            </button>
            <button className="btn btn-delete" onClick={() => onDelete(sweet._id)}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default SweetCard;