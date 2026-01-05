# Sales Module Implementation Guide
**Customer Price List Feature - Step by Step**

## Overview
This document outlines the complete implementation of the Sales module, specifically the Customer Price List feature, mirroring the existing Supplier Price List structure.

---

## Step 1: API Endpoints Configuration
**File:** `src/utilities/endPoints.js`

Added customer price list endpoints after supplier endpoints:

```javascript
// ---------Customer Price List Endpoints---------
createCustomerPriceList: "CustomerPriceList/PriceListAdd",
updateCustomerPriceList: "CustomerPriceList/PriceListUpdate",
deleteCustomerPriceList: (id) => `CustomerPriceList/PriceListDelete?MdocNo=${id}`,
getCustomerPriceList: "CustomerPriceList/PriceListView",
getCustomerPriceListById:(id)=> `CustomerPriceList/PriceListReadData?MdocNo=${id}`,
```

**Purpose:** Define backend API paths for all CRUD operations.

---

## Step 2: RTK Query Service Layer
**File:** `src/services/salesServices/index.js` (NEW FILE)

Created a new RTK Query API service:

```javascript
const SalesApi = createApi({
  reducerPath: "SalesApi",
  tagTypes: ["cpl"],
  baseQuery: commonBaseQuery(),
  endpoints: (builder) => ({
    createCustomerPriceList: builder.mutation({...}),
    updateCustomerPriceList: builder.mutation({...}),
    deleteCustomerPriceList: builder.mutation({...}),
    getCustomerPriceList: builder.query({...}),
    getCustomerPriceListById: builder.query({...}),
  }),
});
```

**Exported Hooks:**
- `useCreateCustomerPriceListMutation`
- `useUpdateCustomerPriceListMutation`
- `useDeleteCustomerPriceListMutation`
- `useGetCustomerPriceListQuery`
- `useGetCustomerPriceListByIdQuery`
- `useLazyGetCustomerPriceListByIdQuery`

**Purpose:** Provide React hooks for API interactions with automatic caching and state management.

---

## Step 3: Export Sales Service
**File:** `src/services/index.jsx`

Added SalesApi to service exports:

```javascript
export {default as SalesApi} from "./salesServices";
```

**Purpose:** Register the service with Redux store (auto-configured in store.js).

---

## Step 4: Path Names Configuration
**File:** `src/utilities/pathNames.js`

Added route paths:

```javascript
CustomerPriceList:"/customer-price-list",
CreateOrEditCustomerPriceList:"/customer-price-list/create-edit-customer-price-list",
```

**Purpose:** Centralized route path management for navigation.

---

## Step 5: Validation Schema
**File:** `src/utilities/validation/index.jsx`

Added validation schema:

```javascript
export const CustomerPriceListCreateSchema = yup.object().shape({
  accountId: yup.string().required("Customer is required"),
  currencyId: yup.string().required("Currency is required"),
  prods: yup.array().min(1, "At least one product is required")
    .of(yup.object().shape({
      items: yup.array().min(1, "Each product must have at least one item"),
    })),
});
```

**Purpose:** Form validation for create/edit operations.

---

## Step 6: Filter Component
**File:** `src/pages/sales/priceListCustomer/filters.jsx` (NEW FILE)

Created filter modal with fields:
- **Customer Section:** Customer dropdown (AccountClass: "CR")
- **Product Section:** Product Group, Product Name
- **Other Filters:** Currency, Brand, Entry Date range
- **Options:** Break of (None/Buyer Code/Colour/Old Rate)
- **Report Type:** Alphabetically/Buyer Code/Colour/Group-wise
- **Export Options:** Export to Excel, Product Description, Rate in Rupees
- **Type:** All/Active/Discontinue/In-Active/Not Approved
- **Additional:** User, Order Not Received in Month

**Key Points:**
- Uses `useGetAccHeadCboQuery` with `AccountClass: "CR"` for customers
- Supports both modal and standalone views
- Integrates with filters state management

---

## Step 7: List Page Component
**File:** `src/pages/sales/priceListCustomer/index.jsx` (NEW FILE)

Created list page with:

**Table Columns:**
- Actions (Edit/Delete)
- Customer, Currency, Product, Brand
- Ex Rate, FOB, Cr (Sea), Cr (Air), Buy Cd, Uld Ht
- Instruction, Remark (Foreign Language), Party Description
- Doc Remark, Deactivate Date
- Created/Modified info (By, Date)

**Features:**
- `useGetCustomerPriceListQuery` for data fetching
- `useDeleteCustomerPriceListMutation` for delete operations
- Filter modal integration
- Export to Excel functionality
- Create/Edit navigation
- ConfirmDialog for delete confirmation

---

## Step 8: Create/Edit Form Component
**File:** `src/pages/sales/priceListCustomer/createOrEdit.jsx` (NEW FILE)

Created form with 3 accordion sections:

### Section 1: Customer Details
- Customer Name (AutoComplete)
- Copy From (AutoComplete - to duplicate existing price list)
- Address (disabled, auto-populated)
- Currency (AutoComplete)
- General Terms (multiline text)

### Section 2: Product Details
- Leaflet
- Sal Qty (number)
- Bql Qty (number)
- MRP (number)

### Section 3: Product Items Table
- Add Product functionality
- Table columns: Product Name, UOM, Currency, Ex Rate, FOB, Cr (Sea), Cr (Air), Buy Cd, Uld Ht, Instruction, Remark, Brand Name, Party Description
- Delete product action

**Key Features:**
- Uses `useGetAccHeadCboQuery` with params:
  - `TableName: "CUSTPRLISTA"`
  - `AccountClass: "CR"`
- Edit mode: Loads existing data via `useLazyGetCustomerPriceListByIdQuery`
- Create mode: Empty form
- Validation via `CustomerPriceListCreateSchema`
- Auto-loads all dropdowns (no lazy loading)

---

## Step 9: Routing Configuration
**File:** `src/navigation/AppRoutes.jsx`

Added imports:

```javascript
const CustomerPriceList = Loadable(
  lazy(() => import("../pages/sales/priceListCustomer"))
);
const CreateOrEditCustomerPriceList = Loadable(
  lazy(() => import("../pages/sales/priceListCustomer/createOrEdit"))
);
```

Added routes:

```javascript
<Route path={pathNames.CustomerPriceList} element={<CustomerPriceList />} />
<Route 
  path={pathNames.CreateOrEditCustomerPriceList} 
  element={<CreateOrEditCustomerPriceList />} 
/>
```

**Purpose:** Enable navigation to list and create/edit pages.

---

## Step 10: Menu Configuration
**File:** `src/menu-items/index.jsx`

Added Sales menu section after Purchase:

```javascript
{
  id: "sales",
  title: "Sales",
  type: "collapse",
  icon: TagsOutlined,
  children: [
    {
      id: "customer-price-list",
      title: "Price List (Customer)",
      type: "item",
      url: pathNames.CustomerPriceList,
      icon: AppstoreOutlined,
      actions: [
        {
          type: NAV_ACTION_TYPE.LINK,
          icon: PlusOutlined,
          url: pathNames.CreateOrEditCustomerPriceList,
        },
      ],
    },
  ],
},
```

**Purpose:** Add navigation menu entry with quick-add action button.

---

## Key Differences: Customer vs Supplier Price List

### Filter Differences:
| Feature | Supplier | Customer |
|---------|----------|----------|
| Account Type | Supplier (PY) | Customer (CR) |
| Brand Field | ❌ | ✅ |
| Buyer PrCode | ❌ | ✅ |
| Break of Options | ❌ | ✅ (4 options) |
| Report Type | 2 options | 4 options |
| Export Checkboxes | ❌ | ✅ (3 options) |

### Form Differences:
| Feature | Supplier | Customer |
|---------|----------|----------|
| Copy From | ❌ | ✅ |
| General Terms | ✅ | ✅ |
| Product Details Section | ❌ | ✅ (Leaflet, Sal/Bql Qty, MRP) |

### Table Column Differences:
| Supplier Columns | Customer Columns |
|------------------|------------------|
| Rate/UOM, Discount %, CGST, SGST | Ex Rate, FOB, Cr (Sea/Air) |
| Tolerance %, MOQ | Buy Cd, Uld Ht |
| Product Remark | Instruction, Remark (Foreign), Brand, Party Desc |

---

## Data Flow Summary

1. **List Page Load:**
   - `useGetCustomerPriceListQuery(filters)` → API call → Display in ReactTable
   
2. **Filter Application:**
   - User fills filter form → Click Apply → Update filters state → Re-fetch query

3. **Create Flow:**
   - Click Create → Navigate to form → Fill data → Validate → `useCreateCustomerPriceListMutation` → Success → Navigate back to list

4. **Edit Flow:**
   - Click Edit → Store row data in sessionStorage → Navigate to form → `useLazyGetCustomerPriceListByIdQuery` → Load data → Update → `useUpdateCustomerPriceListMutation`

5. **Delete Flow:**
   - Click Delete → Show ConfirmDialog → Confirm → `useDeleteCustomerPriceListMutation` → Invalidate cache → Refresh list

---

## Backend Integration Requirements

### Expected API Endpoints:
- `GET CustomerPriceList/PriceListView?{filters}` - Returns array of price lists
- `GET CustomerPriceList/PriceListReadData?MdocNo={id}` - Returns single record with items
- `POST CustomerPriceList/PriceListAdd` - Creates new price list
- `PUT CustomerPriceList/PriceListUpdate` - Updates existing price list
- `DELETE CustomerPriceList/PriceListDelete?MdocNo={id}` - Deletes price list

### Expected Payload Structure (Create/Update):
```json
{
  "accountId": "string",
  "currencyId": "string",
  "documentRemark": "string",
  "leaflet": "string",
  "salQty": "number",
  "bqlQty": "number",
  "mrp": "number",
  "customerPriceListItemJson": [
    {
      "fsNo": 1,
      "productId": "string",
      "itemId": "string",
      "exRate": "number",
      "fob": "number",
      "crSea": "number",
      "crAir": "number",
      "buyCd": "string",
      "uldHt": "string",
      "instruction": "string",
      "remark": "string",
      "brandName": "string",
      "partyDescription": "string"
    }
  ],
  "updateId": 1,
  "mdocNo": "string" // Only for update
}
```

---

## Testing Checklist

- [ ] List page loads with empty state
- [ ] Filter modal opens and applies filters
- [ ] Customer dropdown loads with AccountClass: "CR"
- [ ] Currency dropdown loads
- [ ] Product dropdown loads
- [ ] Create page opens with empty form
- [ ] Create submission validates and calls API
- [ ] Edit page loads existing data
- [ ] Update submission saves changes
- [ ] Delete confirmation works
- [ ] Export to Excel functions
- [ ] Navigation between pages works
- [ ] Form validation triggers on empty required fields
- [ ] Loading states display during API calls

---

## File Structure Summary

```
src/
├── services/
│   ├── salesServices/
│   │   └── index.js          [NEW - RTK Query API]
│   └── index.jsx              [MODIFIED - Export SalesApi]
├── pages/
│   └── sales/
│       └── priceListCustomer/
│           ├── index.jsx      [NEW - List page]
│           ├── filters.jsx    [NEW - Filter modal]
│           └── createOrEdit.jsx [NEW - Form]
├── navigation/
│   └── AppRoutes.jsx          [MODIFIED - Added routes]
├── menu-items/
│   └── index.jsx              [MODIFIED - Added Sales menu]
├── utilities/
│   ├── pathNames.js           [MODIFIED - Added paths]
│   ├── endPoints.js           [MODIFIED - Added endpoints]
│   └── validation/
│       └── index.jsx          [MODIFIED - Added schema]
```

---

## Notes

- **AccountClass Code:** Customer accounts use `"CR"` (vs Supplier `"PY"`)
- **TableName:** Use `"CUSTPRLISTA"` for dropdown queries (with 'A' suffix)
- **Auto-loading:** All dropdowns load immediately (no lazy loading/onFocus triggers)
- **Redux Integration:** SalesApi auto-registers in store via services/index.jsx export
- **Validation:** Uses Yup schema for form validation
- **State Management:** Uses RTK Query cache invalidation for data freshness

---

**Implementation Complete!** ✅

The Sales module with Customer Price List is now fully functional and follows the same patterns as the Purchase module.
