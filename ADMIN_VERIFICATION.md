# Admin Dashboard Verification Guide

## Overview

This guide provides step-by-step instructions to verify all CRUD operations from the admin dashboard UI.

## Prerequisites

1. **Environment Variables**: Ensure you have these tokens configured in `.env.local`:
   ```
   DEVELOPER_TOKEN=your_developer_token_here
   DELETE_TOKEN=your_delete_token_here
   POSTGRES_URL=your_postgres_connection_string
   ```

2. **Database**: Ensure PostgreSQL is running and the database is seeded with test data.

3. **Server**: Start the development server:
   ```bash
   npm run dev
   ```

## Test Steps

### 1. Access Admin Dashboard

1. Navigate to `http://localhost:3000/admin`
2. **Expected**: Token login form should appear
3. Enter your `DEVELOPER_TOKEN` value
4. Check "Remember me" if desired
5. Click "Access Admin Dashboard"
6. **Expected**: Dashboard loads with system stats and health information

### 2. Verify Dashboard Features

#### System Health Check
- **Expected**: Green status indicators for all healthy services
- **Expected**: Response times displayed for database service
- **Expected**: Record counts shown if database is populated

#### Quick Actions
- Click on each entity card (Contacts, Newsletters, Workshops)
- **Expected**: Navigation to respective data tables works

#### Navigation
- Use the header navigation to switch between sections
- **Expected**: All navigation links work correctly

### 3. Contact Submissions Management

Navigate to `/admin/contacts`

#### View Operations (READ)
- **Expected**: Contact form submissions displayed in table format
- **Expected**: Sortable columns (Name, Organization, Interest, Submitted)
- **Expected**: Data shows: Name, email, organization, phone, interest, message, submission date

#### Delete Single Contact (DELETE)
1. Click "Delete" button for any contact row
2. **Expected**: Confirmation dialog appears
3. Click "OK" to confirm
4. **Expected**: Contact removed from table immediately
5. **Verify**: Check API response in browser dev tools (should be 200)

#### Delete Multiple Contacts (BULK DELETE)
1. Select checkboxes for 2+ contacts
2. **Expected**: "Delete Selected (X)" button appears in header
3. Click the bulk delete button
4. **Expected**: Confirmation dialog with count
5. Click "OK" to confirm
6. **Expected**: All selected contacts removed from table
7. **Verify**: Check network tab for bulk DELETE request

#### Accessibility Testing
- Use Tab key to navigate through table
- **Expected**: Keyboard navigation works (arrows, space, delete keys)
- Use screen reader or browser accessibility tools
- **Expected**: ARIA labels and roles present

### 4. Newsletter Subscribers Management

Navigate to `/admin/newsletters`

#### View Operations (READ)
- **Expected**: Newsletter subscribers displayed with email and subscription date
- **Expected**: Statistics showing total, weekly, and monthly subscribers
- **Expected**: Export functionality available if data exists

#### Export Feature
1. Click "Export Emails" button (if subscribers exist)
2. **Expected**: Text file downloads with one email per line
3. **Verify**: File contains all subscriber emails

#### Delete Single Subscriber (DELETE)
1. Click "Unsubscribe" for any subscriber
2. **Expected**: Confirmation asks about unsubscribing specific email
3. Confirm deletion
4. **Expected**: Subscriber removed from list

#### Bulk Unsubscribe
1. Select multiple subscribers using checkboxes
2. Click "Unsubscribe Selected"
3. **Expected**: Bulk confirmation dialog
4. Confirm action
5. **Expected**: All selected subscribers removed

### 5. Workshop Registrations Management

Navigate to `/admin/workshops`

#### View Operations (READ)
- **Expected**: Workshop registrations with participant details
- **Expected**: Friend information displayed when present
- **Expected**: Bundle type and payment method shown with color coding
- **Expected**: Total amount calculated correctly
- **Expected**: Statistics showing registrations, attendees, revenue

#### Export Feature
1. Click "Export CSV" (if registrations exist)
2. **Expected**: CSV file downloads with all registration data
3. **Verify**: CSV includes main participant + friends data

#### Delete Single Registration
1. Click "Delete" for any workshop registration
2. **Expected**: Confirmation mentions participant name and email
3. Confirm deletion
4. **Expected**: Registration removed, stats updated

#### Bulk Delete Registrations
1. Select multiple registrations
2. Click "Delete Selected"
3. **Expected**: Count shown in confirmation
4. Confirm action
5. **Expected**: All selected registrations removed

### 6. Authentication Testing

#### Token Validation
1. Use browser dev tools to clear localStorage/sessionStorage
2. Refresh any admin page
3. **Expected**: Redirected to login form
4. Enter incorrect token
5. **Expected**: Error message displayed
6. Enter correct token
7. **Expected**: Access granted

#### Session Persistence
1. Login with "Remember me" checked
2. Close browser, reopen
3. Navigate to admin dashboard
4. **Expected**: Still authenticated (no login required)

#### Logout
1. Click "Logout" in top navigation
2. **Expected**: Redirected to homepage
3. Try to access admin URLs directly
4. **Expected**: Redirected to login form

### 7. Error Handling Testing

#### Network Errors
1. Disconnect internet/stop server while on admin page
2. Try to perform any action
3. **Expected**: Appropriate error messages displayed
4. **Expected**: Retry mechanisms available

#### Invalid Data
1. Manually tamper with localStorage token
2. Try to access admin features
3. **Expected**: Authentication errors handled gracefully

### 8. Responsive Design Testing

#### Mobile/Tablet View
1. Resize browser to mobile viewport
2. **Expected**: Tables remain usable with horizontal scroll
3. **Expected**: Navigation adapts to smaller screen
4. **Expected**: Buttons and forms remain accessible

### 9. Performance Testing

#### Large Data Sets
1. If possible, seed database with 100+ records
2. Load each admin page
3. **Expected**: Tables load within reasonable time
4. **Expected**: Sorting and filtering remain responsive

#### Concurrent Operations
1. Open multiple admin tabs
2. Perform actions in different tabs
3. **Expected**: Data stays synchronized
4. **Expected**: No race conditions

## API Endpoints Verification

The dashboard uses these API endpoints. Verify they work correctly:

### Contact Management
- `GET /api/contact` - List all contacts (requires DEVELOPER_TOKEN)
- `DELETE /api/contact/:id` - Delete single contact (requires DELETE_TOKEN)
- `DELETE /api/contact` - Bulk delete contacts (requires DELETE_TOKEN)

### Newsletter Management
- `GET /api/newsletter` - List all subscribers (requires DEVELOPER_TOKEN)
- `DELETE /api/newsletter/:id` - Delete single subscriber (requires DELETE_TOKEN)  
- `DELETE /api/newsletter` - Bulk delete subscribers (requires DELETE_TOKEN)

### Workshop Management
- `GET /api/workshop` - List all registrations (requires DEVELOPER_TOKEN)
- `DELETE /api/workshop/:id` - Delete single registration (requires DELETE_TOKEN)
- `DELETE /api/workshop` - Bulk delete registrations (requires DELETE_TOKEN)

### Health Check
- `GET /api/health` - System health status (requires DEVELOPER_TOKEN)

## Success Criteria

✅ **Authentication**: Token-based login works correctly  
✅ **Authorization**: Proper token validation for all operations  
✅ **Data Display**: All entities show correctly in tables  
✅ **Single Delete**: Individual record deletion works  
✅ **Bulk Delete**: Multiple record deletion works  
✅ **Real-time Updates**: UI updates immediately after operations  
✅ **Error Handling**: Graceful error messages and recovery  
✅ **Accessibility**: Keyboard navigation and screen reader support  
✅ **Responsive**: Works on mobile and desktop  
✅ **Export**: CSV and text export functionality  
✅ **Performance**: Handles reasonable data volumes  

## Troubleshooting

### Common Issues
- **403 Errors**: Check that DEVELOPER_TOKEN is correctly set
- **Token Not Working**: Verify token format and spelling  
- **Data Not Loading**: Check database connection and API endpoints
- **Build Errors**: Run `npm run build` to verify compilation

### Development Tools
- Use browser dev tools Network tab to monitor API calls
- Check Console for any JavaScript errors
- Use Application tab to inspect localStorage/sessionStorage
- Test with different screen sizes using device simulation

This verification process ensures all CRUD operations work correctly from the admin UI while maintaining security, accessibility, and usability standards.