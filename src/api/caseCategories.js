// Case category labels and types with subcategories
export const caseCategories = [
  {
    id: 'criminal',
    label: 'Criminal',
    color: '#EF4444',
    subcategories: [
      { id: 'felony', label: 'Felony' },
      { id: 'misdemeanor', label: 'Misdemeanor' },
      { id: 'white-collar', label: 'White Collar' },
      { id: 'DUI', label: 'DUI/DWI' }
    ]
  },
  {
    id: 'civil',
    label: 'Civil',
    color: '#3B82F6',
    subcategories: [
      { id: 'contract-dispute', label: 'Contract Disputes' },
      { id: 'personal-injury', label: 'Personal Injury' },
      { id: 'negligence', label: 'Negligence' },
      { id: 'defamation', label: 'Defamation' },
      { id: 'accidents', label: 'Accidents' }
    ]
  },
  {
    id: 'corporate',
    label: 'Corporate',
    color: '#8B5CF6',
    subcategories: [
      { id: 'mergers-acquisitions', label: 'Mergers & Acquisitions' },
      { id: 'compliance', label: 'Compliance' },
      { id: 'securities', label: 'Securities' },
      { id: 'contracts', label: 'Contracts' }
    ]
  },
  {
    id: 'family',
    label: 'Family',
    color: '#EC4899',
    subcategories: [
      { id: 'divorce', label: 'Divorce' },
      { id: 'custody', label: 'Custody' },
      { id: 'adoption', label: 'Adoption' },
      { id: 'guardianship', label: 'Guardianship' }
    ]
  },
  {
    id: 'property',
    label: 'Property',
    color: '#F59E0B',
    subcategories: [
      { id: 'real-estate', label: 'Real Estate' },
      { id: 'landlord-tenant', label: 'Landlord-Tenant' },
      { id: 'boundary-disputes', label: 'Boundary Disputes' },
      { id: 'foreclosure', label: 'Foreclosure' }
    ]
  },
  {
    id: 'labor',
    label: 'Labor',
    color: '#10B981',
    subcategories: [
      { id: 'employment-dispute', label: 'Employment Disputes' },
      { id: 'discrimination', label: 'Discrimination' },
      { id: 'wage-hour', label: 'Wage & Hour' },
      { id: 'workers-comp', label: "Workers' Compensation" }
    ]
  },
  {
    id: 'tax',
    label: 'Tax',
    color: '#06B6D4',
    subcategories: [
      { id: 'income-tax', label: 'Income Tax' },
      { id: 'corporate-tax', label: 'Corporate Tax' },
      { id: 'tax-appeals', label: 'Tax Appeals' },
      { id: 'tax-planning', label: 'Tax Planning' }
    ]
  },
  {
    id: 'intellectual_property',
    label: 'Intellectual Property',
    color: '#F97316',
    subcategories: [
      { id: 'patents', label: 'Patents' },
      { id: 'trademarks', label: 'Trademarks' },
      { id: 'copyrights', label: 'Copyrights' },
      { id: 'trade-secrets', label: 'Trade Secrets' }
    ]
  },
  {
    id: 'immigration',
    label: 'Immigration',
    color: '#6366F1',
    subcategories: [
      { id: 'visa-applications', label: 'Visa Applications' },
      { id: 'deportation', label: 'Deportation Defense' },
      { id: 'citizenship', label: 'Citizenship' },
      { id: 'asylum', label: 'Asylum' }
    ]
  },
  {
    id: 'environmental',
    label: 'Environmental',
    color: '#14B8A6',
    subcategories: [
      { id: 'pollution', label: 'Pollution' },
      { id: 'compliance', label: 'Compliance' },
      { id: 'remediation', label: 'Remediation' },
      { id: 'endangered-species', label: 'Endangered Species' }
    ]
  }
];

export const getCategoryLabel = (categoryId) => {
  const category = caseCategories.find(cat => cat.id === categoryId);
  return category ? category.label : 'Unknown';
};

export const getCategoryColor = (categoryId) => {
  const category = caseCategories.find(cat => cat.id === categoryId);
  return category ? category.color : '#6B7280';
};
