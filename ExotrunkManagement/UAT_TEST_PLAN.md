# ExoTrunk UAT Test Plan

## Test Environment Setup

### Local Testing (Frontend with Mocks)

```bash
# Terminal 1: Start React Frontend
cd /Users/saurabh.sharma/Desktop/ExoTrunk/messaging_frontend
npm run start:react

# Open browser: http://localhost:4200/exotrunk
```

### Toggle Test Scenarios
Edit `mockResponses.js` to test different scenarios:

```javascript
const MOCK_SCENARIOS = {
    CREATE_TRUNK: 'success',    // 'success' | 'error' | 'validation_error'
    LIST_TRUNKS: 'success',     // 'success' | 'empty' | 'large'
    TRUNK_DETAILS: 'success',   // 'success' | 'not_found'
    PHONE_NUMBERS: 'success',   // 'success' | 'error'
    WHITELISTED_IPS: 'success', // 'success' | 'error'
    DESTINATION_URIS: 'success', // 'success' | 'error'
};
```

---

## Test Cases

### 1. TRUNK MANAGEMENT

#### TC-1.1: View Trunk List
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Navigate to `/exotrunk` | Trunk list page loads | |
| 2 | Verify header | Shows "ExoTrunk Management" | |
| 3 | Verify buttons | "CREATE TRUNK" and "API Reference" visible | |
| 4 | Verify table columns | Trunk Name, Status, Created, Actions shown | |
| 5 | Check loading state | Skeleton shows while loading | |

#### TC-1.2: Create New Trunk
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click "CREATE TRUNK" | Navigate to `/exotrunk/create` | |
| 2 | Verify form fields | Trunk Name, NSO Code, Routing Mode visible | |
| 3 | Leave Trunk Name empty, submit | Validation error shows | |
| 4 | Enter valid name "TestTrunk1" | No validation error | |
| 5 | Select routing mode (PSTN/Flow) | Dropdown works correctly | |
| 6 | Click "Create ExoTrunk" | Loading state shows | |
| 7 | Wait for success | Success notification, redirect to list | |

#### TC-1.3: View Trunk Details
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click trunk name in list | Navigate to `/exotrunk/{trunkSid}` | |
| 2 | Verify Overview tab | Shows trunk info, status, dates | |
| 3 | Verify Phone Numbers tab | Shows attached DIDs with routing mode | |
| 4 | Verify Whitelisted IPs tab | Shows IP list with CIDR | |
| 5 | Verify Destination URIs tab | Shows URIs with transport type | |
| 6 | Verify Settings tab | Shows trunk settings | |
| 7 | Verify Credentials tab | Shows auth credentials | |

#### TC-1.4: Delete Trunk
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click delete icon on trunk | Confirmation modal shows | |
| 2 | Click Cancel | Modal closes, no delete | |
| 3 | Click delete again, confirm | Loading state, success notification | |
| 4 | Verify list | Trunk removed from list | |

---

### 2. PHONE NUMBER MANAGEMENT

#### TC-2.1: Attach Phone Number
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Go to trunk details > Phone Numbers | Tab shows list of numbers | |
| 2 | Click "Attach" button | Modal opens with dropdown | |
| 3 | Select phone number from dropdown | Number selected | |
| 4 | Select routing mode (PSTN/Flow) | Mode selected | |
| 5 | Click Attach | Success notification | |
| 6 | Verify list | New number appears | |

#### TC-2.2: Update Routing Mode
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click edit icon on phone number | Edit modal opens | |
| 2 | Change mode from PSTN to Flow | Mode updated | |
| 3 | Save | Success notification | |
| 4 | Verify badge | Badge shows new mode | |

#### TC-2.3: Detach Phone Number
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click delete icon on phone number | Confirmation shows | |
| 2 | Confirm | Number removed from list | |

---

### 3. IP WHITELIST MANAGEMENT

#### TC-3.1: Add IP Address
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Go to trunk details > Whitelisted IPs | Tab shows IP list | |
| 2 | Click "Add IPs" button | Modal opens | |
| 3 | Enter invalid IP "999.999.999.999" | Validation error | |
| 4 | Enter valid IP "192.168.1.100" | No error | |
| 5 | Optionally add friendly name | Name accepted | |
| 6 | Click Add | Success notification | |
| 7 | Verify list | New IP appears | |

#### TC-3.2: Remove IP Address
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click delete icon on IP | Confirmation shows | |
| 2 | Confirm | IP removed from list | |

---

### 4. DESTINATION URI MANAGEMENT

#### TC-4.1: Add Destination URI
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Go to trunk details > Destination URIs | Tab shows URI list | |
| 2 | Click "Add URI" button | Modal opens | |
| 3 | Enter IP address | Field accepts input | |
| 4 | Select transport (UDP/TCP/TLS) | Dropdown works | |
| 5 | Enter port | Port accepted | |
| 6 | Click Add | Success notification | |
| 7 | Verify list | New URI appears with transport badge | |

#### TC-4.2: Remove Destination URI
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click delete icon on URI | Confirmation shows | |
| 2 | Confirm | URI removed from list | |

---

### 5. API REFERENCE PAGE

#### TC-5.1: Navigate and View
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click "API Reference" button | Navigate to `/exotrunk/api-reference` | |
| 2 | Verify page header | "vSIP Trunk API Reference" visible | |
| 3 | Verify tabs | Trunk, Phone Numbers, IPs, URIs, Settings | |
| 4 | Click each tab | Content loads correctly | |

#### TC-5.2: API Documentation Quality
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Expand POST endpoint | Shows method badge (green) | |
| 2 | Verify request body table | Field, Type, Required columns visible | |
| 3 | Verify example request | JSON formatted, copy button works | |
| 4 | Verify example response | JSON formatted, copy button works | |
| 5 | Verify error codes section | HTTP status badges colored correctly | |

#### TC-5.3: Copy Functionality
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click copy icon next to endpoint | "Copied" notification shows | |
| 2 | Paste in text editor | Correct endpoint text pasted | |
| 3 | Click copy on example JSON | JSON copied correctly | |

---

### 6. CONFIG REFERENCE PAGE

#### TC-6.1: Navigate and View
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Click "Config Reference" | Navigate to `/exotrunk/config-reference` | |
| 2 | Verify region dropdown | Mumbai, Delhi, Bangalore, Singapore visible | |
| 3 | Select different region | Configuration data updates | |

#### TC-6.2: Configuration Data
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Select "Mumbai DC" | Mumbai signaling/media IPs shown | |
| 2 | Verify signaling section | FQDN, IPs, ports visible | |
| 3 | Verify media section | Media IP ranges shown | |
| 4 | Click copy on IP | IP copied to clipboard | |

---

### 7. ERROR HANDLING

#### TC-7.1: Network Errors
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Set `MOCK_SCENARIOS.CREATE_TRUNK = 'error'` | - | |
| 2 | Try to create trunk | Error notification shows | |
| 3 | Verify error message | Human-readable message visible | |
| 4 | Verify error code | Error code displayed | |

#### TC-7.2: Validation Errors
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Set `MOCK_SCENARIOS.CREATE_TRUNK = 'validation_error'` | - | |
| 2 | Submit create form | Validation error shows inline | |

#### TC-7.3: Empty States
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Set `MOCK_SCENARIOS.LIST_TRUNKS = 'empty'` | - | |
| 2 | Navigate to trunk list | Empty state message shows | |
| 3 | Verify CTA | "Create your first trunk" or similar | |

---

### 8. UI/UX QUALITY

#### TC-8.1: Loading States
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Navigate to trunk list | Skeleton loader shows | |
| 2 | Create trunk | Button shows loading spinner | |
| 3 | Delete trunk | Delete button shows loading | |

#### TC-8.2: Responsive Design
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Resize browser to 1280px width | Layout adjusts correctly | |
| 2 | Check tables | Tables scroll horizontally if needed | |

#### TC-8.3: Navigation
| Step | Action | Expected Result | Pass/Fail |
|------|--------|-----------------|-----------|
| 1 | Verify left sidebar | "ExoTrunk" menu item visible | |
| 2 | Click ExoTrunk menu | Expands sub-items | |
| 3 | Click sub-items | Navigate to correct pages | |
| 4 | Click back buttons | Navigate back correctly | |

---

### 9. CASING & NOMENCLATURE

#### TC-9.1: Verify Consistent Casing
| Location | Expected Text | Pass/Fail |
|----------|---------------|-----------|
| Nav menu | "ExoTrunk" | |
| Page title (list) | "ExoTrunk Management" | |
| Create button | "CREATE TRUNK" | |
| Page title (create) | "Create ExoTrunk" | |
| API Reference title | "vSIP Trunk API Reference" | |
| Config Reference title | "vSIP Configuration Reference" | |

---

## Test Execution Summary

| Category | Total | Passed | Failed | Blocked |
|----------|-------|--------|--------|---------|
| Trunk Management | 4 | | | |
| Phone Numbers | 3 | | | |
| IP Whitelist | 2 | | | |
| Destination URIs | 2 | | | |
| API Reference | 3 | | | |
| Config Reference | 2 | | | |
| Error Handling | 3 | | | |
| UI/UX | 3 | | | |
| Casing | 1 | | | |
| **TOTAL** | **23** | | | |

---

## Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Tester | | | |
| Developer | | | |
| Product Owner | | | |

---

## Notes & Issues Log

| ID | Description | Severity | Status |
|----|-------------|----------|--------|
| | | | |


