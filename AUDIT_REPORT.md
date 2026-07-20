# DevMarket Codebase Audit & Refactor Report

## Executive Summary
This report documents the architectural audit of the **DevMarket** frontend codebase. Under initial launch deadlines, the application was built with direct, uncentralized `fetch()` calls scattered across components. This audit identifies key code smells and maintainability anti-patterns, documents the quantitative findings across all pages, and details the implementation of a centralized, resilient API service layer using Axios.

---

## Quantitative Audit Findings

Below is the exact count of direct API calls, hardcoded URLs, and manual authentication token retrievals identified prior to refactoring:

| Component File | `fetch()` Calls | Hardcoded Base URLs | `localStorage.getItem('auth_token')` Usages | Primary Error Handling Strategy |
| :--- | :---: | :---: | :---: | :--- |
| `src/pages/ProductsPage.jsx` | 3 | 4 | 1 | Inline promise `.catch()`, sets error state for products; console.error for categories. |
| `src/pages/ProductDetailPage.jsx` | 4 | 4 | 2 | Mixed `.then()` and `async/await`; nested fetch for related items; uses browser `alert()`. |
| `src/pages/CartPage.jsx` | 3 | 3 | 1 | `Promise.all` with nested fetch; generic string error state; uses browser `alert()` on remove failure. |
| `src/pages/ProfilePage.jsx` | 2 | 2 | 1 | Component-level manual HTTP 401 check inside submit handler; error message string matching. |
| **Total Counts** | **12** | **13** | **5** | **Inconsistent, fragmented, component-owned network logic** |

> **Note on URL count:** Includes `const BASE_URL = 'https://fakestoreapi.com'` in `ProductsPage.jsx` plus all inline string literals starting with `https://fakestoreapi.com`.

---

## Root Architectural Problems & Impact on Scale

### 1. Hardcoded Base URLs (No Single Source of Truth)
* **Problem:** The API base endpoint `https://fakestoreapi.com` was hardcoded 13 times across 4 files.
* **Impact:** Changing the backend host, port, or staging URL would require editing every single component file across the project. If any reference is missed, network requests fail silently or hit the wrong endpoint.

### 2. Manual Auth Token Retrieval (DRY Principle Violation)
* **Problem:** `localStorage.getItem('auth_token')` and `Authorization: Bearer ${token}` headers were manually constructed 5 separate times inside individual button click handlers.
* **Impact:** Any change to the auth token key, token format, or authorization scheme would break every page. Components were burdened with auth mechanics instead of focusing strictly on UI presentation.

### 3. Inconsistent Error Handling & User Experience
* **Problem:** Error handling varied dramatically:
  * `ProductsPage`: Logged category errors to console silently; displayed error banners for product loading.
  * `ProductDetailPage` & `CartPage`: Used blocking browser `alert()` popups.
  * `ProfilePage`: Performed manual HTTP 401 status checks inside event handler logic.
* **Impact:** Users received disjointed feedback on failure. Critical errors (e.g., expired sessions) were swallowed in some places while interrupting user workflows with `alert()` dialogs in others.

### 4. Mixed Asynchronous Patterns & Nested Fetch Chains
* **Problem:** The codebase mixed promise `.then()` chains, `async/await` syntax, and nested `fetch()` calls (e.g. fetching categories inside product detail resolution; mapping items to `Promise.all` fetches in cart).
* **Impact:** Created pyramid-of-doom control flow, making error propagation hard to trace and debug during network failures or latency spikes.

---

## Solution: Centralized API Service Layer Architecture

To fix these architectural flaws, a dedicated service module was introduced at `src/services/api.js`:

1. **Centralized Axios Instance:** Uses `import.meta.env.VITE_API_BASE_URL` as the single base configuration point.
2. **Automated Request Interceptor:** Reads `auth_token` from `localStorage` once and attaches it as `Authorization: Bearer <token>` to every outgoing HTTP request seamlessly.
3. **Global Response Interceptor:** Intercepts 401, 403, and 5xx errors globally to provide consistent error reporting and central session handling.
4. **Clean Service Abstractions:** Exports clean, promise-based domain methods (`getProducts`, `getProductById`, `getCategories`, `addToCart`, `getUserCart`, `deleteCartItem`, `getUserProfile`, `updateUserProfile`, `submitReview`) that isolate API routes from UI components.

---

## Deliverables & Links

- **GitHub Pull Request:** [Insert PR Link Here]
- **Live Deployment URL:** [Insert Deployment URL Here]
- **Video Walkthrough Link:** [Insert Google Drive Video Link Here]
