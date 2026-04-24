// SchemaSidebar.jsx - Display schemas on the right side
import React, { useState } from 'react';
import { advocateSchema, caseSchema, billingSchema, taskSchema } from '../../appSchemas';

const SchemaSidebar = () => {
  const [expandedSchema, setExpandedSchema] = useState(null);

  const schemas = [
    { id: 'advocate', name: 'Advocate Schema', schema: advocateSchema },
    { id: 'case', name: 'Case Schema', schema: caseSchema },
    { id: 'billing', name: 'Billing Schema', schema: billingSchema },
    { id: 'task', name: 'Task Schema', schema: taskSchema }
  ];

  const toggleSchema = (id) => {
    setExpandedSchema(expandedSchema === id ? null : id);
  };

  return (
    <aside className="schema-sidebar">
      <div className="schema-header">
        <h3>📋 Schemas</h3>
      </div>

      <div className="schemas-list">
        {schemas.map(item => (
          <div key={item.id} className="schema-item">
            <button
              className={`schema-toggle ${expandedSchema === item.id ? 'active' : ''}`}
              onClick={() => toggleSchema(item.id)}
            >
              {item.name}
              <span className="toggle-icon">{expandedSchema === item.id ? '▼' : '▶'}</span>
            </button>

            {expandedSchema === item.id && (
              <div className="schema-content">
                <pre>{JSON.stringify(item.schema, null, 2)}</pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
};

export default SchemaSidebar;
