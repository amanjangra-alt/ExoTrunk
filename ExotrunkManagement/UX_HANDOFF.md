# SIP Trunking Module - UX Handoff Document

## Overview
Complete SIP Trunking management interface built for Exotel's vSIP product. This module enables enterprise users to create, configure, and manage SIP trunks for voice communication with their PBX, contact centers, or AI voice platforms (like ElevenLabs).

**Local URL**: `http://localhost:4200/exotrunk`

---

## Pages Created

### 1. **Manage Trunks** (`/exotrunk`)
The main dashboard listing all SIP trunks.

**Features:**
- Search by trunk name, domain, or SID
- Table view with sortable columns
- Quick view of termination/origination configuration
- Status indicators (Active, Inactive, Pending)
- Click to navigate to trunk details
- Delete trunk with confirmation modal

**Columns:**
| Column | Description |
|--------|-------------|
| Trunk Name | Unique identifier (clickable to view details) |
| Trunk Domain | SIP domain (trunk_name.pstn.exotel.com) |
| Termination | Inbound auth config (IPs, credentials count) |
| Origination | Outbound destinations (SIP URIs) |
| Status | Operational status badge |
| Actions | Delete button |

---

### 2. **Create Trunk** (`/exotrunk/create`)
Multi-step wizard for creating a new SIP trunk.

**5 Tabs:**

#### Tab 1: Basic Info
- Trunk name input (alphanumeric, max 16 chars)
- Auto-generates domain: `{trunk_name}.pstn.exotel.com`
- Required field validation

#### Tab 2: Termination (Inbound)
Configure how inbound SIP traffic is authenticated.

**Options:**
- **IP Allowlist**: Whitelist specific IPs with subnet mask
- **Credentials**: Generate username/password for SIP REGISTER
- **Both**: Maximum security with dual verification

**UI Elements:**
- Auth type dropdown selector
- Add IP with subnet mask (/16 to /32)
- Generate credentials button
- Table showing added IPs and credentials
- Remove button for each entry

#### Tab 3: Origination (Outbound)
Configure where outbound calls are routed.

**Fields:**
- Destination (IP or FQDN)
- Port (default 5060)
- Transport (TCP/TLS dropdown)
- Auto-generated SIP URI preview

**Features:**
- Add multiple destinations for redundancy
- Priority ordering (first added = highest)
- Table with remove action

#### Tab 4: Phone Numbers (DIDs)
Attach phone numbers for inbound call routing.

**Features:**
- Multi-select dropdown for available numbers
- Routing mode selector per number:
  - **PSTN**: Route directly to SIP endpoint
  - **Flow**: Route through Exotel IVR first
- Add All button with tooltip
- Table with mode dropdown and remove action
- Optional step (can configure later)

#### Tab 5: Config Reference
Reference information for network setup.

**Sections:**
- Transport Protocol Options table
- Exotel Signaling Server IPs by region
- Media Server IP ranges (for RTP)
- SIP URI Format guide
- Authentication methods reference
- Documentation links

---

### 3. **Trunk Details** (`/exotrunk/:trunkSid`)
View and manage a specific trunk's configuration.

**5 Tabs:**

#### Overview Tab
- Trunk name, SID, domain (with copy)
- Status badge
- Creation and last updated dates
- **Termination Summary**: IP count, credential count, auth types
- **Origination Summary**: URI count, transports used
- **Phone Numbers Summary**: Count and routing modes

#### Termination Tab
- IP Allowlist table with add/remove
- Credentials table with generate/remove
- Add IP modal (supports multiple IPs at once)
- Generate credentials modal

#### Origination Tab
- Destination URIs table
- Add destination modal (supports multiple)
- Shows IP/FQDN, Port, Transport, Full SIP URI

#### Phone Numbers Tab
- Attached DIDs table
- Routing mode dropdown (editable inline)
- Attach new numbers modal (multi-select)
- Detach confirmation

#### Config Reference Tab
- Same as Create page Tab 5

---

### 4. **API Reference** (`/exotrunk/api-reference`)
Swagger-like API documentation.

**Features:**
- API Key display in top-right corner
- Collapsible endpoint sections
- HTTP method badges (GET, POST, PUT, DELETE)
- Parameter tables with types (form-data, JSON)
- Example request/response with copy button
- Try it / Copy curl options

**Endpoint Groups:**
- Trunk Operations (CRUD)
- Phone Number Management
- IP Allowlist Management
- Destination URI Management
- Credentials Management

---

### 5. **Config Reference** (`/exotrunk/config-reference`)
Standalone configuration reference page.

**Sections:**
- Region-specific server IPs (Mumbai, Singapore)
- Transport protocols comparison
- Media configuration (RTP ports, codecs)
- Best practices (Network, Firewall, Codec, Security)
- Troubleshooting guide
- Documentation links

---

## Shared Components

| Component | Description |
|-----------|-------------|
| `CopyValue` | Text with copy-to-clipboard icon |
| `StatusBadge` | Color-coded status indicator |
| `DataList` | Key-value display for details |
| `ErrorBoundary` | Graceful error handling |
| `LoadingSkeleton` | Shimmer placeholders during load |
| `FormHelpers` | Tooltip, FieldLabel, RequiredLabel components |

---

## Design System Compliance

- **Colors**: Using Exotel brand palette via CSS variables
- **Typography**: Consistent font sizes (14px body, 16px headings)
- **Spacing**: 8px grid system
- **Components**: Ant Design base with Exotel customizations
- **Icons**: @exotel/iconix library
- **Cards**: @exotel/uinix CardComponent

---

## Navigation Structure

```
SIP Trunking (sidebar section)
├── Manage (/exotrunk)
├── Create Trunk (/exotrunk/create)
├── API Reference (/exotrunk/api-reference)
└── Config Reference (/exotrunk/config-reference)
```

---

## Key Terminology

| Term | Meaning |
|------|---------|
| **Termination** | Inbound SIP traffic TO your trunk (authentication) |
| **Origination** | Outbound SIP traffic FROM your trunk (routing) |
| **DID** | Direct Inward Dialing number (phone number) |
| **PSTN Mode** | Route calls directly to SIP endpoint |
| **Flow Mode** | Route calls through Exotel IVR first |
| **Trunk SID** | System-generated unique identifier |
| **Trunk Domain** | SIP domain (trunk_name.pstn.exotel.com) |

---

## How to View/Test

1. **Start the server:**
   ```bash
   cd messaging_frontend
   npm run start:aestheticx
   ```

2. **Access locally:**
   - Main page: http://localhost:4200/exotrunk
   - Create page: http://localhost:4200/exotrunk/create
   - API Reference: http://localhost:4200/api-reference
   - Config Reference: http://localhost:4200/config-reference

3. **Mock data is enabled** - No backend required for UI testing

---

## Repository Location

```
messaging_frontend/apps/aestheticx/src/components/ExotrunkManagement/
├── TrunkList/          # Manage page
├── CreateExotrunk/     # Create wizard
├── TrunkDetails/       # Details/edit page
├── APIReference/       # API docs
├── ConfigReference/    # Config docs
├── shared/             # Reusable components
└── services/           # API service layer
```

---

## Screenshots Needed

For UX review, please capture:
1. Manage page (empty state + with data)
2. Create wizard - all 5 tabs
3. Trunk details - all 5 tabs
4. API Reference page
5. Modals (add IP, generate credentials, attach DID)

---

## Feedback Areas

Please review:
- [ ] Tab navigation flow in Create wizard
- [ ] Form field labels and help text
- [ ] Table layouts and actions
- [ ] Modal designs
- [ ] Error states and validation messages
- [ ] Loading states
- [ ] Mobile responsiveness

---

*Document generated: January 2026*
*Version: 1.0*
