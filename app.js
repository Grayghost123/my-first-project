// ============================================================================
// MAUREEN AND CO-ADVOCATES COMPANY LTD - MAIN APPLICATION FILE
// ============================================================================

// ============================================================================
// SCHEMAS
// ============================================================================

const advocateSchema = {
  "name": "Advocate",
  "type": "object",
  "properties": {
    "full_name": {
      "type": "string",
      "description": "Full name of the advocate"
    },
    "email": {
      "type": "string",
      "description": "Email address"
    },
    "phone": {
      "type": "string",
      "description": "Phone number"
    },
    "specialization": {
      "type": "string",
      "enum": [
        "criminal",
        "civil",
        "corporate",
        "family",
        "property",
        "labor",
        "tax",
        "intellectual_property",
        "immigration",
        "environmental"
      ],
      "description": "Area of specialization"
    },
    "bar_number": {
      "type": "string",
      "description": "Bar registration number"
    },
    "status": {
      "type": "string",
      "enum": [
        "active",
        "inactive",
        "on_leave"
      ],
      "default": "active",
      "description": "Current status"
    },
    "avatar_url": {
      "type": "string",
      "description": "Profile photo URL"
    }
  },
  "required": ["full_name", "specialization"]
};

const billingSchema = {
  "name": "Billing",
  "type": "object",
  "properties": {
    "amount": {
      "type": "number",
      "description": "Billing amount"
    },
    "date": {
      "type": "string",
      "format": "date",
      "description": "Billing date"
    },
    "description": {
      "type": "string",
      "description": "Description of the billing"
    },
    "status": {
      "type": "string",
      "enum": ["pending", "paid", "overdue"],
      "default": "pending",
      "description": "Payment status"
    }
  },
  "required": ["amount", "date"]
};

const caseSchema = {
  "name": "Case",
  "type": "object",
  "properties": {
    "case_number": {
      "type": "string",
      "description": "Unique case number"
    },
    "title": {
      "type": "string",
      "description": "Case title"
    },
    "description": {
      "type": "string",
      "description": "Detailed case description (e.g., for accidents: specify if fatal, injuries sustained, location, etc.)"
    },
    "hearing_date": {
      "type": "string",
      "format": "date",
      "description": "Next hearing date for the case"
    },
    "status": {
      "type": "string",
      "enum": ["open", "closed", "pending"],
      "default": "open",
      "description": "Case status"
    },
    "client_id": {
      "type": "string",
      "description": "Client identifier"
    },
    "advocate_id": {
      "type": "string",
      "description": "Assigned advocate identifier"
    }
  },
  "required": ["case_number", "title"]
};

const taskSchema = {
  "name": "Task",
  "type": "object",
  "properties": {
    "task_name": {
      "type": "string",
      "description": "Name of the task"
    },
    "due_date": {
      "type": "string",
      "format": "date",
      "description": "Due date"
    },
    "assigned_to": {
      "type": "string",
      "description": "Person assigned to the task"
    },
    "status": {
      "type": "string",
      "enum": ["todo", "in_progress", "completed"],
      "default": "todo",
      "description": "Task status"
    },
    "case_id": {
      "type": "string",
      "description": "Associated case identifier"
    }
  },
  "required": ["task_name", "due_date"]
};

// ============================================================================
// PROJECT STRUCTURE & EXPORTS
// ============================================================================

const projectStructure = {
  /**
   * API LAYER (api/)
   * - advocatesAPI.js: Advocate CRUD operations
   * - casesAPI.js: Case CRUD operations
   * - caseCategories.js: Case type labels and utilities
   */
  api: {
    advocatesAPI: "api/advocatesAPI.js",
    casesAPI: "api/casesAPI.js",
    caseCategories: "api/caseCategories.js"
  },

  /**
   * COMPONENTS (components/)
   * Advocate Components:
   * - AdvocateForm.jsx: Add/edit advocate details
   * - AdvocateDetails.jsx: Display advocate information
   * - AdvocateList.jsx: Display list of advocates
   * 
   * Case Components:
   * - CaseForm.jsx: Add/edit case details
   * - CaseTable.jsx: Display cases in table format
   * - CaseDetails.jsx: Display case details
   * 
   * Dashboard Components:
   * - Dashboard.jsx: Main dashboard
   * - CategoryLabels.jsx: Case type selector
   * - RecentCases.jsx: Display recent cases
   * - Stats.jsx: Display statistics
   * 
   * Layout Components:
   * - AppLayout.jsx: Main app wrapper
   * - Sidebar.jsx: Navigation sidebar
   */
  components: {
    advocates: "components/advocates/",
    case: "components/case/",
    dashboard: "components/dashboard/",
    layout: "components/layout/"
  },

  /**
   * UI COMPONENTS (ui/)
   * - Button.jsx: Customizable button
   * - Card.jsx: Card container
   * - Modal.jsx: Modal dialog
   * - Input.jsx: Form input
   */
  ui: {
    Button: "ui/Button.jsx",
    Card: "ui/Card.jsx",
    Modal: "ui/Modal.jsx",
    Input: "ui/Input.jsx"
  },

  /**
   * HOOKS (hooks/)
   * - useFetch.js: Data fetching hook
   * - useForm.js: Form management hook
   * - useLocalStorage.js: Local storage hook
   */
  hooks: {
    useFetch: "hooks/useFetch.js",
    useForm: "hooks/useForm.js",
    useLocalStorage: "hooks/useLocalStorage.js"
  },

  /**
   * LIBRARIES (lib/)
   * - constants.js: Application constants
   * - validators.js: Form validation utilities
   * - dateHelper.js: Date utility functions
   * - stringHelper.js: String utility functions
   */
  lib: {
    constants: "lib/constants.js",
    validators: "lib/validators.js",
    dateHelper: "lib/dateHelper.js",
    stringHelper: "lib/stringHelper.js"
  },

  /**
   * PAGES (pages/)
   * - DashboardPage.jsx: Main dashboard page
   * - AdvocatesPage.jsx: Advocates management page
   * - CasesPage.jsx: Cases management page
   * - TasksPage.jsx: Tasks management page
   * - BillingPage.jsx: Billing management page
   */
  pages: {
    DashboardPage: "pages/DashboardPage.jsx",
    AdvocatesPage: "pages/AdvocatesPage.jsx",
    CasesPage: "pages/CasesPage.jsx",
    TasksPage: "pages/TasksPage.jsx",
    BillingPage: "pages/BillingPage.jsx"
  },

  /**
   * UTILITIES (utils/)
   * - apiClient.js: HTTP client for API requests
   * - localStorage.js: Local storage utilities
   * - errorHandler.js: Error handling utilities
   * - notify.js: Notification/toast utilities
   */
  utils: {
    apiClient: "utils/apiClient.js",
    localStorage: "utils/localStorage.js",
    errorHandler: "utils/errorHandler.js",
    notify: "utils/notify.js"
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

// Export schemas
const schemas = [advocateSchema, billingSchema, caseSchema, taskSchema];

export {
  advocateSchema,
  billingSchema,
  caseSchema,
  taskSchema,
  projectStructure,
  schemas
};

// ============================================================================
// CONSOLE OUTPUT
// ============================================================================

console.log("\n╔════════════════════════════════════════════════════════════╗");
console.log("║      MAUREEN AND CO-ADVOCATES COMPANY LTD - APP INITIALIZED    ║");
console.log("╚════════════════════════════════════════════════════════════╝\n");

console.log("📋 SCHEMAS LOADED:");
console.log("─────────────────────────────────────────────────────────────");
console.log("✓ Advocate Schema");
console.log("✓ Billing Schema");
console.log("✓ Case Schema");
console.log("✓ Task Schema");

console.log("\n📁 PROJECT STRUCTURE:");
console.log("─────────────────────────────────────────────────────────────");
console.log("✓ api/              - API endpoints & integrations");
console.log("✓ components/       - React components");
console.log("✓ ui/               - Reusable UI components");
console.log("✓ hooks/            - Custom React hooks");
console.log("✓ lib/              - Utility libraries & helpers");
console.log("✓ pages/            - Main page components");
console.log("✓ utils/            - Utility functions");

console.log("\n🔧 KEY FEATURES:");
console.log("─────────────────────────────────────────────────────────────");
console.log("✓ Case Management with JSON Schema validation");
console.log("✓ Advocate Management System");
console.log("✓ Interactive Dashboard with Statistics");
console.log("✓ Case Categorization (10 types)");
console.log("✓ Responsive UI with Sidebar Navigation");
console.log("✓ Form Validation & Error Handling");
console.log("✓ API Integration Ready");

console.log("\n📊 DETAILED SCHEMAS:");
console.log("─────────────────────────────────────────────────────────────\n");

console.log("Advocate Schema:");
console.log(JSON.stringify(advocateSchema, null, 2));

console.log("\n\nBilling Schema:");
console.log(JSON.stringify(billingSchema, null, 2));

console.log("\n\nCase Schema:");
console.log(JSON.stringify(caseSchema, null, 2));

console.log("\n\nTask Schema:");
console.log(JSON.stringify(taskSchema, null, 2));

console.log("\n╔════════════════════════════════════════════════════════════╗");
console.log("║                    READY TO BUILD! 🚀                      ║");
console.log("╚════════════════════════════════════════════════════════════╝\n");
