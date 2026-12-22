// netlify/functions/create-contact.js
// This serverless function proxies form submissions to GoHighLevel
// so the API key stays server-side and never hits the browser.

export const handler = async (event) => {
  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // GHL credentials (set these as Netlify environment variables in production)
  const GHL_API_KEY = process.env.GHL_API_KEY?.trim();
  if (!GHL_API_KEY) {
    console.error('Missing GHL_API_KEY configuration');
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({ error: 'Contact service unavailable' }),
    };
  }
  const GHL_LOCATION_ID = process.env.GHL_LOCATION_ID || 'tlHhUo40JX0SwVD1xPZ2';
  const GHL_API_BASE = 'https://services.leadconnectorhq.com';

  try {
    const formData = JSON.parse(event.body);

    // Split full name into first/last
    const nameParts = (formData.name || '').trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Build GHL contact payload
    const contactPayload = {
      locationId: GHL_LOCATION_ID,
      firstName,
      lastName,
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      source: 'Website Contact Form',
      tags: [formData.service || 'General Inquiry', 'Website Lead'],
      customFields: [
        {
          key: 'message',
          field_value: formData.message || '',
        },
        {
          key: 'service_interest',
          field_value: formData.service || '',
        },
      ],
    };

    // Create or update contact in GHL
    const response = await fetch(`${GHL_API_BASE}/contacts/upsert`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GHL_API_KEY}`,
        'Version': '2021-07-28',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(contactPayload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('GHL API error:', data);
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: 'Failed to create contact',
          details: data,
        }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        contactId: data.contact?.id || data.id,
        message: 'Contact created successfully',
      }),
    };
  } catch (err) {
    console.error('Function error:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error', message: err.message }),
    };
  }
};
