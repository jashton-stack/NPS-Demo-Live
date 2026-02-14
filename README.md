# Nebraska Power Sweeping — Website

Redesigned website for Nebraska Power Sweeping with GoHighLevel CRM integration. Built with Vite + React, deployed on Netlify.

## Tech Stack
- **Frontend:** Vite + React (single-page app)
- **Hosting:** Netlify (with serverless functions)
- **CRM:** GoHighLevel (contact creation via API, calendar booking embed)

## Project Structure
```
nps-website/
├── index.html              # Entry HTML with meta tags & GHL chat widget
├── netlify.toml             # Netlify build & redirect config
├── package.json
├── vite.config.js
├── .env.example             # Environment variable reference
├── src/
│   ├── main.jsx             # React entry
│   └── App.jsx              # Full site component (all sections)
└── netlify/
    └── functions/
        └── create-contact.js  # Serverless proxy → GHL API
```

## Setup Steps

### 1. StackBlitz
1. Go to [stackblitz.com](https://stackblitz.com) → New Project → Vite + React
2. Replace all files with this project's files
3. Run `npm install` then `npm run dev` to preview

### 2. GitHub
1. Create a new repo (e.g. `nps-website`)
2. Push from StackBlitz or locally:
   ```bash
   git init
   git add .
   git commit -m "Initial NPS website"
   git remote add origin https://github.com/YOUR_USER/nps-website.git
   git push -u origin main
   ```

### 3. Netlify
1. Log into [Netlify](https://app.netlify.com) → Add New Site → Import from GitHub
2. Select the `nps-website` repo
3. Build settings should auto-detect from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. **Set environment variables** in Site Settings → Environment Variables:
   - `GHL_API_KEY` = `pit-dd676878-e14a-4fed-b253-6fce85c5686d`
   - `GHL_LOCATION_ID` = `tlHhUo40JX0SwVD1xPZ2`
5. Deploy!

### 4. GoHighLevel Integration

**Contact Form (already wired):**
- Form submissions POST to `/.netlify/functions/create-contact`
- The serverless function creates/upserts contacts via GHL API
- Contacts are tagged with the selected service + "Website Lead"

**Calendar Booking (already embedded):**
- GHL calendar iframe is live in the contact section
- Calendar ID: `XHoXB2D3MOevxSc1fMCh`

**Chat Widget (optional):**
- Uncomment the script tag in `index.html`
- Replace `YOUR_CHAT_WIDGET_ID` with your GHL chat widget ID

### 5. Custom Domain
1. In Netlify → Domain Settings → Add custom domain
2. Point `nebraskapowersweeping.com` DNS to Netlify
3. Netlify handles SSL automatically

## GHL Contact Payload
The serverless function sends this structure to GHL:
```json
{
  "locationId": "tlHhUo40JX0SwVD1xPZ2",
  "firstName": "John",
  "lastName": "Smith",
  "phone": "(402) 555-0123",
  "email": "john@example.com",
  "source": "Website Contact Form",
  "tags": ["Concrete Sealing", "Website Lead"],
  "customFields": [
    { "key": "message", "field_value": "..." },
    { "key": "service_interest", "field_value": "Concrete Sealing" }
  ]
}
```
