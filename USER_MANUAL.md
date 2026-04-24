# User Manual

## Getting Started

1. Run `npm run dev`.
2. Open the frontend in your browser.
3. Log in with:
   - Email: `admin@cms.local`
   - Password: `admin123`

## Authentication

- `Login`: sign in with your email and password.
- `Sign Up`: create a new account.
- `Change Password`: open `Settings` and use the `My Account` section.

## Roles

- `Admin`
  - Manage users
  - Create backups
  - Download full exports
  - Delete advocates and cases
- `Lawyer`
  - Manage daily case, task, billing, and advocate workflows

## Cases

- Open `Cases`.
- Use `Add New Case` to create a case.
- Select a case to view details.
- Add case updates from the `Post Case Update` panel.
- Upload documents from the case form.
- Delete documents from the case details panel.
- Admin users can delete cases.

## Advocates

- Open `Advocates`.
- Use `Add New Advocate` to create a new advocate.
- Click an advocate card to view details.
- Use `Edit Advocate` to update details.
- Admin users can delete advocates.

## Tasks

- Open `Tasks`.
- Use `Add New Task` to create a task.
- Use `Edit` to update a task.
- Use `Complete` to mark a task as completed.
- Use `Delete` to remove a task.

## Billing

- Open `Billing`.
- Use `Create Invoice` to add a billing record.
- Use `View` to inspect invoice details.
- Use `Edit` to update invoice details.
- Use `Print` to open a printable invoice view.
- Use `Delete` to remove an invoice.

## Settings

### My Account

- Review your name, email, and role.
- Change your password.

### Reports

- Refresh the summary report.
- Admin users can:
  - Download a full export
  - Create a backup file

### User Management

Admin users can:
- Create users
- Change user roles
- Reset user passwords
- Delete users

## Notifications

- Success and error messages appear as toast alerts in the top-right corner.

## Backup and Export

- `Download Export`: downloads the current system data as JSON.
- `Create Backup`: creates a JSON backup file on the server and opens it for download.
