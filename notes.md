# Bargaining Tracker

## Problem description: 

* Agreements (CEAs) is spread across spreadsheets, emails, etc
* Details & Deadlines might be missed
* Updating data and sharing is not easy


## Solutions

* Create a unified CRUD UI to enter, view, update
* Easily accessible
* Key information highlighted (Maybe a 'dashboard' with one section for agreements that are about to expire in the coming 3 months? -> ✅ Reqs say 90 days)



## Key Functionality:

* Homepage / Dashboard with important information:
  * Upcoming Expiring CEAs
  * 'Add/Import' CTA
  * Table with CEAs
    * show only a subset of columns, adjustable (Table-header-button or right-click -> Show/Hide Columns -> Checkbox popup)
    * default sort: Expiry
    * filter (free-text? Complex?)
      * 'Show archived agreements
    * Export Table
    * Edit agreement (click on edit icon in field -> direct edit; 'Edit' icon in cell or first cell: open 'Details' (popup?))
    * Delete agreement (-> with confirmation; maybe doesn't completely delete but 'archive' instead? (Not visible in table unless specifically enabled in filter?))
* 'Add' Page: 
  * Drag-n-drop:
    * CSV (bulk add)
    * Individual agreement in json format (?) -> Corresponding API for later functionality to send to app?
* 'Details' Page: 
  * on click on individual CEA, show all recorded details + possible CTAs (contact, update, export); 
  * Upload & manage (agreement) documents
  * Activity stream? (all with timestamp: Added by, Edited, ...)


## Plan

1. Set up core app: likely SQLite or libSQL, Svelte or NextJS, TailwindCSS
2. Write import functionality for CSV to fill DB
3. Create basic flow & UI: 
  * Fetch all data (assuming this is not tooo long? If the data gets too much, get the 20 entries that are closest to expiry and then either more on scroll or next page navigation (preferably scroll). To be done later only when necessary; i.e. slow loading or overwhelm or something!)
  * Card with expiring agreements (90 days)
  * Table with main columns (probably all of them to begin with, tweak later)
4. Detail View with all info for one row; editable fields
5. Add create new & import functionality as button
6. Write export functionality (export current table, i.e. if users sorted it or filtered it should export exactly as what it looks)
7. Add 'delete row' functionality
8. Add filters: Industry, region, status, organiser
9. Add edit row functionality

Later: 
1. 'Archive' instead of delete
2. Edit history
3. Upload documents
4. ... polish UI?

Even later:
5. Automated Notifications to CEA contact person about expiring agreement
6. User management: I mainly see MY agreements, status of what I've been working on, what next, etc... 


# Decisions & Considerations
* DB: SQLite slightly more used than libSQL, and enough for now
* Svelte, because I like it and it's enough for this small project
* Time: I generally prefer using unix time stamps. Given times are days only - should I convert them to unix time stamps on import, for potentially better handling? Or keep them as date objects (With NZ time zone of course!) ? I think I'll do the latter for now, because it'll be used only in NZ, and converting to timestamp would mean I'd have to make a decision on exactly what time to use (9am, ...)