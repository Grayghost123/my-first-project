// CategoryLabels.jsx - Display case category labels for filtering
import React, { useState } from 'react';
import { caseCategories } from '../../api/caseCategories';

const CategoryLabels = ({ onCategorySelect }) => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);

  const handleCategoryClick = (category) => {
    // Toggle dropdown
    if (expandedCategory === category.id) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(category.id);
    }
  };

  const handleSubcategorySelect = (subcategory, parentCategory) => {
    setSelectedCategory({
      parent: parentCategory.id,
      sub: subcategory.id,
      label: `${parentCategory.label} - ${subcategory.label}`
    });
    if (onCategorySelect) onCategorySelect(subcategory.id, parentCategory.id);
  };

  return (
    <div className="category-labels-wrapper">
      <div className="category-labels">
        {caseCategories.map(category => (
          <div key={category.id} className="category-item">
            <button
              className={`category-label ${expandedCategory === category.id ? 'expanded' : ''}`}
              style={{
                borderColor: category.color,
                backgroundColor: expandedCategory === category.id ? category.color : 'transparent',
                color: expandedCategory === category.id ? '#fff' : category.color
              }}
              onClick={() => handleCategoryClick(category)}
            >
              <span className="label">{category.label}</span>
              <span className="dropdown-icon">{expandedCategory === category.id ? '▼' : '▶'}</span>
            </button>

            {expandedCategory === category.id && (
              <div className="subcategory-dropdown" style={{ borderColor: category.color }}>
                <div className="subcategory-title">Sub-categories:</div>
                {category.subcategories.map(sub => (
                  <button
                    key={sub.id}
                    className={`subcategory-item ${
                      selectedCategory?.sub === sub.id && selectedCategory?.parent === category.id
                        ? 'active'
                        : ''
                    }`}
                    onClick={() => handleSubcategorySelect(sub, category)}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedCategory && (
        <div className="selected-category">
          <span>Selected: <strong>{selectedCategory.label}</strong></span>
          <button onClick={() => setSelectedCategory(null)} className="clear-btn">✕</button>
        </div>
      )}
    </div>
  );
};

export default CategoryLabels;
