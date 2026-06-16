# Bargaining Tracker

## Problem description: 

* Agreements (CEAs) is spread across spreadsheets, emails, etc
* Details & Deadlines might be missed
* Updating data and sharing is not easy


## Solutions

* Create a unified CRUD UI to enter, view, update
* Easily accessible
* Key information highlighted (Maybe a 'dashboard' with one section for agreements that are about to expire in the coming 3 months?)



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